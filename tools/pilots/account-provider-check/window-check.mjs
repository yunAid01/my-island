// Only the existing in-memory local test database. Never load operator files.
import assert from 'node:assert/strict'
import {readFile,readdir} from 'node:fs/promises'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {fingerprint} from '../account-admission/stage/fixture.mjs'
import {estateFixture} from '../account-admission/stage/estates/prepare.mjs'
import {fullPlan} from '../account-handoff/closed-plan.mjs'
import {windowFiles} from './window.mjs'
import {rehearse} from './rehearse.mjs'
import {checkHistory} from './history-check.mjs'
const {PGlite}=await import(pathToFileURL(resolve(process.argv[2])).href)
const db=await PGlite.create(),scalar=async(sql,p)=>(await db.query(sql,p)).rows[0].v
try{
 await db.exec(`create role anon;create role authenticated;create role service_role bypassrls;
 create schema auth;create schema realtime;create schema storage;create table auth.users(id uuid);create table storage.buckets(id uuid);
 create function auth.jwt() returns jsonb language sql stable as $$select '{}'::jsonb$$;
 create function realtime.topic() returns text language sql stable as $$select ''::text$$;
 create table realtime.messages(topic text,extension text,payload jsonb);alter table realtime.messages enable row level security;`)
 for(const f of (await readdir('supabase/migrations')).filter(f=>f.endsWith('.sql')).sort())await db.exec(await readFile('supabase/migrations/'+f,'utf8'))
 for(const name of ['schema','lease','progress','auth-rate','realtime'])await db.exec(await readFile(new URL('../account-admission/postgres/'+name+'.sql',import.meta.url),'utf8'))
 await db.exec("insert into island_private.save_keys values('preview',sha256('test'::bytea))")
 const local=await scalar("select encode(sha256(convert_to(system_identifier::text,'UTF8')),'hex') as v from pg_control_system()")
 const localize=s=>s.replaceAll(fingerprint,local)
 const apply=s=>db.exec(localize(s).replace(/ROLLBACK;\s*$/,'COMMIT;'))
 const set=estateFixture(),{files,manifest:m}=set,w=windowFiles(set)
 for(const s of Object.values(w)){assert.match(s,/ROLLBACK;\s*$/);assert.doesNotMatch(s,/\bCOMMIT;|\bCASCADE\b/i)}
 await apply(fullPlan.install)
 if(process.argv[3]==='--history'){
  await checkHistory(db,localize)
 }else{
 await apply(files.seed);await apply(files.enable)
 await assert.rejects(db.exec(w.arm));await db.exec('rollback')
 await db.exec(localize(w.arm))
 await assert.rejects(db.exec(localize(w.armed)));await db.exec('rollback')
 await apply(w.arm);await db.exec(localize(w.armed))
 const call=(op,run=m.run,left=120000,at=Date.now()-1000)=>scalar('select public.island_account_probe_draft($1,$2,$3,$4,$5) as v',[op,run,at,at+86400000,left])
 await db.exec('begin;update island_account_draft.quota_guard set end_at=clock_timestamp() where singleton')
 assert.equal(await call('start'),false)
 await db.exec('rollback')
 for(const fault of ['renew','write','send',null]){
  await db.exec('begin;set local role service_role')
  await rehearse(db,m,fault,!fault&&process.argv[3]==='--slow')
  await db.exec('reset role')
  assert.equal(await scalar('select count(*)::int as v from island_account_draft.leases'),0)
  assert.equal(await scalar('select count(*)::int as v from island_account_draft.sessions where revoked'),3)
  await db.exec('rollback')
 }
 const access=()=>scalar('select public.island_account_scene_access_draft(null) as v')
 for(const role of ['anon','authenticated']){
  await db.exec('set role '+role);await assert.rejects(call('start'),e=>e.code==='42501');await db.exec('reset role')
 }
 await db.exec('set role service_role')
 assert.equal(await access(),false)
 assert.equal(await call('start','other'),false)
 assert.equal(await call('start',m.run,100039),false)
 assert.equal(await call('start',m.run,120000,Date.now()-610000),false)
 assert.equal(await call('start'),true)
 assert.equal(await call('settled'),false)
 assert.equal(await access(),true)
 assert.equal(await call('start'),false)
 assert.equal(await call('close','other'),false)
 assert.equal(await access(),true)
 await db.exec('reset role')
 await assert.rejects(db.exec(localize(w.armed)));await db.exec('rollback')
 await assert.rejects(db.exec(localize(w.remove)));await db.exec('rollback')
 await db.exec('update island_account_draft.quota_guard set reads=1 where singleton;set role service_role')
 assert.equal(await call('close'),true)
 assert.equal(await call('settled'),true)
 assert.equal(await access(),false)
 assert.equal(await call('start'),false)
 await db.exec('reset role')
 await apply(w.emergency);await apply(w.remove)
 assert.equal(await scalar('select reads as v from island_account_draft.quota_guard'),1)
 await apply(files.close);await apply(files.cleanup);await db.exec(localize(files.empty))
 console.log('PASS operator-only start, isolation, freshness, one use, shutdown, removal, ledger, empty')
 }
}catch(e){
 console.error('STOP local SQL check',e.code,e.position,e.stack?.match(/(?:history|window)-check\.mjs:\d+/)?.[0])
 process.exitCode=1
}finally{await db.close()}
