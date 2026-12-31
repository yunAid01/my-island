import test from 'node:test'
import assert from 'node:assert/strict'
import {room,pose} from './support/four-live-fixture.mjs'
import {quay} from '../src/world/cruise/quay.ts'
import {cruiseRide} from '../src/render/cruise/ride.ts'
import {minibus} from '../src/render/island-wide/passengers.ts'
import {setRailClock} from '../src/world/island-rail/footing.ts'
import {selectWestStation} from '../src/world/homestead/station-layout.ts'

const sailing=(role,deck)=>({...pose(role),y:7,z:-200,rail:true,...(deck?{deck}:{})})
const roles=[0,1,2,3],first=[2,-11,.5,1],then=[2.4,-9,0,1]

test('a page from before the walks on deck still accepts a guest who strolls there',t=>{
 const {clients,wire,tick}=room(t)
 const start=wire.length
 for(const role of [2,3])clients[role].update(sailing(role,first))
 tick(6000)
 const poses=wire.slice(start).filter(m=>m.event==='pose'&&m.payload.role>=2)
 assert.ok(poses.length>1)
 for(const {payload} of poses){assert.equal('deck' in payload,false);assert.equal(payload.rail,true)}
})
test('every current page hears where on deck a friend is, each step and the end of it',t=>{
 const {clients,wire,tick}=room(t)
 const heard=()=>roles.flatMap(me=>roles.filter(i=>i!==me).map(i=>clients[me].get(i)?.deck))
 for(const deck of [first,then]){
  for(const role of roles)clients[role].update(sailing(role,deck))
  tick(6000);for(const d of heard())assert.deepEqual(d,deck)
 }
 const start=wire.length;tick(6000)
 assert.equal(wire.slice(start).filter(m=>m.event==='deck').length,0,'nothing is repeated while one stands still')
 for(const role of roles)clients[role].update(sailing(role))
 tick(6000);assert.deepEqual(new Set(heard()),new Set([undefined]),'sitting again')
 for(const role of roles)clients[role].update(sailing(role,first))
 tick(6000);for(const role of roles)clients[role].update(pose(role))
 tick(6000);assert.deepEqual(new Set(heard()),new Set([undefined]),'ashore')
})
test('an impossible place on deck or a borrowed seat moves nobody',t=>{
 const {clients,tick,inject}=room(t)
 for(const role of roles)clients[role].update(sailing(role))
 tick(3000)
 for(const change of [{deck:[9,0,0,1]},{deck:'x'},{session:'someone-else',deck:first},{role:0,deck:first},{role:9,deck:first}])
  inject(0,{type:'broadcast',event:'deck',payload:{role:2,...change}})
 for(const role of roles)clients[role].update({...sailing(role),x:3})
 tick(3000)
 for(const role of [1,2,3]){assert.ok(clients[0].get(role));assert.equal(clients[0].get(role).deck,undefined)}
})
test('the pets of a friend on foot start at the harbour where the friend is',()=>{
 selectWestStation(true);setRailClock(20)
 const before={...minibus};cruiseRide(()=>{})
 try{for(const [role,p] of [[2,{x:-1,y:quay.y,z:141}],[3,{x:-70,y:7,z:-162}]]){
  const actor={root:{position:{...p,set(){}},rotation:{set(){}},userData:{deck:[0,0,0,-1]}},restPose(){}}
  assert.ok(minibus.seat(actor,role,20))
  for(let k=0;k<5;k++){const q=minibus.pet(role,k);assert.ok(Math.hypot(q.x-p.x,q.z-p.z)<45,`role ${role} pet ${k} at ${q.x},${q.z}`)}
 }}finally{Object.assign(minibus,before)}
})
