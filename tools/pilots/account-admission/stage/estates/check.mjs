// Only disposable in-memory PostgreSQL. Never include a query or its results in failure output.
import assert from 'node:assert/strict'
import {readFile,readdir} from 'node:fs/promises'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {fingerprint,makeFixture} from '../fixture.mjs'
import {estateFixture} from './prepare.mjs'
import {threeSessionProof} from './three-sessions.mjs'
import {accountWireSlot,joinAccountProfile} from '../../../../../server/account-profile-fields.js'

if(process.env.VERCEL_ENV)throw Error('Local proof only')
const {PGlite}=await import(pathToFileURL(resolve(process.argv[2])).href)
const db=await PGlite.create(),one=async(sql,p)=>Object.values((await db.query(sql,p)).rows[0])[0]
const read=path=>readFile(new URL(path,import.meta.url),'utf8')
const schema='island_account_draft.'
let step='bootstrap',refusals=0
try{
 await db.exec(`create role anon;create role authenticated;create role service_role bypassrls;
 create schema auth;create schema realtime;create schema storage;
 create table auth.users(id uuid);create table storage.buckets(id uuid);
 create function auth.jwt() returns jsonb language sql stable as $$select '{}'::jsonb$$;
 create function realtime.topic() returns text language sql stable as $$select ''::text$$;
 create table realtime.messages(topic text,extension text,payload jsonb);alter table realtime.messages enable row level security;`)
 for(const n of (await readdir('supabase/migrations')).filter(n=>n.endsWith('.sql')).sort())await db.exec(await readFile('supabase/migrations/'+n,'utf8'))
 for(const n of ['schema','lease','progress','auth-rate','realtime'])await db.exec(await read('../../postgres/'+n+'.sql'))
 const key="insert into island_private.save_keys values('preview',sha256('local-only'::bytea));"
 await db.exec(key)
 const local=await one("select encode(sha256(convert_to(system_identifier::text,'UTF8')),'hex') from pg_control_system()")
 const here=s=>s.replaceAll(fingerprint,local)
 const commit=s=>here(s).replace(/ROLLBACK;\s*$/,'COMMIT;')
 const stop=async(s,reason)=>{
  step='refusal '+reason
  await assert.rejects(db.exec(s),e=>e.code==='P0001'&&e.message==='STOP '+reason)
  await db.exec('rollback;');refusals++
 }
 await stop(here(makeFixture().seed),'non-synthetic or active transport')
 step='generate'
 const {manifest,files}=estateFixture()
 for(const s of Object.values(files)){
  assert.match(s,/ROLLBACK;\s*$/)
  assert.ok(s.includes(fingerprint)&&!manifest.accounts.some(a=>s.includes(a.password)))
 }
 for(const s of Object.values(files))await stop(s,'staging fingerprint')
 // Pasting a whole transaction can change indentation and line endings.
 // The expected policy text must remain byte-for-byte equal in both schemas.
 const paste=async()=>{
  step='SQL editor indentation'
  await db.exec(here(files.empty).replace(/\n */g,'\r\n  '))
 }
 await paste()
 const fault=(name,sql,reason)=>stop(commit(files[name]).replace('DO $fixture$',()=>sql+'; DO $fixture$'),reason)
 await fault('seed','set local role service_role','operator')
 await fault('seed','delete from island_private.save_keys','isolation')
 await fault('seed',"update island_private.save_keys set scope='production'",'isolation')
 await fault('seed',"insert into island_private.save_keys values('production',sha256('other'::bytea))",'isolation')
 await fault('seed',"insert into island_private.profiles(scope,role_id,revision,state) values('preview',0,1,'{}')",'isolation')
 await fault('seed','insert into auth.users default values','isolation')
 await fault('seed','insert into storage.buckets default values','isolation')
 await fault('seed','update island_private.hunt_preview_clock set revision=1 where singleton','isolation')
 await fault('seed','create table island_account_draft.unreviewed(id int)','access')
 await fault('seed',"update "+schema+"world_state set revision=1 where world_id='healing'",'baseline')
 await fault('seed','update '+schema+'realtime_gate set enabled=true','transport')
 await fault('seed','drop policy island_account_rt_draft_read_guard on realtime.messages','transport')
 await fault('seed','alter policy island_account_rt_draft_write_guard on realtime.messages with check(true)','transport')
 await fault('seed','grant execute on function public.island_account_rt_grant_draft(uuid,bigint) to authenticated','RPC')
 await fault('seed','grant execute on function public.island_account_read_draft(uuid) to anon','RPC')
 await fault('seed','alter function public.island_account_login_attempt_draft(text,text) security invoker','RPC')
 await fault('seed','grant select (state) on '+schema+'estates to service_role','access')
 await fault('seed','alter table '+schema+'estates disable row level security','access')
 await fault('seed','update '+schema+'login_gate set attempts=1','traffic')
 await fault('seed',"insert into "+schema+"login_buckets values('account','unknown',1)",'traffic')
 const run=async(name,write=false)=>{
  step=name+(write?' committed':' dry run')
  const results=await db.exec(write?commit(files[name]):here(files[name]))
  const report=results.at(-2).rows[0].summary
  assert.ok(Object.values(report).every(x=>typeof x==='boolean'||Number.isInteger(x)))
  assert.equal(report.preview_keys,1);assert.equal(report.world_states,4)
  assert.equal(report.game_ready,false);assert.equal(report.realtime,false)
  return report
 }
 await stop(commit(files.seed).replace("phase:='seeded';","RAISE EXCEPTION 'STOP interrupted';"),'interrupted')
 await run('seed');assert.equal((await run('empty')).accounts,0)
 await run('seed',true);await run('seeded')
 await stop(commit(files.seed),'shape')
 await stop(commit(estateFixture().files.enable),'identity')
 await fault('enable','update '+schema+'estates set revision=2','profiles')
 await fault('enable','delete from '+schema+'estates','shape')
 await fault('enable',"update "+schema+"accounts set password_hash=decode(repeat('00',64),'hex')",'identity')
 const profiles=(await db.query('select seat,a.state assets,e.state estate from '+schema+'memberships m join '+schema+'estates e using(world_id,account_id) join '+schema+'personal_progress a using(account_id)')).rows
 assert.equal(profiles.length,15)
 for(const p of profiles)assert.ok(joinAccountProfile(p.assets,p.estate,accountWireSlot(p.seat)))
 await run('enable');await run('seeded');await run('enable',true)
 const ready=await run('ready')
 assert.deepEqual([ready.accounts,ready.memberships,ready.assets,ready.estates,ready.dkrc,ready.janghowon,ready.healing,ready.boksul],[9,15,9,15,5,4,4,2])
 await stop(commit(files.cleanup),'shape')
 await run('close',true)
 await fault('cleanup',"update "+schema+"personal_progress set state='{}'",'profiles')
 await fault('cleanup',"update "+schema+"estates set state='{}' where world_id='boksul'",'profiles')
 await stop(commit(estateFixture().files.cleanup),'identity')
 await stop(commit(files.cleanup).replace("phase:='empty';","RAISE EXCEPTION 'STOP interrupted';"),'interrupted')
 await run('cleanup');await run('seeded');await run('cleanup',true)
 const empty=await run('empty')
 step='load local closed drafts'
 for(const path of ['account-movement-checkpoint/checkpoint','account-peer-snapshot/projection','account-quota/quota','account-server-hints/server-mediated']){
  await db.exec(await read('../../../'+path+'.sql'))
 }
 await fault('seed','update '+schema+'server_hint_gate set enabled=true','mediated')
 await paste()
 await fault('seed','update '+schema+'quota_guard set enabled=true','mediated')
 await fault('seed','update '+schema+'quota_guard set reads=1','mediated')
 await fault('seed','grant execute on function public.island_account_quota_status_draft() to public','RPC')
 await fault('seed','drop policy island_account_server_hint_write_guard on realtime.messages','transport')
 await fault('seed',`alter policy island_account_server_hint_write_guard on realtime.messages with check(
    case when coalesce(topic,'') like 'island- member-v2:%' or coalesce(realtime.topic(),'') like 'island-member-v2:%' then false else true end)`,'transport')
 await threeSessionProof({db,one,manifest,files,run,commit,stop,fault,mark:name=>{step=name}})
 assert.deepEqual(await run('empty'),{...empty,mediated_installed:true})
 assert.ok(await one("select fingerprint=sha256('local-only'::bytea) from island_private.save_keys where scope='preview'"))
 assert.equal(manifest.accounts.length,9)
 console.log('PASS seeded 9/15 with 9 assets and 5/4/4/2 validated homes; rollback, guarded close, cleanup and key preserved;',refusals,'refusals')
}catch(e){
 console.error('FAIL',step,/^[A-Z0-9]{5}$/.test(e.code)?e.code:'assertion',e.position??'',e.stack?.match(/check\.mjs:(\d+)/)?.[1]??'')
 process.exitCode=1
}finally{await db.close()}
