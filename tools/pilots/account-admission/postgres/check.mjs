import assert from 'node:assert/strict'
import {randomBytes,randomUUID} from 'node:crypto'
import {readFile,readdir,mkdtemp,rm} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join,resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {accounts,worlds} from '../catalog.mjs'

if(process.env.VERCEL_ENV==='production')throw Error('Local-only SQL draft proof')
const {PGlite}=await import(pathToFileURL(resolve(process.argv[2]??'.local-only/db-pilot/node_modules/@electric-sql/pglite/dist/index.js')).href)
const dir=await mkdtemp(join(tmpdir(),'island-four-world-draft-'))
let db=await PGlite.create(dir)
const q=(sql,p=[])=>db.query(sql,p),one=async(sql,p)=>Object.values((await q(sql,p)).rows[0])[0]
const call=(name,args=[])=>one('select public.island_account_'+name+'_draft('+args.map((_,i)=>'$'+(i+1)).join(',')+')',args)
const role=async(name,fn)=>{await db.exec('set role '+name);try{return await fn()}finally{await db.exec('reset role')}}
const schema='island_account_draft'
const ids=Object.fromEntries(Object.keys(accounts).map(k=>[k,randomUUID()]))
const issue=async(world,id)=>{const token=randomUUID(),entry=await call('session',[ids[id],world,token]);return {token,entry,accountId:ids[id]}}
const lease=(s,op='claim')=>call('lease',[s.token,op])
const read=async s=>{const {identity,...state}=await call('read',[s.token]);assert.deepEqual(identity,{accountId:s.accountId,worldId:s.entry.world,role:s.entry.seat});return state}
const write=(s,op,assets=null,estate=null,world=null)=>call('commit',[s.token,op,...(assets??[null,null]),...(estate??[null,null]),...(world??[null,null])])
const unavailable=s=>assert.rejects(read(s),/permission|privilege/i)
const legacy=async()=>Object.fromEntries(await Promise.all((await q("select tablename from pg_tables where schemaname='island_private' order by tablename")).rows.map(async({tablename})=>
 [tablename,await one('select coalesce(jsonb_agg(to_jsonb(t) order by to_jsonb(t)::text),\'[]\'::jsonb) from island_private.'+tablename+' t')])))

