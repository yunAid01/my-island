import assert from 'node:assert/strict'
import {randomBytes,randomUUID} from 'node:crypto'
import {readFile,mkdtemp,rm} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join,resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {accountHuntPilot} from '../../../server/account-hunt/adapter.mjs'
import {accountMovementAuthority} from '../../../server/account-movement/authority.mjs'
import {reachField} from '../account-movement/walk-five.mjs'
import {monsterCatalog} from '../../../server/shared-monster-catalog.mjs'
import {accounts,worlds} from '../account-admission/catalog.mjs'

if(process.env.VERCEL_ENV==='production')throw Error('Local-only SQL fixture')
const load=p=>import(pathToFileURL(resolve(p)).href)
const [pg='.local-only/db-pilot/node_modules/@electric-sql/pglite/dist/index.js',profileRoot='.',authRoot='.']=process.argv.slice(2)
const {PGlite}=await load(pg)
const {issueAccountPreview,verifyAccountPreview}=await load(join(authRoot,'server/account-preview-token.js'))
const {accountPreviewRpc}=await load(join(authRoot,'server/account-preview-rpc.js'))
const {initialAccountProfile,splitAccountProfile,joinAccountProfile,accountWireSlot}=await load(join(profileRoot,'server/account-profile-fields.js'))
const valid=(a,e,role)=>!!joinAccountProfile(a,e,accountWireSlot(role))
const dir=await mkdtemp(join(tmpdir(),'account-hunt-draft-')),db=await PGlite.create(dir)
const q=(sql,p=[])=>db.query(sql,p),one=async(sql,p)=>Object.values((await q(sql,p)).rows[0])[0]
const call=(name,args=[])=>one('select public.island_account_'+name+'_draft('+args.map((_,i)=>'$'+(i+1)).join(',')+')',args)
const config={mode:'preview',origin:'https://abcdefghijklmnopqrst.supabase.co',serviceKey:'sb_secret_'+randomBytes(32).toString('hex'),signingKey:randomBytes(32).toString('hex')}
let now=Date.now(),cas=0,writes=0
// Actual account preview transport, intercepted locally: never contacts any
// hosted endpoint. SQL runs the actual draft lease/read/commit functions.
const rpc=accountPreviewRpc(config,async(url,init)=>{
 assert.equal(new URL(url).origin,config.origin)
 const name=new URL(url).pathname.split('/').at(-1).replace(/^island_account_|_draft$/g,''),a=JSON.parse(init.body)
 assert.ok(['read','commit'].includes(name))
 try{
  const result=await call(name,Object.values(a))
  if(result?.conflict)cas++
  else if(name==='commit')writes++
  return new Response(JSON.stringify(result),{status:200})
 }catch(e){return new Response(JSON.stringify({code:e.code}),{status:403})}
})
const region='lava',target=monsterCatalog(region,0).find(m=>m.hp>=10)
const verify=(header,t)=>verifyAccountPreview(header,config,t)
const env={VERCEL_ENV:'preview',ISLAND_ACCOUNT_HUNT_PILOT:'1',ISLAND_ACCOUNT_MOVEMENT_PILOT:'1'}
const authority=accountMovementAuthority({verify,rpc,validateProfile:valid,clock:()=>now,env})
const hunt=accountHuntPilot({verify,rpc,position:authority.position,validateProfile:valid,
 secret:randomBytes(32).toString('hex'),clock:()=>now,env})
