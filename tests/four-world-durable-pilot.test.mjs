import test from 'node:test'
import assert from 'node:assert/strict'
import {DatabaseSync} from 'node:sqlite'
import {mkdtempSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {randomBytes} from 'node:crypto'
import {durableWorldStore} from '../tools/pilots/account-admission/durable-world-store.mjs'
import {issueSyntheticSession,verifySyntheticSession} from '../tools/pilots/account-admission/session.mjs'
import {membership,worlds} from '../tools/pilots/account-admission/catalog.mjs'
import frozen from '../server/resource-catalog-v1.json' with {type:'json'}

const site=frozen.sites.find(s=>s.region==='home'&&s.kind==='tree')
const id=[site.region,site.seed,site.kind,site.slot].join(':')
const command={op:'take',id,generation:0}
function setup(t){
 const dir=mkdtempSync(join(tmpdir(),'island-durable-')),path=join(dir,'synthetic.db'),key=randomBytes(32)
 let now=1000,pose={region:site.region,seed:site.seed,x:site.x,z:site.z}
 const admission={verify:header=>verifySyntheticSession(key,header,now)},clients=[]
 const options={clock:()=>now,poseFor:()=>pose}
 function open(){const store=durableWorldStore(path,admission,options);clients.push(store);return store}
 const header=(w,a)=>'Bearer '+issueSyntheticSession(key,membership(w,a),now)
 const db=new DatabaseSync(path)
 db.exec("create table legacy_sentinel(revision int,state text); insert into legacy_sentinel values(7,'unchanged synthetic old profile')")
 t.after(()=>{for(const s of clients)s.close();db.close();rmSync(dir,{recursive:true,force:true})})
 return {open,header,db,advance:n=>{now+=n},move:p=>{pose=p},path,admission,options}
}
test('five same-world screens converge; the fifth seat earns only its own credit and duplicate requests are exactly-once',t=>{
 const f=setup(t),a=f.open(),b=f.open()
 const peers=worlds.dkrc.members.map(id=>f.header('dkrc',id))
 for(const h of peers)assert.equal(a.claim(h),true)
 for(const h of peers)assert.equal(b.read(h).seats,5)
 const award=a.take(peers[4],command)
 assert.ok(award&&!award.replayed);assert.equal(award.assets.state.wood,3);assert.equal(award.assets.state.miles,30)
 assert.equal(b.take(peers[3],command),null)
 assert.equal(b.take(peers[4],command).replayed,true)
 assert.equal(b.read(peers[4]).assets.state.wood,3)
 for(let i=0;i<5;i++){
  const v=b.read(peers[i]);assert.equal(v.resources.revision,1)
  assert.equal(v.resources.resources[id].generation,1)
  assert.equal(v.assets.state.wood,i===4?3:0)
  assert.equal(v.resources.receipt.wood,i===4?3:0)
 }
 const reloaded=f.open();assert.equal(reloaded.read(peers[4]).assets.state.miles,30)
 assert.equal(reloaded.read(peers[0]).resources.revision,1)
 assert.deepEqual({...f.db.prepare('select * from legacy_sentinel').get()},{revision:7,state:'unchanged synthetic old profile'})
})
test('four worlds admit only members, share global account assets but not local estates/resource state',t=>{
 const f=setup(t),s=f.open()
 const a=f.header('dkrc','jiwon'),b=f.header('janghowon','jiwon'),c=f.header('healing','jiwon'),d=f.header('boksul','jiwon')
 assert.ok(s.claim(a));assert.ok(s.take(a,command))
 assert.ok(s.writeEstate(a,0,{house:'dkrc',field:['crop-a']}));assert.equal(s.claim(b),false)
 assert.ok(s.release(a));assert.equal(s.claim(a),false)
 for(const [header,world,capacity] of [[b,'janghowon',4],[c,'healing',4],[d,'boksul',2]]){
  assert.ok(s.claim(header));const v=s.read(header)
  assert.equal(v.seats,capacity);assert.equal(v.assets.state.wood,3)
  assert.equal(v.resources.revision,0);assert.equal(v.estate.state.house,null)
  assert.ok(s.writeEstate(header,0,{house:world,field:[]}))
  // Same canonical resource, different world, different ledger. Do not claim it
  // in every world: the example verifies isolation, not final economy balance.
  assert.ok(s.release(header))
 }
 const a2=f.header('dkrc','jiwon');assert.ok(s.claim(a2))
 assert.equal(s.read(a2).estate.state.house,'dkrc');assert.equal(s.read(a2).resources.revision,1)
 assert.equal(s.writeEstate(a2,0,{house:'stale',field:[]}),null)
 assert.equal(s.read('Bearer invalid'),null)
 const member=membership('boksul','hyoseon');assert.equal(member,null)
 assert.equal(s.claim('Bearer '+issueSyntheticSession(randomBytes(32),membership('dkrc','jiwon'),1000)),false)
 assert.equal(s.take(a2,{...command,world:'boksul'}),null)
 assert.equal(s.take(a2,{...command,role:4}),null)
})
test('transaction rollback, trusted pose, lease expiration and replay after reopening',t=>{
 const f=setup(t),s=f.open(),peer=f.header('dkrc','taeyoung')
 assert.ok(s.claim(peer))
 f.move({region:site.region,seed:site.seed,x:site.x+100,z:site.z})
 assert.equal(s.take(peer,command),null)
 f.move({region:site.region,seed:site.seed,x:site.x,z:site.z})
 f.db.exec("create trigger fail_claim before insert on pilot_claim begin select raise(abort,'forced rollback'); end")
 assert.throws(()=>s.take(peer,command),/forced rollback/)
 assert.equal(s.read(peer).assets.state.wood,0);assert.equal(s.read(peer).resources.revision,0)
 f.db.exec('drop trigger fail_claim')
 assert.ok(s.take(peer,command));f.advance(45001)
 assert.equal(s.read(peer),null);assert.equal(s.take(peer,command),null)
 const next=f.header('dkrc','taeyoung'),reopened=f.open()
 assert.ok(reopened.claim(next));assert.equal(reopened.claim(peer),false)
 assert.equal(reopened.take(next,command).replayed,true)
 assert.equal(reopened.read(next).assets.state.wood,3)
 assert.equal(reopened.read(next).assets.state.miles,30)
})
test('durable proof cannot activate in production',t=>{
 const f=setup(t),old=process.env.VERCEL_ENV
 try{process.env.VERCEL_ENV='production';assert.throws(()=>durableWorldStore(f.path,f.admission,f.options),/Local-only/)}
 finally{if(old===undefined)delete process.env.VERCEL_ENV;else process.env.VERCEL_ENV=old}
})

test('each actual 5/4/4/2 roster has exactly its own visible world and all member seats can lease',t=>{
 const f=setup(t),s=f.open()
 for(const [id,world] of Object.entries(worlds)){
  const headers=world.members.map(a=>f.header(id,a))
  for(const h of headers)assert.ok(s.claim(h))
  assert.equal(f.db.prepare('select count(*) as n from pilot_lease where world=?').get(id).n,world.members.length)
  for(const h of headers)assert.equal(s.read(h).seats,world.members.length)
  const tail=headers.at(-1)
  assert.ok(s.take(tail,command))
  for(const h of headers){
   assert.equal(s.read(h).resources.revision,1)
   assert.equal(s.read(h).resources.resources[command.id].generation,1)
  }
  for(const h of headers)assert.ok(s.release(h))
 }
 assert.equal(f.db.prepare('select count(*) as n from pilot_lease').get().n,0)
 assert.equal(f.db.prepare('select count(*) as n from pilot_resources').get().n,4)
})