try{
 // Stub external auth/realtime helpers only; install ALL actual legacy SQL.
 await db.exec(`create role anon;create role authenticated;create role service_role bypassrls;
 create schema auth;create schema realtime;
 create function auth.jwt() returns jsonb language sql stable as $$select '{}'::jsonb$$;
 create function realtime.topic() returns text language sql stable as $$select ''::text$$;
 create table realtime.messages(extension text);alter table realtime.messages enable row level security;
 grant usage on schema realtime to authenticated;grant select,insert on realtime.messages to authenticated;`)
 const migrations=(await readdir('supabase/migrations')).filter(n=>n.endsWith('.sql')).sort()
 assert.equal(migrations.length,8)
 for(const n of migrations)await db.exec(await readFile('supabase/migrations/'+n,'utf8'))
 await db.exec(`insert into island_private.save_keys values ('production',sha256('fake-prod'::bytea)),('preview',sha256('fake-preview'::bytea));
 insert into island_private.profiles(scope,role_id,revision,state) values ('production',0,7,'{"version":1,"role":0,"fixture":"old-owner"}'),
 ('preview',1,6,'{"version":1,"role":1,"fixture":"old-guest"}');
 insert into island_private.gardens(scope,revision,plots) values ('production',9,'[{"crop":1},{},{"crop":2},{}]');`)
 const before=await legacy(),files=['schema.sql','lease.sql','progress.sql']
 const sql=(await Promise.all(files.map(n=>readFile(new URL(n,import.meta.url),'utf8')))).join('\n')
 await db.exec('begin;'+sql+'\ncommit;')
 assert.deepEqual(await legacy(),before)
 assert.deepEqual((await q('select world_id,capacity,enabled from '+schema+'.worlds order by world_id')).rows.map(r=>[r.world_id,r.capacity,r.enabled]),Object.entries(worlds).sort().map(([k,w])=>[k,w.members.length,false]))
 const privateTables=(await q("select relrowsecurity from pg_class join pg_namespace n on n.oid=relnamespace where n.nspname=$1 and relkind='r'",[schema])).rows
 assert.equal(privateTables.length,11);assert.ok(privateTables.every(r=>r.relrowsecurity))
 const wrappers=(await q("select p.oid::regprocedure::text as name from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='public' and p.proname like 'island_account_%_draft'")).rows
 assert.equal(wrappers.length,5)
 for(const {name} of wrappers){
  assert.equal(await one("select has_function_privilege('anon',$1,'execute')",[name]),false)
  assert.equal(await one("select has_function_privilege('authenticated',$1,'execute')",[name]),false)
  assert.equal(await one("select has_function_privilege('service_role',$1,'execute')",[name]),true)
 }
 const empty={accounts:0,memberships:0,worlds:0,provisioned:false,gameReady:false}
 for(const name of ['anon','authenticated','service_role'])await role(name,async()=>{
  for(const table of ['accounts','roster','memberships','sessions','personal_progress','world_state'])await assert.rejects(q('select * from '+schema+'.'+table))
  if(name!=='service_role')await assert.rejects(call('readiness'))
  else assert.deepEqual(await call('readiness'),empty)
 })
 // Synthetic random credentials, no real account password is known or read.
 for(const [id,uuid] of Object.entries(ids))await q('insert into '+schema+'.accounts(account_id,member_key,login_id,salt,password_hash) values($1,$2,$3,$4,$5)',[uuid,id,'fixture_'+id,randomBytes(16),randomBytes(64)])
 for(const [world,w] of Object.entries(worlds))for(const [seat,id] of w.members.entries())
  await q('insert into '+schema+'.memberships(world_id,account_id,member_key,capacity,seat) values($1,$2,$3,$4,$5)',[world,ids[id],id,w.members.length,seat])
 await assert.rejects(q('insert into '+schema+'.accounts(account_id,member_key,login_id,salt,password_hash) values($1,$2,$3,$4,$5)',[randomUUID(),'tenth','fixture_tenth',randomBytes(16),randomBytes(64)]))
 await assert.rejects(q('insert into '+schema+'.accounts(account_id,member_key,login_id,salt,password_hash) values($1,$2,$3,$4,$5)',[randomUUID(),'jiwon','duplicate_owner',randomBytes(16),randomBytes(64)]))
 await assert.rejects(q('insert into '+schema+'.memberships(world_id,account_id,member_key,capacity,seat) values($1,$2,$3,$4,$5)',['dkrc',ids.jinju,'jinju',5,5]))
 await assert.rejects(q('insert into '+schema+'.memberships(world_id,account_id,member_key,capacity,seat) values($1,$2,$3,$4,$5)',['boksul',ids.seoyeon,'seoyeon',2,1]))
 await db.exec('update '+schema+'.accounts set enabled=true;update '+schema+'.memberships set enabled=true;')
 await role('service_role',async()=>{await assert.rejects(issue('dkrc','seoyeon'));assert.equal((await call('readiness')).provisioned,false)})
 await db.exec('update '+schema+'.worlds set enabled=true;')
 let fifth,owner
 await role('service_role',async()=>{
  assert.deepEqual(await call('readiness'),{accounts:9,memberships:15,worlds:4,provisioned:true,gameReady:false})
  const active={}
  for(const [world,w] of Object.entries(worlds))for(const [seat,id] of w.members.entries()){
   const s=await issue(world,id);assert.equal(s.entry.seat,seat)
   if(active[id]){assert.deepEqual(await lease(s),{ok:false});await unavailable(s)}
   else {assert.equal((await lease(s)).ok,true);active[id]=s}
  }
  assert.equal(Object.keys(active).length,9);fifth=active.seoyeon;owner=active.jiwon
  assert.equal((await lease(fifth,'renew')).seat,4)
  await assert.rejects(issue('dkrc','jinju'));await assert.rejects(issue('boksul','seoyeon'))
  assert.deepEqual(await lease(await issue('dkrc','jiwon')),{ok:false})
  const op=randomUUID(),a=[0,{miles:17}],e=[0,{house:'fifth-home'}],w=[0,{tree:'cut'}]
  const receipt=await write(fifth,op,a,e,w)
  assert.deepEqual(receipt,{assetsRevision:1,estateRevision:1,worldRevision:1,replayed:false})
  assert.deepEqual(await write(fifth,op,a,e,w),{...receipt,replayed:true})
  await assert.rejects(write(fifth,op,[0,{miles:999}],e,w))
  assert.deepEqual(await read(owner),{assets:{revision:0,state:null},estate:{revision:0,state:null},world:{revision:1,state:{tree:'cut'}}})
  assert.deepEqual(await read(active.hyoseon),{assets:{revision:0,state:null},estate:{revision:0,state:null},world:{revision:0,state:{}}})
  assert.deepEqual(await write(owner,randomUUID(),[0,{miles:1}],null,[0,{tree:'stale'}]),{conflict:true})
  assert.equal((await read(owner)).assets.revision,0)
  assert.deepEqual(await write(owner,randomUUID(),[0,{miles:25}],[0,{house:'dkrc-home'}]),{assetsRevision:1,estateRevision:1,worldRevision:1,replayed:false})
  const returning=await issue('boksul','jiwon')
  assert.deepEqual(await lease(returning),{ok:false})
  assert.deepEqual(await lease(owner,'release'),{ok:true});await unavailable(owner)
  assert.equal((await lease(returning)).generation,2)
  assert.deepEqual(await read(returning),{assets:{revision:1,state:{miles:25}},estate:{revision:0,state:null},world:{revision:0,state:{}}})
  assert.equal((await write(returning,randomUUID(),null,[0,{house:'boksul-home'}])).estateRevision,1)
  assert.deepEqual(await lease(returning,'release'),{ok:true})
  owner=await issue('dkrc','jiwon');assert.equal((await lease(owner)).generation,3)
  assert.deepEqual((await read(owner)).estate.state,{house:'dkrc-home'})
 })
 // Prove rollback on failure after all state writes but before receipt insert.
 await db.exec(`create function ${schema}.fixture_fail() returns trigger language plpgsql as $$begin raise exception 'fixture rollback';end$$;
 create trigger fixture_rollback before insert on ${schema}.receipts for each row execute function ${schema}.fixture_fail();`)
 await role('service_role',async()=>{
  const old=await read(fifth)
  await assert.rejects(write(fifth,randomUUID(),[1,{miles:999}],[1,{house:'wrong'}],[1,{tree:'wrong'}]),/fixture rollback/)
  assert.deepEqual(await read(fifth),old)
 })
 await db.exec('drop trigger fixture_rollback on '+schema+'.receipts;drop function '+schema+'.fixture_fail();')
 await q("update "+schema+".leases set until_at=now()-interval '1 second' where nonce=$1",[fifth.token])
 await role('service_role',async()=>{
  await unavailable(fifth);assert.deepEqual(await lease(fifth,'renew'),{ok:false})
  const previous=fifth;fifth=await issue('dkrc','seoyeon');assert.equal((await lease(fifth)).generation,2)
  await assert.rejects(lease(previous));assert.equal((await read(fifth)).assets.state.miles,17)
 })
 assert.deepEqual(await legacy(),before)
 await db.close();db=await PGlite.create(dir)
 await role('service_role',async()=>{
  assert.deepEqual((await read(fifth)).estate.state,{house:'fifth-home'})
  assert.deepEqual((await read(owner)).assets.state,{miles:25})
 })
 assert.deepEqual(await legacy(),before)
 console.log('PASS PostgreSQL WASM: all 8 legacy migrations/rows unchanged; exact 9 accounts/15 memberships, fifth seat, single active account, role privileges, world isolation, transactional CAS/replay/rollback/restart. No hosted DB or concurrent physical connections.')
}finally{await db.close();await rm(dir,{recursive:true,force:true})}
