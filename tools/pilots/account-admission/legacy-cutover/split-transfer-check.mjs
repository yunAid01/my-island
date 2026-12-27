import assert from 'node:assert/strict'
import {randomBytes,randomUUID} from 'node:crypto'
import {readFile,readdir,mkdtemp,rm} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join,resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {initialAccountProfile} from '../../../../server/account-profile-fields.js'
import {legacyAccountSourceInventory} from '../../../../server/account-profile-migration.js'
import {legacySidecarSourceFingerprint} from '../../../../server/account-legacy-sidecars.js'
import {pack} from '../../../../server/village-rows.js'
import {checkMailAfterImport} from '../../account-mail/import-check.mjs'
import {digest} from './partition.mjs'
import {fingerprint,sourceSnapshot,one,rows,encrypt,decrypt} from './transfer-contract.mjs'
import {localFenceExport,localClosedImport} from './split-transfer.mjs'
if(process.env.VERCEL_ENV==='production')throw Error('Local synthetic only')
const {PGlite}=await import(pathToFileURL(resolve(process.argv[2])).href)
const dir=await mkdtemp(join(tmpdir(),'split-transfer-proof-'))
let source=await PGlite.create(join(dir,'source')),dest=await PGlite.create(join(dir,'target'))
const key=randomBytes(32),ids=Array.from({length:4},()=>randomUUID()),names=['jiwon','yejin','hyoseon','hyerin']
const base="create role anon;create role authenticated;create role service_role bypassrls;create schema auth;create schema realtime; create function auth.jwt() returns jsonb language sql stable as $$select '{}'::jsonb$$; create function realtime.topic() returns text language sql stable as $$select ''::text$$; create table realtime.messages(topic text,extension text,payload jsonb);alter table realtime.messages enable row level security;"
const beds=()=>Array.from({length:4},()=>({dug:false,crop:-1,watered:-1}))
const owners=[initialAccountProfile(0),initialAccountProfile(1)],guests=[initialAccountProfile(0),initialAccountProfile(1)]
owners[0].post={letters:[{id:'0-'+randomUUID(),text:'synthetic couple-private letter',time:100}]}
owners[0].home.miles=333;owners[0].receipts=[1,0,0];owners[0].home.stock[0]=1;owners[0].home.harvested=1;
guests[0].home.miles=222;guests[0].receipts=[0,1,0];guests[0].home.stock[1]=1;guests[0].home.harvested=1;guests[0].home.plots[0]={crop:1,dug:true,watered:100}
const fixture=[0,1].map(i=>({revision:9,state:pack(i,{owner:{revision:5,state:owners[i]},visitor:{revision:4,state:guests[i]},
 letters:i===0?[{id:'2-'+randomUUID(),role:2,to:1,text:'synthetic village note',time:101}]:[],
 farm:i===0?{revision:6,plots:beds(),receipts:[[0,2,0],[0,0,0]]}:null},9)}))
