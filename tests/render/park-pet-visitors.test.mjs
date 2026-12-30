import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene,Group} from 'three'
import {petVisitorsFrame} from '../../src/render/theme-park/visitors.ts'
import {petParkSite,petParkIdentity} from '../../src/world/park/park-pet-play.ts'
import {travelPetVisitors} from '../../src/world/pets/travel-pet-visitors.ts'

test('toy occupants and following overflow are mutually exclusive for four owners, including Siru',()=>{
 const scene=new Scene(),deck=new Group(),actors=new Map()
 const states=[0,1,2,3].map(role=>({role,daycare:role===2?['curl']:[]}))
 for(const {role} of states){
  const root=new Group();root.position.set(petParkSite.goal.x+role*.2,0,petParkSite.goal.z)
  scene.add(root);actors.set(role,{root})
 }
 const all=states.flatMap(s=>travelPetVisitors(s))
 let walking=[],playing=[]
 const world={scene,actors,ferry:{deck},followers:{walk:owners=>{walking=owners.flatMap(o=>o.pets)}},petPlay:{tick:(t,dt,near,pets)=>{assert.ok(near);playing=pets}}}
 const heard=new Set()
 for(const now of [0,18000]){
  petVisitorsFrame({world,actor:actors.get(0),peers:states.slice(1),present:14,petVisitors:travelPetVisitors(states[0]),mode:'walk',watchPets:true,dt:.05,time:now/1000,now,walkClear:()=>true})
  const joined=[...playing,...walking]
  assert.equal(joined.length,all.length)
  assert.equal(new Set(joined.map(petParkIdentity)).size,all.length)
  assert.ok(playing.length<=8)
  assert.ok(walking.some(v=>v.role===3&&v.id==='siru'))
  assert.ok(!joined.some(v=>v.role===2&&v.id==='curl'))
  playing.forEach(v=>heard.add(petParkIdentity(v)))
 }
 assert.equal(heard.size,all.length-1)
})
