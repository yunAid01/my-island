// Disposable PostgreSQL/WASM only. No connection string, keys or external DB.
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {fingerprint} from './fixture.mjs'
import {checkLoginBudget} from './check-login-budget.mjs'

if(process.env.VERCEL_ENV==='production')throw Error('Local proof only')
const {PGlite}=await import(pathToFileURL(resolve(process.argv[2])).href)
const read=async path=>(await readFile(new URL(path,import.meta.url),'utf8')).replaceAll('\r\n','\n')
const current=await read('../postgres/auth-rate.sql')
const fixed="delete from island_account_draft.login_buckets where kind in ('account','client');"
const original=current.replace(fixed,'delete from island_account_draft.login_buckets;')
const repair=await read('./login-bucket-reset.sql')
const signature='public.island_account_login_attempt_draft(text,text)'
const db=await PGlite.create()
const scalar=async sql=>Object.values((await db.query(sql)).rows[0])[0]
const snapshot=()=>scalar(`select to_jsonb(p) from pg_proc p where oid='${signature}'::regprocedure`)
let step='bootstrap'
try{
 await db.exec(`create role service_role bypassrls;create role anon;create role authenticated;
  create schema island_private;create schema auth;create schema storage;create schema realtime;
  create table island_private.save_keys(scope text primary key);insert into island_private.save_keys values('preview');
  create table island_private.profiles(id uuid);create table auth.users(id uuid);create table storage.buckets(id uuid);
  create function auth.jwt() returns jsonb language sql stable as $$select '{}'::jsonb$$;
  create function realtime.topic() returns text language sql stable as $$select ''::text$$;
  create table realtime.messages(topic text,extension text,payload jsonb);alter table realtime.messages enable row level security;`)
 for(const file of ['schema','lease','realtime'])await db.exec(await read('../postgres/'+file+'.sql'))
 await db.exec(original)
 const before=await snapshot()
 const local=await scalar("select encode(sha256(convert_to(system_identifier::text,'UTF8')),'hex') from pg_control_system()")
 const run=(mode,commit=false)=>{
  const sql=repair.replace(fingerprint,local).replace(":= 'repair';",":= '"+mode+"';")
  return commit?sql.replace(/ROLLBACK;\s*$/,'COMMIT;'):sql
 }
 const expectStop=async(sql,reason)=>{
  step='guard '+reason
  await assert.rejects(db.exec(sql),e=>e.code==='P0001'&&e.message==='STOP '+reason)
  await db.exec('rollback;')
  assert.ok(JSON.stringify(await snapshot())===JSON.stringify(before))
 }
 await expectStop(repair,'staging fingerprint')
 const blocked=async(change,reason)=>expectStop(run('repair',true).replace('DO $guard$',()=>change+'; DO $guard$'),reason)
 await blocked('set local role service_role','operator or operation')
 await blocked("update island_private.save_keys set scope='production' where scope='preview'",'legacy state')
 await blocked('insert into island_private.profiles default values','legacy state')
 await blocked('insert into auth.users default values','legacy state')
 await blocked('insert into storage.buckets default values','legacy state')
 await blocked("insert into island_account_draft.login_buckets values('account','unknown',1)",'fixture state')
 await blocked('update island_account_draft.login_gate set attempts=1 where singleton','fixture state')
 await blocked('update island_account_draft.realtime_gate set enabled=true where singleton','fixture state')
 await blocked("update island_account_draft.world_state set revision=1 where world_id='dkrc'",'fixture state')
 await blocked("update island_account_draft.worlds set enabled=true where world_id='healing'",'fixture state')
 await blocked('alter table island_account_draft.login_buckets drop constraint login_buckets_kind_check','bucket constraint or RLS')
 await blocked('grant select (subject) on island_account_draft.login_buckets to authenticated','direct access')
 await blocked('grant update on island_account_draft.login_gate to service_role','direct access')
 await blocked('alter function '+signature+' owner to authenticated','function security or signature')
 await blocked('alter function '+signature+' security invoker','function security or signature')
 await blocked('alter function '+signature+' reset search_path','function security or signature')
 await blocked(`create or replace function public.island_account_login_attempt_draft(p_login text,p_client_hash text)
  returns jsonb language plpgsql security definer set search_path='' as $$begin return null; end;$$`,'function body')
 await blocked('grant execute on function '+signature+' to anon','execution privileges')
 await blocked('grant execute on function '+signature+' to public','execution privileges')
 await blocked('revoke execute on function '+signature+' from service_role','execution privileges')
 await blocked('grant execute on function '+signature+' to service_role with grant option','execution privileges')
 await blocked("create function public.island_account_login_attempt_draft() returns int language sql as 'select 0'",'target signature')
 await expectStop(run('verify'),'function body')
 await expectStop(run('restore'),'function body')
 await expectStop(run('repair',true).replace('RAISE NOTICE',"RAISE EXCEPTION 'STOP interrupted'; RAISE NOTICE"),'interrupted')
 step='dry run'
 await db.exec(run('verify-original'))
 await db.exec(run('repair'))
 assert.deepEqual(await snapshot(),before)
 step='repair'
 await db.exec(run('repair',true))
 const after=await snapshot()
 assert.deepEqual(after,{...before,prosrc:current.split('$$')[1]})
 await db.exec(run('verify'))
 await assert.rejects(db.exec(run('repair',true)),e=>e.message==='STOP function body')
 await db.exec('rollback;')
 assert.deepEqual(await snapshot(),after)
 step='restore'
 await db.exec(run('restore',true))
 assert.deepEqual(await snapshot(),before)
 await db.exec(run('verify-original'))
 await db.exec(run('repair',true))
 assert.deepEqual(await snapshot(),after)
 assert.equal(await scalar("select count(*)::int from island_private.save_keys where scope='preview'"),1)
 assert.deepEqual(await scalar('select public.island_account_readiness_draft()'),
  {accounts:0,memberships:0,worlds:0,provisioned:false,gameReady:false})
 console.log('PASS guarded dry run, interruption rollback, repair, verify, repeat refusal, restore and reapply; same OID, owner, ACL, security and closed fixture')
 step='role and budget checks'
 await checkLoginBudget(db)
}catch(e){
 // Do not echo SQL, identifiers, RPC payloads or database error details.
 console.error('FAIL local login reset proof:',step,/^[A-Z0-9]{5}$/.test(e.code)?e.code:'assertion')
 process.exitCode=1
}finally{await db.close()}
