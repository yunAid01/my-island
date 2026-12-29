// All SQL here runs in one disposable in-memory PGlite instance.
import assert from 'node:assert/strict'
import {randomUUID} from 'node:crypto'
import {readFile,readdir} from 'node:fs/promises'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {fingerprint} from '../../account-admission/stage/fixture.mjs'
import {estateFixture} from '../../account-admission/stage/estates/prepare.mjs'
import {boundary} from './plan.mjs'

if(process.env.VERCEL_ENV)throw Error('Local database only')
const {PGlite}=await import(pathToFileURL(resolve(process.argv[2])).href)
const db=await PGlite.create()
const one=async(s,p)=>Object.values((await db.query(s,p)).rows[0])[0]
let stage='base schema',denied=0
try{
 await db.exec(`create role anon;create role authenticated;create role service_role bypassrls;
 create schema auth;create schema realtime;create schema storage;
 create table auth.users(id uuid);create table storage.buckets(id uuid);
 create function auth.jwt() returns jsonb language sql stable as $$select nullif(current_setting('request.jwt.claims',true),'')::jsonb$$;
 create function realtime.topic() returns text language sql stable as $$select current_setting('realtime.topic',true)$$;
 create table realtime.messages(topic text,extension text,payload jsonb);alter table realtime.messages enable row level security;
 grant usage on schema realtime,auth to authenticated,anon;
 grant select,insert on realtime.messages to authenticated,anon;
 create policy unrelated_permissive on realtime.messages for all to public using(true) with check(true);`)
 for(const file of (await readdir('supabase/migrations')).filter(n=>n.endsWith('.sql')).sort())await db.exec(await readFile('supabase/migrations/'+file,'utf8'))
 for(const n of ['schema','lease','progress','auth-rate','realtime'])await db.exec(await readFile(new URL('../../account-admission/postgres/'+n+'.sql',import.meta.url),'utf8'))
 await db.exec("insert into island_private.save_keys values('preview',sha256('local-only'::bytea))")
 const local=await one("select encode(sha256(convert_to(system_identifier::text,'UTF8')),'hex') from pg_control_system()")
 const here=s=>s.replaceAll(fingerprint,local),commit=s=>here(s).replace(/ROLLBACK;\s*$/,'COMMIT;')
 const refuse=async(sql,why)=>{
  await assert.rejects(db.exec(sql),e=>e.code==='P0001'&&e.message==='STOP '+why)
  await db.exec('rollback');denied++
 }
 const fault=(sql,why,op='install')=>refuse(here(boundary[op]).replace('BEGIN;','BEGIN;\n'+sql+';'),why)
 const count=()=>one("select count(*)::int from pg_policies where schemaname='realtime' and tablename='messages' and policyname='island_account_server_hint_write_guard'")
 stage='guard'
 for(const s of Object.values(boundary)){
  assert.match(s,/ROLLBACK;\s*$/);assert.doesNotMatch(s,/fixture_|password_hash\s*=|\bCOMMIT\b/i)
  await refuse(s,'staging fingerprint')
 }
 await fault('delete from island_private.save_keys','isolation')
 await fault('insert into auth.users values(gen_random_uuid())','isolation')
 await fault('update island_account_draft.realtime_gate set enabled=true','transport')
 await fault('drop policy island_account_rt_draft_read_guard on realtime.messages','transport')
 await fault('update island_account_draft.login_gate set attempts=1','traffic')
 await fault('alter role authenticated bypassrls','role')
 await fault('alter role anon bypassrls','role')
 await fault('alter table realtime.messages owner to authenticated','role')
 await refuse(here(boundary.revert),'policy')
 await db.exec(here(boundary.install));assert.equal(await count(),0)
 await db.exec(commit(boundary.install));assert.equal(await count(),1)
 await db.exec(here(boundary.verify))
 await refuse(here(boundary.install),'policy')
 await fault('alter policy island_account_server_hint_write_guard on realtime.messages with check(true)','policy','revert')
 await fault("comment on policy island_account_server_hint_write_guard on realtime.messages is 'different'","policy",'revert')
 stage='synthetic session transaction'
 const {files,manifest}=estateFixture()
 const inside=s=>here(s).replace('BEGIN;','').replace(/ROLLBACK;\s*$/,'')
 await db.exec('begin;'+inside(files.seed)+inside(files.enable))
 await db.exec('update island_account_draft.realtime_gate set enabled=true where singleton;set local role service_role')
 const join=async(index,world)=>{
  const nonce=randomUUID()
  await one('select public.island_account_session_draft($1,$2,$3)',[manifest.accounts[index].id,world,nonce])
  const {generation}=await one("select public.island_account_lease_draft($1,'claim')",[nonce])
  return {...await one('select public.island_account_rt_grant_draft($1,$2)',[nonce,generation]),nonce}
 }
 const a=await join(0,'dkrc'),b=await join(1,'dkrc'),c=await join(5,'janghowon')
 await db.exec('reset role')
 const insert="insert into realtime.messages(topic,extension) values($1,'broadcast')"
 for(const p of [a,b,c]){assert.ok(p.ok);await db.query(insert,[p.writeTopic])}
 stage='actual table RLS'
 const topic=async(viewer,target,role='authenticated')=>{
  await db.exec('reset role;set local role '+role)
  await db.query("select set_config('request.jwt.claims',$1,true),set_config('realtime.topic',$2,true)",[JSON.stringify(viewer),target])
 }
 const see=async(viewer,target,role)=>{
  await topic(viewer,target,role)
  return one('select count(*)::int from realtime.messages where topic=$1',[target])
 }
 const blocked=async(viewer,target,row=target)=>{
  await topic(viewer,target)
  await db.exec('savepoint attempt')
  await assert.rejects(db.query(insert,[row]),e=>e.code==='42501')
  await db.exec('rollback to attempt;release savepoint attempt');denied++
 }
 assert.equal(await see(a.claims,b.writeTopic),1)
 assert.equal(await see(b.claims,a.writeTopic),1)
 for(const [claims,target] of [[a.claims,c.writeTopic],[c.claims,b.writeTopic],[{},b.writeTopic],
  [{...a.claims,island_rt_generation:'99'},b.writeTopic],[{...a.claims,island_rt_world:'healing'},a.writeTopic],
  [{...a.claims,exp:1},a.writeTopic],[{...a.claims,island_rt_ticket:randomUUID()},b.writeTopic]]){
  assert.equal(await see(claims,target),0);denied++
 }
 assert.equal(await see({},b.writeTopic,'anon'),0);denied++
 await blocked(a.claims,a.writeTopic);await blocked(a.claims,b.writeTopic)
 await blocked(a.claims,'legacy-topic',a.writeTopic);await blocked(a.claims,b.writeTopic,'legacy-topic')
 await topic(a.claims,'legacy-topic');await db.query(insert,['legacy-topic'])
 assert.equal(await see(a.claims,'legacy-topic'),1)
 await db.exec('reset role;set local role service_role')
 await one("select public.island_account_lease_draft($1,'release')",[b.nonce])
 assert.equal(await see(a.claims,b.writeTopic),0);assert.equal(await see(b.claims,a.writeTopic),0);denied+=2
 await db.exec('rollback')
 stage='revert'
 await db.exec(here(boundary.revert));assert.equal(await count(),1)
 await db.exec(commit(boundary.revert));assert.equal(await count(),0)
 await db.exec(here(files.empty))
 console.log('PASS guarded install, verify, exact rollback, private read isolation, no client writes, legacy preserved;',denied,'denials')
}catch(e){
 console.error('FAIL',stage,/^[A-Z0-9]{5}$/.test(e.code)?e.code:'assertion',e.position??'',e.stack?.match(/check\.mjs:(\d+)/)?.[1]??'')
 process.exitCode=1
}finally{await db.close()}
