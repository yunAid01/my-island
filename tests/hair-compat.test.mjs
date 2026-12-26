import test from 'node:test'
import assert from 'node:assert/strict'
import {room,pose} from './support/four-live-fixture.mjs'

// The keys a page opened before the barber accepts from a guest seat. It drops
// the whole pose at any other key, so the friend would vanish from that page.
const known=new Set(['carpool','role','zone','room','park','avatar','snack','daycare','crop','seed','x','y','z','yaw','wave','action','age','jump','fall','tool','vehicle','wearing','fishing','trip','session','revision','serial','relic','gear','hat','table','fair','city','hammerOff','hammerTarget','companionLooks','rail','tubes','dizzy','homeTank','companionJewels','companionWear','companionTrail'])
const hair='bob-blossom'

test('a page from before the barber still accepts a guest with a new haircut',t=>{
 const {clients,wire,tick}=room(t)
 for(const role of [2,3])clients[role].update({...pose(role),hair})
 tick(6000)
 const poses=wire.filter(m=>m.topic==='realtime:walk-four'&&m.event==='pose'&&m.payload.role>=2)
 assert.ok(poses.length>1)
 for(const {payload} of poses)assert.deepEqual(Object.keys(payload).filter(key=>!known.has(key)),[])
})

test('every current page sees the new haircut, its change and its removal',t=>{
 const {clients,wire,tick}=room(t)
 const seen=()=>[0,1,2,3].flatMap(me=>[0,1,2,3].filter(i=>i!==me).map(i=>clients[me].get(i)?.hair))
 for(const role of [0,1,2,3])clients[role].update({...pose(role),hair})
 tick(6000)
 assert.deepEqual(new Set(seen()),new Set([hair]))
 const start=wire.length
 tick(6000)
 assert.equal(wire.slice(start).filter(m=>m.event==='look').length,0,'nothing is repeated while the hair stays')
 for(const role of [0,1,2,3])clients[role].update({...pose(role),hair:'bun-mint'})
 tick(6000)
 assert.deepEqual(new Set(seen()),new Set(['bun-mint']))
 for(const role of [0,1,2,3])clients[role].update(pose(role))
 tick(6000)
 assert.deepEqual(new Set(seen()),new Set([undefined]))
})

test('a made-up haircut or a borrowed seat changes nobody',t=>{
 const {clients,tick,inject}=room(t)
 for(const role of [0,1,2,3])clients[role].update(pose(role))
 tick(3000)
 for(const change of [{hair:'bob-<b>'},{hair:7},{session:'someone-else',hair},{role:0,hair},{role:9,hair}])
  inject(0,{type:'broadcast',event:'look',payload:{role:2,...change}})
 for(const role of [0,1,2,3])clients[role].update({...pose(role),x:3})
 tick(3000)
 for(const role of [1,2,3])assert.equal(clients[0].get(role)?.hair,undefined)
})
