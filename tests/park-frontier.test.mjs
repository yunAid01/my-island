import test from 'node:test'
import assert from 'node:assert/strict'
import {parkGoal,parkClear,changeRide,readPark,landmarks,rideNames} from '../src/world/park/theme-park.ts'
import {route} from '../src/world/land/footpath.ts'
import {validRide} from '../src/world/park/ride-party.ts'
import {parkTrees,treeGoal} from '../src/world/park/park-timber.ts'

test('꾸버랜드 connects all three new districts with the ferry and every existing facility',()=>{
 const dock={x:0,z:13}
 assert.equal(new Set(landmarks.map(d=>d.kind)).size,3)
 for(const x of [-61,61]){
  assert.ok(parkClear(x,-68)&&parkClear(x,13))
  assert.ok(route(dock,{x,z:-68},parkClear).length)
 }
 for(const {x,z,site,kind,radius} of landmarks){
  assert.ok(!parkClear(x,z)&&rideNames[kind])
  const stop=parkGoal(site)
  assert.ok(parkClear(stop.x,stop.z)&&stop.z>z+radius)
  for(const q of [dock,...[0,1,2,3,4,6,7,8,10,11,12].map(parkGoal)]){
   assert.ok(route(stop,q,parkClear).length)
   assert.ok(route(q,stop,parkClear).length)
  }
 }
})
test('new groves can be harvested without renumbering the original timber saves',()=>{
 assert.equal(parkTrees[11].x,9.46)
 for(const {site,x,z} of landmarks){
  const i=parkTrees.findIndex(tree=>Math.hypot(tree.x-x,tree.z-z)<16)
  assert.ok(i>=12)
  assert.ok(route(parkGoal(site),treeGoal(i),parkClear).length)
 }
})
test('fixed attractions accept only their own party packets, preserving the four personal building slots',()=>{
 const sender={zone:'travel',role:1,park:true}
 const p=readPark(null)
 assert.ok(changeRide(p,1,'wheel'))
 for(const {site,kind} of landmarks){
  const party={id:45,host:0,site,kind,count:4,members:[0,1,2,3],start:200}
  assert.ok(validRide(party,sender))
  for(const other of [0,4,8,9,10,11,12,13])if(other!==site)assert.ok(!validRide({...party,site:other},sender))
  assert.ok(!changeRide(p,1,kind)&&!changeRide(p,site,'wheel'))
 }
 assert.deepEqual(readPark(JSON.stringify(p)),p)
 assert.deepEqual(p.sites,[null,'wheel',null,null])
})
