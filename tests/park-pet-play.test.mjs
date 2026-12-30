import test from 'node:test'
import assert from 'node:assert/strict'
import {petParkSite,petParkBlocked,petParkPose,parkPetVisitors,petParkSlot,allocateParkPets} from '../src/world/park/park-pet-play.ts'
import {parkClear,parkGoal} from '../src/world/park/theme-park.ts'
import {route} from '../src/world/land/footpath.ts'
import {parkTrees} from '../src/world/park/park-timber.ts'
test('pet-only pen has a paved public approach reachable from pier, separate from trees',()=>{
 const {x,z,halfWidth,halfDepth}=petParkSite
 // Coaster rear supports are at z=-37.1; keep the entire pen clear.
 assert.ok(z+halfDepth < -38.6);
 assert.ok(petParkBlocked(x,z));assert.equal(parkClear(x,z),false)
 const entrance=parkGoal(14)
 assert.deepEqual(entrance,petParkSite.goal)
 assert.ok(parkClear(entrance.x,entrance.z))
 assert.ok(route({x:0,z:13},entrance,parkClear).length)
 assert.ok(parkTrees.every(t=>Math.abs(t.x-x)>halfWidth||Math.abs(t.z-z)>halfDepth))
})
test('only travel-ready owned pets are admitted and costumes survive enrollment exclusion',()=>{
 const a=parkPetVisitors({role:0,daycare:['curl'],petOutfits:{tiger:'star'}})
 assert.deepEqual(a.map(v=>v.id),['boksul','tiger','dragon'])
 assert.equal(a[1].look,'star')
 assert.equal(parkPetVisitors({role:2}).length,4)
 assert.equal(parkPetVisitors({role:1,daycare:['park','wawa','dragon']}).length,0)
 const both=[...a,...parkPetVisitors({role:1})]
 assert.equal(new Set(both.map(p=>petParkSlot(p.role,p.id))).size,both.length)
})
test('each pet sees a continuous deterministic bounded cycle; distinct lanes prevent overlap',()=>{
 const all=[...parkPetVisitors({role:0}),...parkPetVisitors({role:1})]
 const actions=new Set(),{halfWidth,halfDepth}=petParkSite
 for(let t=0;t<90;t+=.09){
  const points=all.map(v=>petParkPose(petParkSlot(v.role,v.id),t))
  for(const [i,p] of points.entries()){
   actions.add(p.action);assert.ok(Math.abs(p.x)<halfWidth-.3&&Math.abs(p.z)<halfDepth-.3&&p.y>=0&&p.y<1.4)
   assert.deepEqual(p,petParkPose(petParkSlot(all[i].role,all[i].id),t))
   const next=petParkPose(petParkSlot(all[i].role,all[i].id),t+.09)
   assert.ok(Math.hypot(p.x-next.x,p.z-next.z,p.y-next.y)<.6)
   for(const q of points.slice(i+1))assert.ok(Math.hypot(p.x-q.x,p.z-q.z)>1.05)
  }
 }
 for(const k of ['slide','seesaw','ring','ball','rest'])assert.ok(actions.has(k),k)
})

test('all four roles share the same fixed toy lanes fairly and overflow remains available to follow',()=>{
 const visitors=[0,1,2,3].flatMap(role=>parkPetVisitors({role,daycare:role===2?['curl']:[]}))
 const id=p=>p.role+':'+p.id
 const heard=new Set()
 for(const t of [0,18,36,54]){
  const {playing,waiting}=allocateParkPets(visitors,t)
  assert.equal(playing.length,7)
  assert.equal(new Set(playing.map(v=>petParkSlot(v.role,v.id))).size,playing.length)
  assert.equal(new Set([...playing,...waiting].map(id)).size,visitors.length)
  assert.equal(playing.length+waiting.length,visitors.length)
  assert.deepEqual(allocateParkPets([...visitors].reverse(),t),{playing,waiting})
  assert.ok([0,1,2,3].every(role=>playing.some(p=>p.role===role)))
  playing.forEach(p=>heard.add(id(p)))
 }
 assert.equal(heard.size,visitors.length)
 const duplicate=allocateParkPets([...visitors,visitors[0]],0)
 assert.equal(duplicate.playing.length+duplicate.waiting.length,visitors.length)
 assert.equal(petParkSlot(1,'boksul'),-1)
})
