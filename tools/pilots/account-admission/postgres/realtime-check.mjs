import assert from 'node:assert/strict'
import {randomBytes,randomUUID} from 'node:crypto'
import {readFile,readdir} from 'node:fs/promises'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {accounts,worlds} from '../catalog.mjs'
import {memberTopicReceiver} from './realtime-manifest.mjs'
if(process.env.VERCEL_ENV==='production')throw Error('Local-only realtime draft proof')
const {PGlite}=await import(pathToFileURL(resolve(process.argv[2]??'.local-only/db-pilot/node_modules/@electric-sql/pglite/dist/index.js')).href)
const db=await PGlite.create(),schema='island_account_draft'
const q=(sql,p=[])=>db.query(sql,p),one=async(sql,p)=>Object.values((await q(sql,p)).rows[0])[0]
const call=(name,args=[])=>one('select public.island_account_'+name+'_draft('+args.map((_,i)=>'$'+(i+1)).join(',')+')',args)
const role=async(name,fn)=>{await db.exec('set role '+name);try{return await fn()}finally{await db.exec('reset role')}}
const claims=async(jwt,topic,fn,name='authenticated')=>{
 await q("select set_config('request.jwt.claims',$1,false),set_config('realtime.topic',$2,false)",[JSON.stringify(jwt),topic]);try{return await role(name,fn)}finally{await q("select set_config('request.jwt.claims','{}',false),set_config('realtime.topic','',false)")}
}
const ids=Object.fromEntries(Object.keys(accounts).map(k=>[k,randomUUID()]))
const issue=async(world,id)=>{const nonce=randomUUID();await call('session',[ids[id],world,nonce]);return {nonce,world,id}}
const lease=(s,op='claim')=>call('lease',[s.nonce,op])
const grant=(s,g=s.generation)=>call('rt_grant',[s.nonce,g])
const insert=(topic,extension='broadcast',payload={})=>q('insert into realtime.messages(topic,extension,payload) values($1,$2,$3)',[topic,extension,payload])
const count=topic=>one('select count(*)::int from realtime.messages where topic=$1',[topic])
const legacy=async()=>Object.fromEntries(await Promise.all((await q("select tablename from pg_tables where schemaname='island_private' order by tablename")).rows.map(async({tablename})=>[tablename,await one('select coalesce(jsonb_agg(to_jsonb(t) order by to_jsonb(t)::text),\'[]\'::jsonb) from island_private.'+tablename+' t')])))
try{
 await db.exec(`create role anon;create role authenticated;create role service_role bypassrls;
 create schema auth;create schema realtime;
 create function auth.jwt() returns jsonb language sql stable as $$select coalesce(nullif(current_setting('request.jwt.claims',true),''),'{}')::jsonb$$;
 create function realtime.topic() returns text language sql stable as $$select coalesce(current_setting('realtime.topic',true),'')$$;
 create table realtime.messages(topic text not null,extension text not null,payload jsonb not null default '{}');alter table realtime.messages enable row level security;
 grant usage on schema realtime,auth to authenticated,anon;grant select,insert on realtime.messages to authenticated,anon;`)
 const migrations=(await readdir('supabase/migrations')).filter(n=>n.endsWith('.sql')).sort();assert.equal(migrations.length,8)
 for(const n of migrations)await db.exec(await readFile('supabase/migrations/'+n,'utf8'))
 await db.exec(`insert into island_private.save_keys values ('production',sha256('fake-prod'::bytea)),('preview',sha256('fake-preview'::bytea));insert into island_private.profiles(scope,role_id,revision,state) values ('production',0,7,'{"version":1,"role":0,"fixture":"old-owner"}');`)
 const legacyBefore=await legacy(),originalPolicies=(await q("select policyname from pg_policies where schemaname='realtime' order by policyname")).rows
 for(const n of ['schema.sql','lease.sql','progress.sql','realtime.sql'])await db.exec(await readFile(new URL(n,import.meta.url),'utf8'))
 assert.deepEqual(await legacy(),legacyBefore)
 assert.equal(await one('select enabled from '+schema+'.realtime_gate'),false)
 for(const name of ['anon','authenticated','service_role'])await role(name,async()=>{
  await assert.rejects(q('select * from '+schema+'.realtime_grants'))
  if(name!=='service_role')await assert.rejects(call('rt_grant',[randomUUID(),1]))
 })
 for(const [id,uuid] of Object.entries(ids))await q('insert into '+schema+'.accounts(account_id,member_key,login_id,salt,password_hash) values($1,$2,$3,$4,$5)',[uuid,id,'fixture_'+id,randomBytes(16),randomBytes(64)])
 for(const [world,w] of Object.entries(worlds))for(const [seat,id] of w.members.entries())await q('insert into '+schema+'.memberships(world_id,account_id,member_key,capacity,seat) values($1,$2,$3,$4,$5)',[world,ids[id],id,w.members.length,seat])
 await db.exec('update '+schema+'.accounts set enabled=true;update '+schema+'.memberships set enabled=true;update '+schema+'.worlds set enabled=true;')
 const sessions=await role('service_role',async()=>{
  const active={}
  for(const [world,w] of Object.entries(worlds))for(const id of w.members){const s=await issue(world,id),r=await lease(s);if(active[id])assert.deepEqual(r,{ok:false});else{assert(r.ok);active[id]={...s,generation:r.generation,seat:r.seat}}}
  await assert.rejects(grant(active.jiwon),/permission|privilege/i)
  return active
 })
 await db.exec('update '+schema+'.realtime_gate set enabled=true;') // synthetic only
 const tickets={}
 await role('service_role',async()=>{
  for(const [id,s] of Object.entries(sessions))tickets[id]=await grant(s)
  for(const [id,s] of Object.entries(sessions)){const renewed=await grant(s);assert.equal(renewed.writeTopic,tickets[id].writeTopic);tickets[id]=renewed}
  await assert.rejects(grant(sessions.jiwon,2),/privilege|permission/i)
 })
 assert.equal(await one('select count(*)::int from '+schema+'.realtime_grants'),9)
 const fifth=tickets.seoyeon,owner=tickets.jiwon,remote=tickets.hyoseon
 assert.equal(fifth.claims.island_rt_seat,4);assert.equal(owner.peers.length,5);assert.equal(remote.peers.length,2)
 for(const [id,ticket] of Object.entries(tickets)){
  assert.equal(ticket.claims.sub,ids[id]);assert.ok(ticket.claims.exp-Math.floor(Date.now()/1000)<=20)
  assert.equal(ticket.claims.island_rt_generation,sessions[id].generation)
  assert.equal(ticket.peers.some(p=>p.topic===ticket.writeTopic&&p.seat===sessions[id].seat),true)
  assert.ok(ticket.peers.every(p=>Object.keys(p).sort().join(',')==='expires,generation,seat,topic'&&!JSON.stringify(p).includes(sessions[id].nonce)))
  await claims(ticket.claims,ticket.writeTopic,()=>insert(ticket.writeTopic))
 }
 for(const [id,reader] of Object.entries(tickets))for(const [sender,writer] of Object.entries(tickets)){
  const same=sessions[id].world===sessions[sender].world
  await claims(reader.claims,writer.writeTopic,async()=>{
   assert.equal(await count(writer.writeTopic),same?1:0)
   if(id!==sender)await assert.rejects(insert(writer.writeTopic),/row-level|policy/i)
  })
 }
 // An accidentally broad permissive policy must not weaken this namespace.
 await db.exec('create policy synthetic_open_read on realtime.messages for select to public using(true);create policy synthetic_open_write on realtime.messages for insert to public with check(true);')
 await claims(owner.claims,fifth.writeTopic,async()=>{assert.equal(await count(fifth.writeTopic),1);await assert.rejects(insert(fifth.writeTopic),/row-level|policy/i)})
 await claims(owner.claims,remote.writeTopic,async()=>{assert.equal(await count(remote.writeTopic),0);await assert.rejects(insert(remote.writeTopic),/row-level|policy/i)})
 await claims({},fifth.writeTopic,async()=>{assert.equal(await count(fifth.writeTopic),0);await assert.rejects(insert(fifth.writeTopic),/row-level|policy/i)},'anon')
 await claims(owner.claims,'unrelated',async()=>{await assert.rejects(insert(owner.writeTopic),/row-level|policy/i);await insert('unrelated');assert.equal(await count('unrelated'),1)})
 await claims(owner.claims,owner.writeTopic,()=>assert.rejects(insert(owner.writeTopic,'presence'),/row-level|policy/i))
 for(const override of [{sub:'invalid'},{island_rt_world:'boksul'},{island_rt_seat:4},{island_rt_ticket:fifth.claims.island_rt_ticket},{island_rt_generation:2},{exp:owner.claims.exp+100},{exp:'garbage'},{role:'anon'},{island_rt_env:'production'}])
  await claims({...owner.claims,...override},owner.writeTopic,async()=>{assert.equal(await count(owner.writeTopic),0);await assert.rejects(insert(owner.writeTopic),/row-level|policy/i)})
 // An arbitrary claimed seat in the payload cannot elect its publisher. The
 // receiving adapter uses only the provider channel matched to trusted manifest.
 const receiver=memberTopicReceiver('dkrc',4),body={zone:'home',seed:0,x:1,y:0,z:1,yaw:0,wave:false,action:'',age:0}
 assert(receiver.install(fifth));assert.equal(receiver.receive(owner.writeTopic,{serial:1,body,role:4}),null)
 assert.equal(receiver.receive(owner.writeTopic,{serial:1,body:{...body,role:4}}),null)
 assert.deepEqual(receiver.receive(owner.writeTopic,{serial:1,body}),{role:0,generation:1,serial:1,body})
 assert.equal(receiver.receive(owner.writeTopic,{serial:1,body}),null);assert.equal(receiver.receive(remote.writeTopic,{serial:2,body}),null)
 // Release revokes fresh RLS immediately. Transport issuance for another world
 // still waits for the last potentially cached JWT, never overlaps new grant.
 let switched
 await role('service_role',async()=>{assert.deepEqual(await lease(sessions.jiwon,'release'),{ok:true});switched=await issue('boksul','jiwon');const r=await lease(switched);assert.equal(r.generation,2);switched.generation=r.generation;assert.deepEqual(await grant(switched),{ok:false,waitUntilEpoch:owner.claims.exp+2})})
 await claims(owner.claims,owner.writeTopic,async()=>{assert.equal(await count(owner.writeTopic),0);await assert.rejects(insert(owner.writeTopic),/row-level|policy/i)})
 await claims(fifth.claims,owner.writeTopic,async()=>{assert.equal(await count(owner.writeTopic),0);await assert.rejects(insert(owner.writeTopic),/row-level|policy/i)})
 // Simulate passage of quarantine in local fixture, no sleep/hosted clock mutation.
 await q('update '+schema+'.realtime_grants set expires_epoch=floor(extract(epoch from clock_timestamp()))::bigint-3 where account_id=$1',[ids.jiwon])
 const switchedTicket=await role('service_role',()=>grant(switched));assert(switchedTicket.ok);assert.notEqual(switchedTicket.writeTopic,owner.writeTopic);assert.equal(switchedTicket.claims.island_rt_generation,2);assert.equal(switchedTicket.peers.length,1)
 const refreshedFifth=await role('service_role',()=>grant(sessions.seoyeon));assert(receiver.install(refreshedFifth));assert.equal(receiver.receive(owner.writeTopic,{serial:2,body}),null)
 assert.equal(receiver.receive(switchedTicket.writeTopic,{serial:2,body}),null)
 assert.equal(await one('select count(*)::int from '+schema+'.realtime_grants'),9)
 await claims(switchedTicket.claims,switchedTicket.writeTopic,()=>insert(switchedTicket.writeTopic))
 await claims(switchedTicket.claims,fifth.writeTopic,async()=>{assert.equal(await count(fifth.writeTopic),0);await assert.rejects(insert(fifth.writeTopic),/row-level|policy/i)})
 await claims(owner.claims,switchedTicket.writeTopic,async()=>{assert.equal(await count(switchedTicket.writeTopic),0);await assert.rejects(insert(switchedTicket.writeTopic),/row-level|policy/i)})
 await db.exec('update '+schema+'.realtime_gate set enabled=false')
 await role('service_role',()=>assert.rejects(grant(switched),/privilege|permission/i))
 await claims(switchedTicket.claims,switchedTicket.writeTopic,async()=>{assert.equal(await count(switchedTicket.writeTopic),0);await assert.rejects(insert(switchedTicket.writeTopic),/row-level|policy/i)})
 assert.deepEqual(await legacy(),legacyBefore)
 const finalPolicies=(await q("select policyname from pg_policies where schemaname='realtime' order by policyname")).rows
 for(const policy of originalPolicies)assert(finalPolicies.some(p=>p.policyname===policy.policyname))
 console.log('PASS local PostgreSQL WASM: nine canonical accounts and fifth seat; 81 sender/reader combinations; peer-write, cross-world, forged claim, presence, replay, stale generation and disabled gate denial; release quarantine; legacy rows/policies preserved. No actual hosted JWT, private socket or policy-cache verification.')
}finally{await db.close()}
