import test from 'node:test'
import assert from 'node:assert/strict'
import {readPark,changeRide,parkPads,price,earnTickets,parkClear,parkGoal} from '../src/world/park/theme-park.ts'
import {route} from '../src/world/land/footpath.ts'

test('new parks can build without grinding, reuse tickets and cannot exploit replacement',()=>{
 const p=readPark(null),before=p.tickets
 assert.ok(changeRide(p,0,'ship'))
 assert.equal(p.tickets,before-price.ship)
 assert.ok(!changeRide(p,0,'ship'))
 assert.ok(changeRide(p,0,'carousel'))
 assert.equal(p.tickets,before-price.carousel)
 assert.ok(changeRide(p,0,null))
 assert.equal(p.tickets,before)
 assert.ok(!changeRide(p,8,'ship')&&!changeRide(p,0,'other'))
 p.tickets=0
 const copy=structuredClone(p)
 assert.ok(!changeRide(p,0,'wheel'))
 assert.deepEqual(copy,p)
 assert.equal(earnTickets(p,5),15)
 assert.equal(p.best,5)
 const saved=JSON.stringify(p)
 assert.deepEqual(readPark(saved),p)
 for(const bad of ['null','[',JSON.stringify({...p,sites:[0,1]}),JSON.stringify({...p,best:-1}),JSON.stringify({...p,tickets:'10'})]){
  assert.deepEqual(readPark(bad),readPark(null))
 }
})
test('each construction gate is reachable from dock, rink or another gate',()=>{
 const points=[{x:0,z:13},...[0,1,2,3,4].map(parkGoal)]
 for(const pad of parkPads)assert.ok(!parkClear(pad.x,pad.z))
 for(const p of points)for(const q of points)if(p!==q){
  assert.ok(parkClear(p.x,p.z)&&route(p,q,parkClear).length)
 }
})