const ids=Object.fromEntries(Object.keys(accounts).map(k=>[k,randomUUID()]))
const read={op:'read',region,seed:0},attack=sequence=>({op:'attack',region,seed:0,slot:target.slot,generation:0,sequence}),hp=r=>r.data.monsters.find(m=>m.slot===target.slot).hp
const header=a=>'Bearer '+issueAccountPreview(config,a,now)
async function enter(world,name){
 const accountId=ids[name],nonce=randomUUID(),entry=await call('session',[accountId,world,nonce]),lease=await call('lease',[nonce,'claim'])
 assert.ok(lease.ok)
 const a={accountId,worldId:world,role:entry.seat,nonce,generation:lease.generation,expires:Math.min(now+900000,new Date(entry.expires).getTime())}
 assert.ok(issueAccountPreview(config,a,now))
 return a
}
async function init(a){
 const row=await rpc('read',{p_nonce:a.nonce}),slot=accountWireSlot(a.role),profile=initialAccountProfile(slot);profile.tool='sword'
 const parts=splitAccountProfile(profile,slot);assert.ok(parts)
 await rpc('commit',{p_nonce:a.nonce,p_operation:randomUUID(),p_asset_rev:row.assets.state===null?row.assets.revision:null,
  p_assets:row.assets.state===null?parts.assets:null,p_estate_rev:row.estate.revision,p_estate:parts.estate,p_world_rev:null,p_world:null})
}
try{
 await db.exec('create role anon;create role authenticated;create role service_role bypassrls')
 for(const file of ['schema.sql','lease.sql','progress.sql'])await db.exec(await readFile(join(profileRoot,'tools/pilots/account-admission/postgres',file),'utf8'))
 for(const [name,id] of Object.entries(ids))await q('insert into island_account_draft.accounts(account_id,member_key,login_id,salt,password_hash,enabled) values($1,$2,$3,$4,$5,true)',[id,name,'test_'+name,randomBytes(16),randomBytes(64)])
 for(const [world,w] of Object.entries(worlds))for(const [role,name] of w.members.entries())
  await q('insert into island_account_draft.memberships(world_id,account_id,member_key,capacity,seat,enabled) values($1,$2,$3,$4,$5,true)',[world,ids[name],name,w.members.length,role])
 await db.exec('update island_account_draft.worlds set enabled=true; set role service_role')
 const five=await Promise.all(worlds.dkrc.members.map(name=>enter('dkrc',name)))
 const other=await enter('healing','kyungmin')
 for(const a of [...five,other])await init(a)
 for(const a of five)assert.equal((await hunt(header(a),attack(1))).data.error,'position')
 const beforeWalk=writes
 await reachField({actors:five,move:authority.handle,header,tick:n=>now+=n,target})
 assert.equal(writes-beforeWalk,5,'only five paid crossings, zero movement writes')
 const original=await Promise.all(five.map(a=>rpc('read',{p_nonce:a.nonce})))
 assert.ok(original.every(r=>r.assets.state.home.miles===110))
 assert.ok(original.every(r=>valid(r.assets.state,r.estate.state,r.identity.role)))
 let left=target.hp
 const seq=[0,0,0,0,0]
 while(left>0){
  const roles=seq.map((_,i)=>i).slice(0,Math.min(left,5))
  now+=50
  const poses=await Promise.all(five.map(a=>authority.handle(header(a),{op:'read'})))
  await Promise.all(five.map((a,i)=>authority.handle(header(a),{op:'move',sequence:poses[i].data.nextSequence,dx:0,dz:0})))
  const replies=await Promise.all(roles.map(i=>hunt(header(five[i]),attack(++seq[i]))))
  assert.ok(replies.every(r=>r.status===200),JSON.stringify(replies));left-=roles.length
  assert.ok((await Promise.all(five.map(a=>hunt(header(a),read)))).every(r=>hp(r)===left))
  now+=800
 }
 const dead=await Promise.all(five.map(a=>hunt(header(a),read)))
 assert.ok(dead.every(r=>r.data.pending.kills===1&&r.data.pending.miles>0))
 assert.equal(hp(await hunt(header(other),read)),target.hp)
 const claims=await Promise.all(five.map((a,i)=>hunt(header(a),{op:'redeem',sequence:++seq[i]})))
 assert.ok(claims.every(r=>r.status===200),JSON.stringify(claims))
 const saved=await Promise.all(five.map(a=>rpc('read',{p_nonce:a.nonce})))
 for(let i=0;i<five.length;i++){
  assert.equal(saved[i].assets.state.home.miles,original[i].assets.state.home.miles+dead[i].data.pending.miles)
  assert.deepEqual(saved[i].assets.state.home.gear,dead[i].data.pending.gear)
  assert.deepEqual(saved[i].estate,original[i].estate)
  assert.equal((await hunt(header(five[i]),{op:'redeem',sequence:seq[i]})).data.replayed,true)
 }
 assert.deepEqual(await Promise.all(five.map(a=>rpc('read',{p_nonce:a.nonce}))),saved)
 const a=five[0],old=header(a)
 assert.equal((await hunt(header({...a,worldId:'boksul'}),read)).status,403)
 assert.equal((await hunt(header(a),{...attack(999),miles:999})).status,400)
 await call('lease',[a.nonce,'release'])
 assert.equal((await hunt(old,read)).status,403)
 const moved=await enter('boksul',worlds.dkrc.members[0]);await init(moved)
 assert.equal(hp(await hunt(header(moved),read)),target.hp)
 assert.deepEqual((await rpc('read',{p_nonce:moved.nonce})).assets,saved[0].assets)
 assert.ok(cas>0)
 console.log('PASS actual draft SQL: five server-walked plaza → dock → paid crossing → field players; zero continuous movement writes; same HP/death, isolated worlds, once-only rewards, preserved assets/estate, CAS conflicts '+cas)
}finally{await db.close();await rm(dir,{recursive:true,force:true})}
