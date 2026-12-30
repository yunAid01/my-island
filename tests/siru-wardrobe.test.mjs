import test from 'node:test'
import assert from 'node:assert/strict'
import {room,pose} from './support/four-live-fixture.mjs'
import {travelPetVisitors} from '../src/world/pets/travel-pet-visitors.ts'

test('시루 travels in a side letter so older pages keep the friend',t=>{
 const {clients,wire,tick}=room(t)
 for(const role of [2,3])clients[role].update({...pose(role),siru:7})
 tick(6000)
 const poses=wire.filter(m=>m.topic==='realtime:walk-four'&&m.event==='pose'&&m.payload.role>=2)
 assert.ok(poses.length>1)
 assert.ok(poses.every(m=>!('siru' in m.payload)))
 assert.equal(clients[0].get(3)?.siru,7)
 assert.equal(clients[2].get(3)?.siru,7)
 clients[3].update(pose(3))
 tick(6000)
 assert.equal(clients[0].get(3)?.siru,undefined)
})

test('a made-up number never dresses 시루',t=>{
 const {clients,tick,inject}=room(t)
 for(const role of [0,1,2,3])clients[role].update(pose(role))
 tick(3000)
 for(const siru of [-1,1.5,9999,'7'])inject(0,{type:'broadcast',event:'look',payload:{role:3,hair:null,siru}})
 clients[3].update({...pose(3),x:3});tick(3000)
 assert.equal(clients[0].get(3)?.siru,undefined)
})

test('시루 walks in what the shop sold and otherwise in the quilt',()=>{
 const look=siru=>travelPetVisitors({role:3,...(siru===undefined?{}:{siru})},'kkuik').find(p=>p.id==='siru')?.look
 assert.equal(look(7),'shop-7');assert.equal(look(),'base')
})
