import assert from 'node:assert/strict'
import {randomUUID} from 'node:crypto'
import {readFile,readdir,mkdtemp,rm} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join,resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {initialAccountProfile,joinAccountProfile} from '../../../../server/account-profile-fields.js'
import {legacyAccountSourceInventory,legacyAccountMigrationReport} from '../../../../server/account-profile-migration.js'
import {pack} from '../../../../server/village-rows.js'
import {localLegacyCutover} from './transaction.mjs'
if(process.env.VERCEL_ENV==='production')throw Error('Local synthetic proof only')
const {PGlite}=await import(pathToFileURL(resolve(process.argv[2])).href)
const dir=await mkdtemp(join(tmpdir(),'legacy-cutover-proof-'))
let db=await PGlite.create(dir)
const q=(sql,p)=>db.query(sql,p),one=async(sql,p)=>Object.values((await q(sql,p)).rows[0])[0]
const keys=['jiwon','yejin','hyoseon','hyerin'],ids=keys.map(()=>randomUUID())
const read=async()=>(await q("select revision,state from island_private.profiles where scope='production' order by role_id")).rows.map(r=>({revision:Number(r.revision),state:r.state}))
const snapshot=async()=>one("select jsonb_agg(to_jsonb(t) order by role_id) from island_private.profiles t where scope='production'")
const initial=role=>{
 const p=initialAccountProfile(role%2);p.home.miles=230+role*47;p.home.wood=31+role
 p.home.plots[role]={crop:role%3,watered:100+role,dug:true};p.receipts=[role+1,role+2,role+3];p.home.caught=7+role
 p.fish={'귤빛돔':{count:3+role,total:4+role,best:53+role}};return p
}
const profiles=keys.map((_,i)=>initial(i))
const archives=[0,1].map(i=>({owner:{revision:11+i,state:profiles[i]},visitor:{revision:17+i,state:profiles[i+2]},letters:[],farm:null}))
const fixtureRows=archives.map((a,i)=>({revision:20+i,state:pack(i,a,20+i)}))
const pins=rows=>{
 const mapping=legacyAccountSourceInventory(rows).map((r,i)=>({...r,role:i,worldId:'janghowon',accountId:ids[i],confirmed:true,targetEmpty:true}))
 return [mapping,legacyAccountMigrationReport(rows,mapping).sourceRows]
}
const empty=async()=>{
 assert.equal(await one('select fenced from island_cutover_proof.gate'),false)
 for(const t of ['personal_progress','estates'])assert.equal(await one('select count(*)::int from island_account_draft.'+t),0)
 assert.equal(await one('select count(*)::int from island_cutover_proof.receipt'),0)
}
const oldWrite=(key,slot,revision,state)=>one('select public.island_profile_v1($1,$2,$3,$4)',[key,slot,revision,state])
try{
 await db.exec(`create role anon;create role authenticated;create role service_role bypassrls;create schema auth;create schema realtime;
 create function auth.jwt() returns jsonb language sql stable as $$select '{}'::jsonb$$;
 create function realtime.topic() returns text language sql stable as $$select ''::text$$;
 create table realtime.messages(topic text,extension text,payload jsonb);alter table realtime.messages enable row level security;`)
 for(const n of (await readdir('supabase/migrations')).filter(n=>n.endsWith('.sql')).sort())await db.exec(await readFile('supabase/migrations/'+n,'utf8'))
 for(const n of ['schema','lease','progress','auth-rate','realtime'])await db.exec(await readFile(new URL('../postgres/'+n+'.sql',import.meta.url),'utf8'))
 await db.exec(await readFile(new URL('fence.sql',import.meta.url),'utf8'))
 await db.exec("insert into island_private.save_keys values('production',sha256('synthetic-source'::bytea)),('preview',sha256('synthetic-preview'::bytea))")
 for(const [i,row] of fixtureRows.entries())await q("insert into island_private.profiles(scope,role_id,revision,state) values('production',$1,$2,$3)",[i,row.revision,row.state])
 for(const [i,k] of keys.entries()){
  await q("insert into island_account_draft.accounts(account_id,member_key,login_id,salt,password_hash) values($1,$2,$3,decode(repeat('00',16),'hex'),decode(repeat('00',64),'hex'))",[ids[i],k,'synthetic_'+i])
  await q("insert into island_account_draft.memberships(world_id,account_id,member_key,capacity,seat) values('janghowon',$1,$2,4,$3)",[ids[i],k,i])
 }
 const before=await snapshot(),args=pins(fixtureRows)
 const verifyClosed=async()=>assert.equal((await one('select public.island_account_readiness_draft()')).provisioned,false)
 await verifyClosed()
 // Physical update with unchanged logical histories is still detectable.
 await oldWrite('synthetic-source',0,20,fixtureRows[0].state)
 await assert.rejects(localLegacyCutover(db,...args),/Physical source revision\/digest changed/)
 await empty()
 const pinned=pins(await read()),pinnedRaw=await snapshot()
 const mistaken=pinned[0].map(m=>({...m}));[mistaken[2].accountId,mistaken[3].accountId]=[mistaken[3].accountId,mistaken[2].accountId]
 await assert.rejects(localLegacyCutover(db,mistaken,pinned[1]),/Canonical membership mismatch/);await empty()
 // Private archive letters and legacy shared garden rows must halt the whole
 // operation, not silently drop text or credit accumulated rewards twice.
 const withPost=structuredClone(archives[0]);withPost.owner.state.post={letters:[{id:'0-'+randomUUID(),text:'synthetic letter',time:100}]}
 await q("update island_private.profiles set state=$1 where scope='production' and role_id=0",[pack(0,withPost,21)])
 await assert.rejects(localLegacyCutover(db,...pins(await read())),/private post/);await empty()
 for(const extra of [
  {letters:[{role:0,to:1,id:'0-'+randomUUID(),text:'synthetic mail',time:200}]},
  {cardRooms:[{id:'synthetic game'}]},
  {farm:{revision:4,plots:Array(4).fill({crop:-1,watered:-1,dug:false}),receipts:[[1,0,0],[0,2,0]]}}
 ]){
  const sidecar={...structuredClone(archives[0]),...extra}
  await q("update island_private.profiles set state=$1 where scope='production' and role_id=0",[pack(0,sidecar,21)])
  await assert.rejects(localLegacyCutover(db,...pins(await read())),/Unmigrated private\/shared sidecar/);await empty()
 }
 await q("update island_private.profiles set state=$1 where scope='production' and role_id=0",[fixtureRows[0].state])
 await db.exec("update island_account_draft.worlds set enabled=true where world_id='janghowon'")
 await assert.rejects(localLegacyCutover(db,...pinned),/Target or legacy sidecar not empty/);await empty()
 await db.exec("update island_account_draft.worlds set enabled=false")
 await q("insert into island_private.gardens(scope,revision,plots) values('production',5,$1)",[JSON.stringify(Array(4).fill({crop:-1,watered:-1,dug:false}))])
 await assert.rejects(localLegacyCutover(db,...pinned),/sidecar not empty/);await empty()
 await db.exec("delete from island_private.gardens where scope='production'")
 // A failed third-account estate insert must roll back earlier account rows
 // AND the write fence itself; old production saves remain writable.
 await db.exec("create function island_cutover_proof.fail_fixture() returns trigger language plpgsql as $$begin if new.revision=17 then raise exception 'synthetic interruption';end if;return new;end;$$;create trigger fail_fixture before insert on island_account_draft.estates for each row execute function island_cutover_proof.fail_fixture()")
 await assert.rejects(localLegacyCutover(db,...pinned),/synthetic interruption/);await empty()
 assert.deepEqual(await snapshot(),pinnedRaw)
 await db.exec('drop trigger fail_fixture on island_account_draft.estates;drop function island_cutover_proof.fail_fixture()')
 assert.equal((await oldWrite('synthetic-source',0,21,fixtureRows[0].state)).revision,22)
 const finalPins=pins(await read()),finalRaw=await snapshot()
 assert.notDeepEqual(finalRaw,before)
 assert.deepEqual(await localLegacyCutover(db,...finalPins),{records:4,replay:false,activationReady:false})
 await verifyClosed()
 const all=await q("select a.account_id,a.revision,a.state assets,e.revision estate_revision,e.state estate from island_account_draft.personal_progress a join island_account_draft.estates e using(account_id)")
 assert.equal(all.rows.length,4)
 for(const [i,id] of ids.entries()){
  const r=all.rows.find(r=>r.account_id===id);assert.deepEqual(joinAccountProfile(r.assets,r.estate,i%2),profiles[i])
  assert.equal(Number(r.revision),i<2?11+i:15+i);assert.equal(Number(r.estate_revision),Number(r.revision))
  const otherWorld=joinAccountProfile(r.assets,null,i%2)
  assert.equal(otherWorld.home.miles,profiles[i].home.miles);assert.deepEqual(otherWorld.fish,profiles[i].fish)
  assert.equal(otherWorld.home.plots[i].crop,-1)

 }
 assert.deepEqual(await snapshot(),finalRaw)
 assert.equal((await localLegacyCutover(db,...finalPins)).replay,true)
 await db.close();db=await PGlite.create(dir)
 assert.equal((await localLegacyCutover(db,...finalPins)).replay,true)
 assert.equal(await one('select fenced from island_cutover_proof.gate'),true)
 await db.exec('set role anon')
 assert.equal((await oldWrite('synthetic-source',0,null,null)).revision,22)
 await assert.rejects(oldWrite('synthetic-source',0,22,fixtureRows[0].state),/Legacy writes frozen/)
 await assert.rejects(one("select public.island_garden_v1('synthetic-source',0,'{\"op\":\"seed\",\"plots\":[{},{},{},{}]}'::jsonb)"),/Legacy writes frozen/)
 assert.equal((await oldWrite('synthetic-preview',0,0,profiles[0])).revision,1)
 await db.exec('reset role')
 assert.deepEqual(await snapshot(),finalRaw)
 console.log('PASS synthetic all 8 legacy migrations + canonical SQL: pinned source/4 owners/exact histories, sidecar abort, atomic interruption rollback, durable writer fence, exact rerun after reopen; old raw rows unchanged, preview writer unaffected, accounts disabled')
}finally{await db.close();await rm(dir,{recursive:true,force:true})}
