import assert from 'node:assert/strict'
import {randomUUID} from 'node:crypto'
import {deflateRawSync,inflateRawSync} from 'node:zlib'
import {readFile,readdir,mkdtemp,rm} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join,resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {initialAccountProfile} from '../../../../server/account-profile-fields.js'
import {legacyAccountSourceInventory} from '../../../../server/account-profile-migration.js'
import {legacyMailProjection} from '../../../../server/account-legacy-sidecars.js'
import {pack} from '../../../../server/village-rows.js'
import {cardRequest} from '../../../../server/online-cards-runtime.js'
import {emptyGifts} from '../../../../src/world/gifts/gift-store.js'
import {localArchiveSidecars,localSidecarInventory,localSidecarReadback} from './sidecar-archive.mjs'
if(process.env.VERCEL_ENV==='production')throw Error('Local synthetic proof only')
const {PGlite}=await import(pathToFileURL(resolve(process.argv[2])).href)
const dir=await mkdtemp(join(tmpdir(),'legacy-sidecar-proof-'))
let db=await PGlite.create(dir)
const q=(sql,p)=>db.query(sql,p),one=async(sql,p)=>Object.values((await q(sql,p)).rows[0])[0]
const keys=['jiwon','yejin','hyoseon','hyerin'],ids=keys.map(()=>randomUUID())
const schema='island_sidecar_proof'
const read=async()=>(await q("select revision,state from island_private.profiles where scope='production' order by role_id")).rows.map(r=>({revision:Number(r.revision),state:r.state}))
const snapshot=async()=>({
 physical:await one("select jsonb_agg(to_jsonb(t) order by role_id) from island_private.profiles t where scope='production'"),
 ownerGarden:await one("select to_jsonb(g) from island_private.gardens g where scope='production'")
})
const beds=()=>Array.from({length:4},()=>({dug:false,crop:-1,watered:-1}))
const owners=[initialAccountProfile(0),initialAccountProfile(1)],visitors=[initialAccountProfile(0),initialAccountProfile(1)]
owners[0].post={letters:[{id:'0-'+randomUUID(),text:'synthetic owner private letter',time:100}]}
owners[0].receipts=[1,0,0];visitors[0].receipts=[0,1,0]
const id='2-'+randomUUID(),orphan='2-'+randomUUID(),gifts=emptyGifts()
gifts.spots['0-fishtub']=[0,0,0];gifts.put[2]=1
gifts.parcels.push({barrel:'0-fishtub',good:'fish:sample',n:1,from:2,seq:1,time:100})
const cardRooms=[],roomId=randomUUID()
let n=0
const apply=(role,cmd)=>cardRequest(cardRooms,role,cmd,100,()=>roomId,()=>((++n*37)%101)/101)
assert.equal(apply(0,{op:'create',mode:'one'}).changed,true)
assert.equal(apply(2,{op:'join',id:roomId}).changed,true)
assert.equal(apply(0,{op:'start',id:roomId,rev:1}).changed,true)
assert.ok(cardRooms[0].game)
const fixture=[0,1].map(i=>({revision:9,state:pack(i,{
 owner:{revision:5,state:owners[i]},visitor:{revision:4,state:visitors[i]},
 letters:i===0?[{id,role:2,to:1,text:'synthetic village note',time:101}]:[],
 ...(i===0?{letterStyles:{[id]:'cream'},gifts,cardRooms}:{}),
 farm:i===0?{revision:6,plots:beds(),receipts:[[0,2,0],[0,0,0]]}:null},9)}))