const empty=async()=>{for(const t of ['island_account_draft.personal_progress','island_account_draft.estates','island_account_draft.mail_history','island_sidecar_proof.archive','island_sidecar_proof.receipt','island_sidecar_proof.transfer_receipt'])assert.equal(await one(dest,'select count(*)::int from '+t),0)}
try{
 for(const d of [source,dest])await d.exec(base)
 for(const f of (await readdir('supabase/migrations')).filter(f=>f.endsWith('.sql')).sort())await source.exec(await readFile('supabase/migrations/'+f,'utf8'))
 await source.exec(await readFile(new URL('fence.sql',import.meta.url),'utf8'))
 await source.exec("insert into island_private.save_keys values('production',sha256('synthetic-transfer'::bytea))")
 for(const [i,f] of fixture.entries())await source.query("insert into island_private.profiles(scope,role_id,revision,state) values('production',$1,$2,$3)",[i,f.revision,f.state])
 await source.query("insert into island_private.gardens(scope,revision,plots,receipts) values('production',3,$1,$2)",[JSON.stringify(beds()),JSON.stringify([[2,0,0],[0,0,0]])])
 for(const f of ['schema','lease','progress','auth-rate','realtime'])await dest.exec(await readFile(new URL('../postgres/'+f+'.sql',import.meta.url),'utf8'))
 await dest.exec(await readFile(new URL('sidecar-archive.sql',import.meta.url),'utf8'))
 await dest.exec(await readFile(new URL('split-transfer.sql',import.meta.url),'utf8'))
 await dest.exec(await readFile(new URL('../../account-mail/schema.sql',import.meta.url),'utf8'))
 for(const [i,name] of names.entries()){
  await dest.query("insert into island_account_draft.accounts(account_id,member_key,login_id,salt,password_hash) values($1,$2,$3,decode(repeat('00',16),'hex'),decode(repeat('00',64),'hex'))",[ids[i],name,'synthetic_'+i])
  await dest.query("insert into island_account_draft.memberships(world_id,account_id,member_key,capacity,seat) values('janghowon',$1,$2,4,$3)",[ids[i],name,i])
 }
 const initial=await sourceSnapshot(source),original=initial.physical.map(r=>({revision:r.revision,state:r.state})),g=initial.ownerGarden
 const pins={snapshotDigest:digest(initial),...legacySidecarSourceFingerprint(original,{revision:g.revision,plots:g.plots,receipts:g.receipts})}
 const mapping=legacyAccountSourceInventory(original).map((p,i)=>({...p,role:i,accountId:ids[i],worldId:'janghowon',confirmed:true,targetEmpty:true}))
 const dst=await fingerprint(dest)
 assert.notEqual(dst,await fingerprint(source))
 await assert.rejects(localFenceExport(source,mapping,{...pins,snapshotDigest:'0'.repeat(64)},dst,key),/Source pins changed/)
 assert.equal(await one(source,'select fenced from island_cutover_proof.gate'),false)
 const envelope=await localFenceExport(source,mapping,pins,dst,key)
 assert.equal(await one(source,'select fenced from island_cutover_proof.gate'),true)
 assert.ok(!JSON.stringify(envelope).includes('synthetic village note')&&!JSON.stringify(envelope).includes(ids[0]))
 await source.close();source=await PGlite.create(join(dir,'source'))
 assert.equal(await one(source,'select fenced from island_cutover_proof.gate'),true)
 await assert.rejects(source.query("update island_private.profiles set revision=10 where scope='production'"),/Legacy writes frozen/)
 await assert.rejects(source.query("update island_private.gardens set revision=4 where scope='production'"),/Legacy writes frozen/)
 assert.deepEqual(await sourceSnapshot(source),initial)
 await assert.rejects(localClosedImport(dest,{...envelope,target:'0'.repeat(64)},key),/Invalid transfer envelope/)
 await assert.rejects(localClosedImport(dest,{...envelope,authTag:'0'.repeat(32)},key));await empty()
 await assert.rejects(localClosedImport(dest,envelope,randomBytes(32)));await empty()
 await dest.exec("create function island_sidecar_proof.fail_fixture() returns trigger language plpgsql as $$begin raise exception 'synthetic interrupted import';end;$$;create trigger fail_fixture before insert on island_sidecar_proof.receipt for each row execute function island_sidecar_proof.fail_fixture()")
 await assert.rejects(localClosedImport(dest,envelope,key),/synthetic interrupted import/);await empty()
 assert.equal(await one(source,'select fenced from island_cutover_proof.gate'),true)
 await dest.exec('drop trigger fail_fixture on island_sidecar_proof.receipt;drop function island_sidecar_proof.fail_fixture()')
 const imported=await localClosedImport(dest,envelope,key)
 assert.deepEqual([imported.profiles,imported.mailCount,imported.ledgerCount,imported.activationReady],[4,2,2,false])
 assert.equal(imported.sourceDigest,pins.snapshotDigest)
 const saved=await rows(dest,'select state from island_account_draft.personal_progress where account_id=$1',[ids[0]])
 assert.equal(saved[0].state.home.miles,353);assert.equal(saved[0].state.home.stock[0],2);assert.equal(saved[0].state.home.harvested,2)
 const guestAssets=await rows(dest,'select state from island_account_draft.personal_progress where account_id=$1',[ids[2]])
 assert.equal(guestAssets[0].state.home.miles,242);assert.equal(guestAssets[0].state.home.stock[1],2);assert.equal(guestAssets[0].state.home.harvested,2)
 const estate=await rows(dest,'select state from island_account_draft.estates where account_id=$1',[ids[2]])
 assert.deepEqual(estate[0].state.home.plots[0],guests[0].home.plots[0]);assert.deepEqual(estate[0].state.receipts,[0,2,0])
 assert.equal((await one(dest,'select source_snapshot from island_sidecar_proof.archive')).physical[0].state.archiveV1,fixture[0].state.archiveV1)
 await dest.close();dest=await PGlite.create(join(dir,'target'))
 assert.deepEqual(await localClosedImport(dest,envelope,key),{...imported,replay:true})
 const wrong=decrypt(envelope,key,dst);wrong.source='f'.repeat(64);wrong.fence=digest({source:wrong.source,target:wrong.target,pins:wrong.pins,mapping:wrong.mapping})
 await assert.rejects(localClosedImport(dest,encrypt(wrong,key),key),/Destination transfer identity differs/)
 for(const role of ['anon','authenticated','service_role']){
  await dest.exec('set role '+role);await assert.rejects(dest.query('select * from island_sidecar_proof.transfer_receipt'),/permission denied/);await dest.exec('reset role')
 }
 assert.equal((await one(dest,'select public.island_account_readiness_draft()')).gameReady,false)
 assert.equal(await one(dest,'select enabled from island_account_draft.realtime_gate where singleton'),false)
 assert.deepEqual(await sourceSnapshot(source),initial)
 await checkMailAfterImport(dest,ids)
 console.log('PASS independent local clusters: pinned durable source fence, encrypted destination-bound transfer, atomic rollback and reopen exact replay, four partitions + private archive, activation closed')
}finally{
 key.fill(0);await source.close();await dest.close();await rm(dir,{recursive:true,force:true})
}
