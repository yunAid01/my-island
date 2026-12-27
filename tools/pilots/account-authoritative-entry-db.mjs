// Actual isolated PostgreSQL draft RPC, account profile and server movement.
// No external requests. All account/password data generated locally.
import {randomBytes,randomUUID,scryptSync} from 'node:crypto'
import {readFile,mkdtemp,rm} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join,resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
import {accountPreviewRpc} from '../../server/account-preview-rpc.js'
import {accountPreview} from '../../server/account-preview.js'
import {verifyAccountPreview} from '../../server/account-preview-token.js'
import {initialAccountProfile,splitAccountProfile,joinAccountProfile,accountWireSlot} from '../../server/account-profile-fields.js'
import {accountProfileTransaction} from '../../server/account-profile-store.js'
import {accountMovementAuthority} from '../../server/account-movement/authority.mjs'
import {accounts,worlds} from './account-admission/catalog.mjs'

export async function authorityFixture(pgPath){
 if(process.env.VERCEL_ENV==='production')throw Error('Local-only fixture')
 const {PGlite}=await import(pathToFileURL(resolve(pgPath)).href)
 const dir=await mkdtemp(join(tmpdir(),'world-entry-move-')),db=await PGlite.create(dir)
 const q=(sql,p=[])=>db.query(sql,p),one=async(sql,p)=>Object.values((await q(sql,p)).rows[0])[0]
 const call=(name,args=[])=>one('select public.island_account_'+name+'_draft('+args.map((_,i)=>'$'+(i+1)).join(',')+')',args)
 const config={mode:'preview',origin:'https://abcdefghijklmnopqrst.supabase.co',serviceKey:'sb_secret_'+randomBytes(32).toString('hex'),signingKey:randomBytes(32).toString('hex')}
 let writes=0,moves=0
 const rpc=accountPreviewRpc(config,async(url,init)=>{
  assert.equal(new URL(url).origin,config.origin)
  const name=new URL(url).pathname.split('/').at(-1).replace(/^island_account_|_draft$/g,''),a=JSON.parse(init.body)
  assert.ok(['readiness','login_attempt','session','lease','read','commit'].includes(name))
  try{const result=await call(name,Object.values(a));if(name==='commit'&&!result?.conflict)writes++;return new Response(JSON.stringify(result),{status:200})}
  catch(e){return new Response(JSON.stringify({code:e.code}),{status:403})}
 })
 const verify=(h,t=Date.now())=>verifyAccountPreview(h,config,t)
 const movement=accountMovementAuthority({verify,rpc,validateProfile:(a,e,role)=>!!joinAccountProfile(a,e,accountWireSlot(role)),
  env:{VERCEL_ENV:'preview',ISLAND_ACCOUNT_MOVEMENT_PILOT:'1'}})
 const ids=Object.fromEntries(Object.keys(accounts).map(k=>[k,randomUUID()])),passwords=new Map()
 await db.exec('create role anon;create role authenticated;create role service_role bypassrls')
 for(const file of ['schema.sql','lease.sql','progress.sql','auth-rate.sql'])await db.exec(await readFile('tools/pilots/account-admission/postgres/'+file,'utf8'))
 for(const [name,id] of Object.entries(ids)){
  const password=randomBytes(24).toString('hex'),salt=randomBytes(16),hash=scryptSync(password,salt,64,{N:16384,r:8,p:1,maxmem:32*1024*1024})
  passwords.set(name,password)
  await q('insert into island_account_draft.accounts(account_id,member_key,login_id,salt,password_hash,enabled) values($1,$2,$3,$4,$5,true)',[id,name,'test_'+name,salt,hash])
 }
 for(const [world,w] of Object.entries(worlds))for(const [role,name] of w.members.entries())await q('insert into island_account_draft.memberships(world_id,account_id,member_key,capacity,seat,enabled) values($1,$2,$3,$4,$5,true)',[world,ids[name],name,w.members.length,role])
 await db.exec('update island_account_draft.worlds set enabled=true; set role service_role')
 const admission=accountPreview(config,rpc)
 async function enter(accountId,worldId='dkrc'){
  const entry=await admission.login({op:'account-login',worldId,loginId:'test_'+accountId,password:passwords.get(accountId)},'127.0.0.1')
  assert.equal(entry.status,200)
  const ticket=entry.data,m=verify('Bearer '+ticket.token)
  assert.ok(m&&m.accountId===ids[accountId]&&m.worldId===worldId)
  const nonce=m.nonce,row=await rpc('read',{p_nonce:nonce}),slot=accountWireSlot(m.role)
  if(!row.assets.state||!row.estate.state){
   const p=initialAccountProfile(slot);p.tool='sword'
   const parts=splitAccountProfile(p,slot)
   await rpc('commit',{p_nonce:nonce,p_operation:randomUUID(),p_asset_rev:row.assets.state?null:row.assets.revision,p_assets:row.assets.state?null:parts.assets,p_estate_rev:row.estate.state?null:row.estate.revision,p_estate:row.estate.state?null:parts.estate,p_world_rev:null,p_world:null})
  }
  return {member:m,ticket:{token:ticket.token,worldId,role:m.role,generation:m.generation,expires:m.expires,gameReady:false}}
 }
 return {enter,verify,stats:()=>({writes,moves}),profile:async h=>{
  const m=verify(h);if(!m)return null
  const r=await accountProfileTransaction(m,{op:'load'},rpc)
  return r.status===200?{worldId:m.worldId,...r.data}:null
 },move:async(h,c)=>{const r=await movement.handle(h,c);if(c.op==='move'&&r.status===200&&!r.data.replayed)moves++;return r},
 renew:async h=>{const m=verify(h);return m&&await call('lease',[m.nonce,'renew'])},
 release:async h=>{const m=verify(h);return m&&await call('lease',[m.nonce,'release'])},
 close:async()=>{await db.close();await rm(dir,{recursive:true,force:true})}}
}