// Older archive can retain an orphan style which unpack intentionally removes.
// Exact raw compressed bytes must nevertheless remain in the private archive.
const raw=JSON.parse(inflateRawSync(Buffer.from(fixture[0].state.archiveV1,'base64')))
raw.letterStyles[orphan]='cream'
fixture[0].state.archiveV1=deflateRawSync(JSON.stringify(raw)).toString('base64')
const empty=async()=>{
 for(const t of ['archive','receipt'])assert.equal(await one('select count(*)::int from '+schema+'.'+t),0)
}
try{
 await db.exec("create role anon;create role authenticated;create role service_role bypassrls;create schema auth;create schema realtime; create function auth.jwt() returns jsonb language sql stable as $$select '{}'::jsonb$$; create function realtime.topic() returns text language sql stable as $$select ''::text$$; create table realtime.messages(topic text,extension text,payload jsonb);alter table realtime.messages enable row level security;")
 for(const f of (await readdir('supabase/migrations')).filter(f=>f.endsWith('.sql')).sort())await db.exec(await readFile('supabase/migrations/'+f,'utf8'))
 for(const f of ['schema','lease','progress','auth-rate','realtime'])await db.exec(await readFile(new URL('../postgres/'+f+'.sql',import.meta.url),'utf8'))
 await db.exec(await readFile(new URL('sidecar-archive.sql',import.meta.url),'utf8'))
 await db.exec("insert into island_private.save_keys values('production',sha256('synthetic-sidecar'::bytea))")
 for(const [i,f] of fixture.entries())await q("insert into island_private.profiles(scope,role_id,revision,state) values('production',$1,$2,$3)",[i,f.revision,f.state])
 await q("insert into island_private.gardens(scope,revision,plots,receipts) values('production',3,$1,$2)",[JSON.stringify(beds()),JSON.stringify([[2,0,0],[0,0,0]])])
 for(const [i,k] of keys.entries()){
  await q("insert into island_account_draft.accounts(account_id,member_key,login_id,salt,password_hash) values($1,$2,$3,decode(repeat('00',16),'hex'),decode(repeat('00',64),'hex'))",[ids[i],k,'synthetic_'+i])
  await q("insert into island_account_draft.memberships(world_id,account_id,member_key,capacity,seat) values('janghowon',$1,$2,4,$3)",[ids[i],k,i])
 }
 const mapping=legacyAccountSourceInventory(await read()).map((s,i)=>({...s,role:i,accountId:ids[i],worldId:'janghowon',confirmed:true,targetEmpty:true}))
 const pins=await localSidecarInventory(db)
 await q("update island_private.gardens set revision=4 where scope='production'")
 await assert.rejects(localArchiveSidecars(db,mapping,pins),/Pinned source snapshot changed/);await empty()
 await q("update island_private.gardens set revision=3 where scope='production'")
 const before=await snapshot()
 const wrong=structuredClone(mapping);[wrong[2].accountId,wrong[3].accountId]=[wrong[3].accountId,wrong[2].accountId]
 await assert.rejects(localArchiveSidecars(db,wrong,pins),/Canonical membership mismatch/);await empty()
 await q("update island_account_draft.worlds set enabled=true where world_id='janghowon'")
 await assert.rejects(localArchiveSidecars(db,mapping,pins),/Target enabled/);await empty()
 await q("update island_account_draft.worlds set enabled=false")
 await db.exec("create function island_sidecar_proof.fail_fixture() returns trigger language plpgsql as $$begin raise exception 'synthetic archive receipt interruption';end;$$;create trigger fail_fixture before insert on island_sidecar_proof.receipt for each row execute function island_sidecar_proof.fail_fixture()")
 await assert.rejects(localArchiveSidecars(db,mapping,pins),/synthetic archive receipt interruption/);await empty()
 await db.exec('drop trigger fail_fixture on island_sidecar_proof.receipt;drop function island_sidecar_proof.fail_fixture()')
 assert.deepEqual(await snapshot(),before)
 const result=await localArchiveSidecars(db,mapping,pins)
 assert.equal(result.activationReady,false);assert.equal(result.replay,false)
 assert.deepEqual([result.mailCount,result.ledgerCount,result.giftCount,result.cardRoomCount],[2,2,1,1])
 const stored=(await q('select source_snapshot,sidecar_plan from '+schema+'.archive')).rows[0]
 assert.deepEqual(stored.source_snapshot,before)
 assert.equal(stored.source_snapshot.physical[0].state.archiveV1,fixture[0].state.archiveV1)
 assert.deepEqual(stored.sidecar_plan.shared.cards,cardRooms)
 assert.deepEqual(stored.sidecar_plan.shared.gifts,gifts)
 assert.deepEqual(stored.sidecar_plan.ledgers.map(l=>l.paid[0].uncredited),[[1,0,0],[0,1,0]])
 assert.equal(legacyMailProjection(stored.sidecar_plan,ids[2],'janghowon').length,1)
 assert.deepEqual(legacyMailProjection(stored.sidecar_plan,ids[3],'janghowon'),[])
 assert.deepEqual(legacyMailProjection(stored.sidecar_plan,ids[1],'dkrc'),[])
 assert.ok(!JSON.stringify(result).includes('synthetic village note')&&!JSON.stringify(result).includes(ids[0]))
 assert.deepEqual(await localArchiveSidecars(db,mapping,pins),{...result,replay:true})
 for(const role of ['anon','authenticated','service_role']){
  await db.exec('set role '+role)
  await assert.rejects(q('select * from '+schema+'.archive'),/permission denied/)
  await assert.rejects(q('select * from '+schema+'.receipt'),/permission denied/)
  await db.exec('reset role')
 }
 await db.close();db=await PGlite.create(dir)
 assert.deepEqual(await localSidecarReadback(db),{...result,replay:true})
 assert.deepEqual(await localArchiveSidecars(db,mapping,pins),{...result,replay:true})
 assert.deepEqual(await snapshot(),before)
 await q("update island_private.gardens set revision=4 where scope='production'")
 await assert.rejects(localArchiveSidecars(db,mapping,pins),/Pinned source snapshot changed/)
 assert.deepEqual(await localSidecarReadback(db),{...result,replay:true})
 await q("update "+schema+".archive set sidecar_plan=jsonb_set(sidecar_plan,'{mail}','[]'::jsonb)")
 await assert.rejects(localSidecarReadback(db),/Private archive readback differs/)
 assert.equal(await one('select count(*)::int from '+schema+'.receipt'),1)
 const readiness=await one('select public.island_account_readiness_draft()')
 assert.equal(readiness.provisioned,false);assert.equal(readiness.gameReady,false)
 assert.equal(await one('select enabled from island_account_draft.realtime_gate where singleton'),false)
 console.log('PASS local private sidecar archive: exact raw rows + owner/guest farm receipts, mail/active cards/gifts, crash rollback, stale pin, cross-world privacy, reopen/replay and tamper refusal; no activation')
}finally{await db.close();await rm(dir,{recursive:true,force:true})}
