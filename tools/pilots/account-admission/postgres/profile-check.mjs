import assert from 'node:assert/strict'
import {randomBytes,randomUUID} from 'node:crypto'
import {readFile,readdir,mkdtemp,rm} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join,resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {accounts,worlds} from '../catalog.mjs'
import {accountProfileHandler} from '../../../../server/account-profile-http.js'
import {initialAccountProfile,splitAccountProfile} from '../../../../server/account-profile-fields.js'
import {legacyAccountMigrationReport,legacyAccountSourceInventory} from '../../../../server/account-profile-migration.js'
import {pack} from '../../../../server/village-rows.js'
if(process.env.VERCEL_ENV==='production')throw Error('Local-only profile SQL proof')
const {PGlite}=await import(pathToFileURL(resolve(process.argv[2])).href)
const adapter=resolve(process.argv[3]??'server')
const {issueAccountPreview,verifyAccountPreview}=await import(pathToFileURL(join(adapter,'account-preview-token.js')).href)
const {accountPreviewRpc}=await import(pathToFileURL(join(adapter,'account-preview-rpc.js')).href)
const dir=await mkdtemp(join(tmpdir(),'island-account-profile-'))
let db=await PGlite.create(dir)
const q=(sql,p=[])=>db.query(sql,p),value=async(sql,p)=>Object.values((await q(sql,p)).rows[0])[0]
const schema='island_account_draft',ids=Object.fromEntries(Object.keys(accounts).map(k=>[k,randomUUID()]))
const config={mode:'preview',origin:'https://syntheticfixtureabcd.supabase.co',signingKey:randomBytes(32).toString('hex'),serviceKey:'sb_secret_'+randomBytes(32).toString('hex')}
// RPC adapter uses actual HTTP request shape. Only the local transport is
// replaced with PGlite — no DNS/network/host credentials are ever used.
const args={read:['p_nonce'],commit:['p_nonce','p_operation','p_asset_rev','p_assets','p_estate_rev','p_estate','p_world_rev','p_world']}
const rpc=accountPreviewRpc(config,async(url,options)=>{
 const name=url.split('/').at(-1).replace(/^island_account_|_draft$/g,'')
 assert.ok(args[name]);assert.equal(options.method,'POST');assert.equal(options.headers.apikey,config.serviceKey)
 const body=JSON.parse(options.body),keys=args[name]
 assert.deepEqual(Object.keys(body).sort(),[...keys].sort())
 try{await db.exec('set role service_role');const r=await value('select public.island_account_'+name+'_draft('+keys.map((_,i)=>'$'+(i+1)).join(',')+')',keys.map(k=>body[k]));return Response.json(r)}
 catch(e){return Response.json({code:e.code},{status:403})}finally{await db.exec('reset role')}
})
const handler=accountProfileHandler({config:()=>config,verify:verifyAccountPreview,rpc:()=>rpc,env:()=>({VERCEL_ENV:'preview'})})
async function request(token,body){
 const r={code:0,data:undefined,status(n){this.code=n;return this},end(v){this.data=v?JSON.parse(v):undefined}}
 await handler({method:'POST',headers:{authorization:'Bearer '+token,'content-type':'application/json'},body},r)
 return {status:r.code,data:r.data}
}
const lease=async(world,id)=>{
 const nonce=randomUUID(),entry=await value('select public.island_account_session_draft($1,$2,$3)',[ids[id],world,nonce])
 const l=await value("select public.island_account_lease_draft($1,'claim')",[nonce]);assert.ok(l.ok)
 const identity={accountId:ids[id],worldId:world,role:entry.seat,nonce,expires:Math.min(Date.now()+14*60*1000,Date.parse(entry.expires)),generation:l.generation}
 return {identity,token:issueAccountPreview(config,identity)}
}
const release=s=>value("select public.island_account_lease_draft($1,'release')",[s.identity.nonce])
const load=s=>request(s.token,{op:'load'})
const save=(s,revision,state)=>request(s.token,{op:'save',revision,state})
const legacy=async()=>value("select jsonb_agg(to_jsonb(t) order by role_id) from island_private.profiles t")
try{
 await db.exec(`create role anon;create role authenticated;create role service_role bypassrls;
 create schema auth;create schema realtime;
 create function auth.jwt() returns jsonb language sql stable as $$select '{}'::jsonb$$;
 create function realtime.topic() returns text language sql stable as $$select ''::text$$;
 create table realtime.messages(extension text);alter table realtime.messages enable row level security;
 grant usage on schema realtime to authenticated;grant select,insert on realtime.messages to authenticated;`)
 for(const n of (await readdir('supabase/migrations')).filter(n=>n.endsWith('.sql')).sort())await db.exec(await readFile('supabase/migrations/'+n,'utf8'))
 await db.exec("insert into island_private.save_keys values ('production',sha256('synthetic only'::bytea))")
 const source=[0,1].map(slot=>{
  const a=initialAccountProfile(slot),b=initialAccountProfile(slot);a.home.miles=431+slot;b.home.miles=209+slot
  a.home.plots[0]={crop:1,watered:44,dug:true}
  return {revision:7,state:pack(slot,{owner:{revision:3,state:a},visitor:{revision:4,state:b},letters:[],farm:null},7)}
 })
 for(const [slot,row] of source.entries())await q("insert into island_private.profiles(scope,role_id,revision,state) values('production',$1,$2,$3)",[slot,row.revision,row.state])
 const old=await legacy()
 for(const n of ['schema.sql','lease.sql','progress.sql'])await db.exec(await readFile(new URL(n,import.meta.url),'utf8'))
 for(const [id,uuid] of Object.entries(ids))await q('insert into '+schema+'.accounts(account_id,member_key,login_id,salt,password_hash,enabled) values($1,$2,$3,$4,$5,true)',[uuid,id,'fixture_'+id,randomBytes(16),randomBytes(64)])
 for(const [world,w] of Object.entries(worlds))for(const [seat,id] of w.members.entries())
  await q('insert into '+schema+'.memberships(world_id,account_id,member_key,capacity,seat,enabled) values($1,$2,$3,$4,$5,true)',[world,ids[id],id,w.members.length,seat])
 await db.exec('update '+schema+'.worlds set enabled=true')
 const fifth=await lease('dkrc','seoyeon'),fresh=await load(fifth)
 assert.equal(fresh.status,200);assert.equal(fresh.data.revision,1);assert.equal(fresh.data.worldId,'dkrc');assert.equal(fresh.data.state.role,0)
 // Synthetic trusted fixture grants owned cosmetics; HTTP cannot grant them.
 await q("update "+schema+".personal_progress set state=jsonb_set(state,'{wardrobe}', $2::jsonb) where account_id=$1",[ids.seoyeon,JSON.stringify({owned:[0,1],wearing:0})])
 const f=await load(fifth),fraud=structuredClone(f.data.state)
 fraud.home.miles=142;fraud.home.plots[0]={crop:2,watered:77,dug:true}
 assert.equal((await save(fifth,1,fraud)).status,403);assert.deepEqual(await load(fifth),f)
 f.data.state.wardrobe.wearing=1;f.data.state.looks[0]=2
 assert.equal((await save(fifth,1,f.data.state)).data.revision,2)
 assert.equal((await save(fifth,1,f.data.state)).data.revision,2)
 const stale=structuredClone(f.data.state);stale.looks[0]=1
 assert.equal((await save(fifth,1,stale)).status,409)
 const fourth=await lease('dkrc','beomjin'),separate=await load(fourth)
 assert.equal(separate.data.state.home.miles,130);assert.equal(separate.data.state.home.plots[0].crop,-1)
 const forged=issueAccountPreview(config,{...fifth.identity,worldId:'healing',role:2})
 assert.equal((await request(forged,{op:'load'})).status,403)
 const owner=await lease('janghowon','jiwon')
 assert.equal((await load(owner)).data.code,'legacy-migration-required')
 const map=legacyAccountSourceInventory(source).map(item=>({...item,role:item.legacyRole,worldId:'janghowon',accountId:ids[worlds.janghowon.members[item.legacyRole]],confirmed:true,targetEmpty:true}))
 assert.ok(legacyAccountMigrationReport(source,map).records.every(r=>r.status==='validated'))
 // Simulate an approved migration with a synthetic fixture only; never mutate
 // legacy physical rows, never run this SQL against real credentials/data.
 const initial=initialAccountProfile(0);initial.home.miles=431;initial.home.plots[0]={crop:1,watered:44,dug:true};initial.wardrobe={owned:[0,1],wearing:0}
 const partition=splitAccountProfile(initial,0)
 await q('insert into '+schema+'.personal_progress values($1,1,$2)',[ids.jiwon,partition.assets])
 await q('insert into '+schema+'.estates values($1,$2,1,$3)',['janghowon',ids.jiwon,partition.estate])
 const first=await load(owner);assert.equal(first.data.state.home.plots[0].crop,1)
 await release(owner);assert.equal((await load(owner)).status,401)
 const other=await lease('boksul','jiwon'),newWorld=await load(other)
 assert.equal(newWorld.data.state.home.miles,431);assert.equal(newWorld.data.state.home.plots[0].crop,-1)
 newWorld.data.state.wardrobe.wearing=1;newWorld.data.state.looks[0]=1
 assert.equal((await save(other,newWorld.data.revision,newWorld.data.state)).status,200)
 await release(other);const back=await lease('janghowon','jiwon')
 const returned=await load(back);assert.equal(returned.data.state.home.miles,431);assert.equal(returned.data.state.wardrobe.wearing,1);assert.equal(returned.data.state.looks[0],0)
 assert.equal(returned.data.state.home.plots[0].crop,1)
 await db.close();db=await PGlite.create(dir)
 assert.equal((await load(back)).data.state.home.miles,431)
 assert.equal((await load(fifth)).data.state.wardrobe.wearing,1);assert.equal((await load(fifth)).data.state.home.plots[0].crop,-1)
 assert.deepEqual(await legacy(),old)
 console.log('PASS actual PostgreSQL profile read/commit, signed token/HTTP/RPC, 5th seat, world scope, stale/retry/reconnect, legacy dry-run and immutable rows')
}finally{await db.close();await rm(dir,{recursive:true,force:true})}
