import test from 'node:test'
import assert from 'node:assert/strict'
import {travelFrame} from '../../src/app/frame/travel-frame.ts'
import {readPose,samePlace} from '../../src/world/talk/pair.ts'

test('private sightseeing still publishes a stationary away pose, never a stale home action',()=>{
 let away=true,packet,updates=0
 const root={position:{x:-49,y:6.9,z:-103},rotation:{y:2}}
 const frame=travelFrame({role:0,players:[{root},{root}],farAway:()=>away,
  live:{update(p){packet=p;updates++}},choices:{get:()=>undefined},hairs:{hair:()=>undefined},
  tailor:{wearing:()=>undefined,hat:()=>undefined},companions:{packet:()=>({})},school:{packet:()=>({})},
  boats:{inside:()=>false},city:{campusOpen:()=>false,open:()=>false},fair:{open:()=>false}})
 assert.equal(frame(0,.016,1,.016,1),true)
 assert.equal(updates,1)
 assert.equal(packet.zone,'travel')
 assert.equal(packet.action,'')
 assert.equal(packet.city,undefined)
 assert.equal(packet.park,undefined)
 assert.equal(samePlace(packet,'home',0),false)
 assert.ok(readPose(packet,1))
 assert.deepEqual(root.position,{x:-49,y:6.9,z:-103})
 away=false
 assert.equal(frame(0,.016,2,.016,2),false)
 assert.equal(updates,1)
})
