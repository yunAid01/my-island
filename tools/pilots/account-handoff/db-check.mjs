// Ephemeral local PostgreSQL, no operator input except the PGlite module path.
import assert from 'node:assert/strict'
import {randomUUID} from 'node:crypto'
import {readFile,readdir} from 'node:fs/promises'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {fingerprint} from '../account-admission/stage/fixture.mjs'
import {estateFixture} from '../account-admission/stage/estates/prepare.mjs'
import {boundary} from '../account-server-hints/boundary/plan.mjs'
import {fullPlan} from './closed-plan.mjs'

if(process.env.VERCEL_ENV)throw Error('Local only')
const {PGlite}=await import(pathToFileURL(resolve(process.argv[2])).href)
const db=await PGlite.create(),one=async(s,p)=>Object.values((await db.query(s,p)).rows[0])[0]
let stage='schema',denials=0
try{
 await db.exec(`create role anon;create role authenticated;create role service_role bypassrls;
 create schema auth;create schema realtime;create schema storage;
 create table auth.users(id uuid);create table storage.buckets(id uuid);
 create function auth.jwt() returns jsonb language sql stable as $$select '{}'::jsonb$$;
 create function realtime.topic() returns text language sql stable as $$select ''::text$$;
 create table realtime.messages(topic text,extension text,payload jsonb);alter table realtime.messages enable row level security;`)
 for(const file of (await readdir('supabase/migrations')).filter(n=>n.endsWith('.sql')).sort())await db.exec(await readFile('supabase/migrations/'+file,'utf8'))
 for(const n of ['schema','lease','progress','auth-rate','realtime'])await db.exec(await readFile(new URL('../account-admission/postgres/'+n+'.sql',import.meta.url),'utf8'))
 await db.exec("insert into island_private.save_keys values('preview',sha256('local-only'::bytea))")
 const local=await one("select encode(sha256(convert_to(system_identifier::text,'UTF8')),'hex') from pg_control_system()")
 const here=s=>s.replaceAll(fingerprint,local),commit=s=>here(s).replace(/ROLLBACK;\s*$/,'COMMIT;')
 const deny=async(sql)=>{
  await assert.rejects(db.exec(sql),e=>e.code==='P0001'&&e.message.startsWith('STOP '))
  await db.exec('rollback');denials++
 }
 stage='fingerprint and collision'
 for(const sql of Object.values(fullPlan)){
  assert.match(sql,/ROLLBACK;\s*$/);assert.doesNotMatch(sql,/\bCOMMIT;|\bCASCADE\s*;/i)
  await deny(sql)
 }
 await db.exec(commit(boundary.install));await deny(here(fullPlan.install));await db.exec(commit(boundary.revert))
 const {manifest,files}=estateFixture()
 await deny(here(fullPlan.install).replace('BEGIN;',`BEGIN;update island_account_draft.login_gate set attempts=1;`))
 await deny(here(fullPlan.install).replace('BEGIN;',`BEGIN;insert into auth.users values(gen_random_uuid());`))
 stage='closed install'
 const result=await db.exec(here(fullPlan.install))
 assert.deepEqual(result.at(-2).rows[0],{installed:true,game_ready:false,realtime:false,preview_keys:1,world_states:4})
 await db.exec(here(files.empty))
 await db.exec(commit(fullPlan.install))
 assert.equal(await one("select count(*)::int from pg_proc where proname='island_account_movement_action_draft'"),0)
 assert.equal(await one("select count(*)::int from pg_policy where polname='island_account_server_hint_write_guard'"),1)
 await db.exec(here(fullPlan.verify));await deny(here(fullPlan.install))
 await deny(here(boundary.revert))
 await deny(here(fullPlan.revert).replace('BEGIN;','BEGIN;alter function public.island_account_scene_access_draft(uuid) security invoker;'))
 await deny(here(fullPlan.revert).replace('BEGIN;','BEGIN;update island_account_draft.server_hint_gate set enabled=true;'))
 const access=nonce=>one('select public.island_account_scene_access_draft($1)',[nonce])
 assert.equal(await access(null),false)
 stage='disposable preview window'
 const inside=s=>here(s).replace('BEGIN;','').replace(/ROLLBACK;\s*$/,'')
 await db.exec('begin;'+inside(files.seed)+inside(files.enable))
 assert.equal(await access(null),false)
 await db.exec(`update island_account_draft.realtime_gate set enabled=true where singleton;
  update island_account_draft.server_hint_gate set enabled=true where singleton;
  update island_account_draft.quota_guard set enabled=true,mode='verified-preview',provider_observed_at=now(),provider_reset_at=now()+interval '1 day',
   provider_remaining=200000,end_at=now()+interval '9 minutes',read_limit=10,grant_limit=6,auth_limit=30,move_limit=8,message_limit=40 where singleton;`)
 assert.equal(await access(null),true)
 for(const sql of ["update island_account_draft.quota_guard set message_limit=41","update island_account_draft.quota_guard set end_at=now()+interval '11 minutes'",
  "update island_account_draft.quota_guard set provider_remaining=100005","update island_account_draft.accounts set login_id='unexpected' where login_id like '%_8'",
  'update island_account_draft.estates set revision=2']){
  await db.exec('savepoint attempt;'+sql)
  assert.equal(await access(null),false);denials++
  await db.exec('rollback to attempt;release savepoint attempt')
 }
 await db.exec('set local role service_role')
 for(const [i,world,ok] of [[0,'dkrc',true],[5,'janghowon',true],[7,'healing',false]]){
  const nonce=randomUUID()
  await one('select public.island_account_session_draft($1,$2,$3)',[manifest.accounts[i].id,world,nonce])
  await one("select public.island_account_lease_draft($1,'claim')",[nonce])
  assert.equal(await access(nonce),ok)
  await one("select public.island_account_lease_draft($1,'release')",[nonce])
  assert.equal(await access(nonce),false);denials++
 }
 await db.exec('rollback')
 stage='revert and pristine'
 await db.exec(here(fullPlan.revert));await db.exec(here(fullPlan.verify))
 await db.exec(commit(fullPlan.revert));await db.exec(here(files.empty))
 assert.equal(await one("select to_regclass('island_account_draft.server_hint_gate') is null"),true)
 console.log('PASS full closed install, synthetic access, policy collision and rollback;',denials,'denials')
}catch(e){
 console.error('FAIL',stage,/^[A-Z0-9]{5}$/.test(e.code)?e.code:'assertion',e.position??'',e.stack?.match(/db-check\.mjs:(\d+)/)?.[1]??'')
 process.exitCode=1
}finally{await db.close()}
