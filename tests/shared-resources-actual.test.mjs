import test from 'node:test'
import assert from 'node:assert/strict'
import {mkdtempSync,unlinkSync,rmdirSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {actualCatalog} from '../tools/pilots/shared-resources/actual-catalog.mjs'
import {actualResourceStore} from '../tools/pilots/shared-resources/actual-store.mjs'
import {issueWorldSession} from '../server/world-membership.js'
import {forageSites,logBook} from '../src/world/forage.ts'
import {trees} from '../src/world/walk.ts'
import {span} from '../src/world/scale.ts'

const key='a'.repeat(64),now=1700000000000,group='gang-park-park-min'
const sites=actualCatalog()
const token=(world,role,env='test')=>'Bearer '+issueWorldSession(key,env,world,role,now)
const seat=Array.from({length:4},(_,i)=>token(group,i))
const read={op:'read'},lease={op:'lease'}
const take=(s,generation=0)=>({op:'take',id:s.id,generation})
const first=kind=>[...sites.entries.values()].find(s=>s.region==='home'&&s.kind===kind)
const near=s=>({region:s.region,seed:s.seed,x:s.x,z:s.z+1.7})
function position(db,identity,site,t){
 assert.equal(db.request(identity,lease,t).status,200)
 assert.equal(db.trustedMove(identity,near(site),t).status,200)
}
test('actual catalog retains deployed home slot IDs, coordinates, expedition IDs and bounded size',()=>{
 // 374 slots of the first map, then the 173 trees of the outer land after them.
 assert.equal(sites.entries.size,374+173)
 for(const [slot,[x,z]] of trees.entries()){
  const item=sites.entries.get('home:0:tree:'+slot)
  assert.equal(item.x,x*span);assert.equal(item.z,z*span)
 }
 for(const f of forageSites()){
  const item=sites.entries.get('home:0:'+f.kind+':'+f.slot)
  assert.equal(item.x,f.x);assert.equal(item.z,f.z)
 }
 for(const {id} of logBook)assert.ok([...sites.entries.values()].some(x=>x.region===id&&x.kind==='tree'&&x.seed===0))
 assert.equal(sites.fingerprint,actualCatalog().fingerprint)
})
test('active signed seats contend for actual tree, claim body cannot supply pose/owner, exact receipt survives reopen',()=>{
 const dir=mkdtempSync(join(tmpdir(),'island-actual-resource-')),file=join(dir,'world.sqlite')
 let db,other
 try{
  db=actualResourceStore(file,{key,cutoff:now-3600000,sites})
  other=actualResourceStore(file,{key,cutoff:now-3600000,sites})
  const tree=first('tree')
  assert.equal(db.request('Bearer forged',read,now).status,401)
  assert.equal(db.request(token(group,0,'preview'),read,now).status,401)
  assert.equal(db.request(seat[0],read,now).status,409)
  seat.forEach(s=>position(db,s,tree,now))
  assert.equal(db.request(token(group,0),lease,now).status,409)
  assert.equal(db.request(seat[0],{...take(tree),pose:near(tree)},now).status,409)
  const before=db.request(seat[0],read,now),winner=db.request(seat[0],take(tree),now)
  assert.equal(winner.status,200);assert.equal(winner.changed,true)
  assert.equal(winner.home.wood,before.home.wood+3);assert.equal(winner.home.miles,before.home.miles+30)
  for(let i=1;i<4;i++){
   assert.equal(other.request(seat[i],take(tree),now).status,409)
   const view=other.request(seat[i],read,now)
   assert.equal(view.resources[tree.id].until,now+3600000);assert.equal(view.receipt.wood,0)
   assert.equal('accounts'in view,false);assert.equal('receipts'in view,false)
  }
  assert.deepEqual(winner.home.cut,before.home.cut);assert.deepEqual(winner.home.forage.picked,before.home.forage.picked)
  const separate=token('hyoseon-hyerin',0);position(db,separate,tree,now)
  assert.equal(db.request(separate,read,now).resources[tree.id].generation,0)
  db.close();db=undefined;other.close();other=undefined
  db=actualResourceStore(file,{key,cutoff:now,sites})
  position(db,seat[0],tree,now+3600001)
  assert.equal(db.request(seat[0],take(tree),now+3600001).status,409,'stale generation after regrowth')
  assert.equal(db.request(seat[0],read,now+3600001).receipt.wood,3)
  assert.equal(db.request(seat[0],take(tree,1),now+3600001).receipt.wood,6)
 }finally{db?.close();other?.close();unlinkSync(file);rmdirSync(dir)}
})
test('quarantine preserves old private data, actual flower regrows at 15min, expedition timber at 1h',()=>{
 const db=actualResourceStore(':memory:',{key,cutoff:now,sites})
 try{
  const flower=first('flower'),mushroom=first('mushroom'),at=now+3600000
  position(db,seat[0],flower,now)
  assert.equal(db.request(seat[0],take(flower),now).status,423)
  position(db,seat[0],flower,at)
  const one=db.request(seat[0],take(flower),at)
  assert.equal(one.receipt.flower,1);assert.equal(one.home.forage.flower,3)
  const reopened=token(group,0)
  assert.equal(db.request(reopened,lease,at+45001).status,200)
  assert.equal(db.request(reopened,take(mushroom),at+45001).status,409,'new lease cannot claim with stale prior pose')
  position(db,reopened,mushroom,at+45001)
  assert.equal(db.request(reopened,take(mushroom),at+45001).receipt.mushroom,1)
  position(db,seat[1],flower,at+899999)
  assert.equal(db.request(seat[1],take(flower,1),at+899999).status,409)
  assert.equal(db.request(seat[1],take(flower,1),at+900000).receipt.flower,1)
  const lava=[...sites.entries.values()].find(s=>s.region==='lava')
  assert.equal(db.request(seat[1],take(lava),at+900000).status,409)
  position(db,seat[1],lava,at+900000)
  const won=db.request(seat[1],take(lava),at+900000)
  assert.equal(won.receipt.lava,1);assert.equal(won.home.forage.timber[0],1);assert.equal(won.resources[lava.id].until,at+4500000)
 }finally{db.close()}
})
