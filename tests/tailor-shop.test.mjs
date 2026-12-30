import {test} from 'node:test'
import assert from 'node:assert/strict'
import {tailorCenter,tailorSpot,nearTailor,tailorBlocked,tailorReserved} from '../src/world/shops/tailor-shop.ts'
import {route} from '../src/world/land/footpath.ts'
import {ground} from '../src/world/travel/journey.ts'
import {homeLots} from '../src/world/talk/community.ts'
import {nearStage,stageBlocked} from '../src/world/plaza/concert.ts'
import {barbecueReserved,barbecueBlocked} from '../src/world/plaza/barbecue.ts'
import {depthAt} from '../src/world/land/basins.ts'

test('the tailor has a protected entrance accessible from the plaza without crossing homes or picnic tables',()=>{
 const {x,z}=tailorCenter
 const pass=(u,v)=>ground('home',0,u,v)!==null&&!stageBlocked(u,v)&&!barbecueBlocked(u,v)&&!tailorBlocked(u,v)
 for(let i=-3;i<=3;i+=.5)for(let j=-2;j<=4;j+=.5){
  const u=x+i,v=z+j
  assert.equal(ground('home',0,u,v),0)
  assert.ok(!depthAt('home',u,v)&&!nearStage(u,v)&&!barbecueReserved(u,v))
  assert.ok(homeLots.every(([a,b])=>Math.abs(a-u)>3||Math.abs(b-v)>5))
  assert.ok(tailorReserved(u,v))
  if(Math.abs(i)<=2.5&&Math.abs(j)<=1.5)assert.ok(tailorBlocked(u,v))
 }
 assert.ok(!nearTailor(x,z)&&!nearTailor(x,z-3)&&!nearTailor(x+3,z+3))
 assert.ok(nearTailor(tailorSpot.x,tailorSpot.z))
 assert.ok(route({x:0,z:2},tailorSpot,pass).length)
})
