import test from 'node:test'
import assert from 'node:assert/strict'
import {skewers,greenStart,startGrill,grillStatus,flipGrill,eatGrill} from '../src/world/plaza/barbecue.ts'
import {barbecueCenter,barbecueSpot,barbecueBlocked,nearBarbecue,barbecueReserved} from '../src/world/plaza/barbecue.ts'
import {ground} from '../src/world/travel/journey.ts'
import {route} from '../src/world/land/footpath.ts'
import {depthAt} from '../src/world/land/basins.ts'

test('the picnic table is solid with a walkable, reserved entrance away from the pond',()=>{
 const {x,z}=barbecueCenter
 const pass=(u,v)=>ground('home',0,u,v)!==null&&!barbecueBlocked(u,v)
 for(let u=x-2.1;u<x+2.2;u+=.3)for(let v=z-1.35;v<z+1.4;v+=.3){
  assert.equal(ground('home',0,u,v),0)
  assert.ok(!depthAt('home',u,v))
  assert.ok(barbecueBlocked(u,v)&&barbecueReserved(u,v))
 }
 assert.ok(!nearBarbecue(x,z-2))
 assert.ok(nearBarbecue(barbecueSpot.x,barbecueSpot.z))
 assert.ok(barbecueReserved(barbecueSpot.x,barbecueSpot.z))
 assert.ok(route({x:0,z:2},barbecueSpot,pass).length)
})

test('each skewer must be turned once and cooked on both sides before eating',()=>{
 assert.deepEqual(skewers.map(s=>s.id),['shrimp','mushroom','meat'])
 assert.equal(grillStatus(null,0).phase,'idle')
 for(const s of skewers){
  const start=1234.56,turn=start+s.seconds*greenStart,end=turn+s.seconds*greenStart
  const first=startGrill(s,start)
  assert.equal(grillStatus(first,start).wait,s.seconds*greenStart)
  assert.equal(grillStatus(first,start).left,s.seconds)
  assert.equal(flipGrill(first,turn-.001),first)
  assert.equal(grillStatus(first,turn).phase,'grilling')
  assert.equal(grillStatus(first,turn).canFlip,true)
  assert.equal(eatGrill(first,turn),first)
  const second=flipGrill(first,turn)
  assert.equal(first.flipped,false)
  assert.equal(second.flipped,true)
  assert.equal(grillStatus(second,turn).progress,0)
  assert.equal(grillStatus(second,end-.001).phase,'grilling')
  assert.equal(eatGrill(second,end-.001),second)
  assert.equal(grillStatus(second,end).phase,'ready')
  assert.equal(grillStatus(second,end).canFlip,false)
  assert.equal(flipGrill(second,end),second)
  assert.equal(eatGrill(second,end),null)
 }
})

test('leaving either side on the fire too long burns it even if no frames were drawn',()=>{
 for(const s of skewers){
  const first=startGrill(s,10),second=flipGrill(first,10+s.seconds*.8)
  for(const grill of [first,second]){
   const late=grill.start+s.seconds
   assert.deepEqual(grillStatus(grill,late),{phase:'burnt',progress:1,canFlip:false,left:0,wait:0})
   assert.equal(flipGrill(grill,late),grill)
   assert.equal(eatGrill(grill,late+60),grill)
   assert.equal(grillStatus(startGrill(s,late),late).phase,'grilling')
  }
 }
})
