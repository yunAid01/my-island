import test from 'node:test'
import assert from 'node:assert/strict'
import {shops,storeBlocked,marketLane} from '../src/world/high-street.ts'
import {tailorCenter,tailorSpot,tailorBlocked} from '../src/world/tailor-shop.ts'
import {town} from '../src/world/new-town.ts'
import {homePath} from '../src/world/placement.ts'
import {inPlaza} from '../src/world/plaza.ts'
import {campfireBlocked} from '../src/world/homestead/campfire.ts'
import {ground} from '../src/world/journey.ts'
import {nearStage,stageBlocked} from '../src/world/concert.ts'
import {nearMeadow} from '../src/world/meadow.ts'
import {nearOrchard} from '../src/world/orchard.ts'
import {route} from '../src/world/footpath.ts'
import {freeGround} from '../src/world/village-decor.ts'
import {nurseryLayout,nurseryBlocked,yardCenter} from '../src/world/boksul-yard.ts'

test('the shops line the road from the plaza to the pier, and the old street is an open lane west',()=>{
 const sites=[shops[0],town.exchange,tailorCenter,shops[1],town.pets]
 // Every doorstep is a few paces from the paving, and no shop crowds the next one.
 for(const s of sites)assert.ok(!inPlaza(s.x,s.z)&&[-6,-4,-2,0,2,4,6].some(dx=>homePath(s.x+dx,s.z+2.9)))
 assert.ok(sites.every((s,i)=>sites.every((q,j)=>i===j||Math.abs(s.x-q.x)>=9||Math.abs(s.z-q.z)>=6)))
 const pass=(x,z)=>ground('home',0,x,z)===0&&!storeBlocked(x,z)&&!tailorBlocked(x,z)&&!stageBlocked(x,z)&&!campfireBlocked(x,z)&&!nearMeadow(x,z)&&!nearOrchard(x,z)
 for(let x=marketLane.left+.5;x<=marketLane.right-.5;x+=.5){
  assert.ok(pass(x,marketLane.z),`street ${x}`)
  assert.ok(!freeGround(Math.round(x),Math.round(marketLane.z)))
 }
 for(const site of sites)for(const x of [-2.5,0,2.5])for(const z of [-2,0,2.2]){
  assert.equal(ground('home',0,site.x+x,site.z+z),0)
  assert.ok(!nearStage(site.x+x,site.z+z)&&!nearOrchard(site.x+x,site.z+z))
 }
 for(const goal of [shops[0].door,shops[1].door,tailorSpot])assert.ok(route({x:0,z:2},goal,pass).length)
})
test('nursery has separate safety pads and an open central arrival path',()=>{
 assert.equal(nurseryLayout.zones.length,3)
 for(const zone of nurseryLayout.zones){
  assert.ok(nurseryBlocked(yardCenter.x+zone.x,yardCenter.z+zone.z))
 }
 assert.ok(nurseryLayout.zones.every(zone=>Math.abs(zone.x)-zone.w/2>4.4))
 for(let dz=-2.9;dz<=5;dz+=.2)assert.ok(!nurseryBlocked(yardCenter.x,yardCenter.z+dz))
})

test('annex construction site occupies dry separate land and leaves the public market free',async()=>{
 const {constructionSite:s,constructionReserved}=await import('../src/world/construction-site.ts')
 const {homeReserved}=await import('../src/world/forage.ts')
 for(let x=s.x-4;x<=s.x+4;x++)for(let z=s.z-3;z<=s.z+4;z++){
  assert.equal(ground('home',0,x,z),0)
  assert.ok(!storeBlocked(x,z)&&!tailorBlocked(x,z)&&!stageBlocked(x,z)&&!nearOrchard(x,z)&&!nearMeadow(x,z))
  assert.ok(!freeGround(x,z)&&homeReserved(x,z))
 }
 for(let x=marketLane.left;x<=marketLane.right;x++) assert.ok(!constructionReserved(x,marketLane.z))
 const door={x:s.x,z:s.z+4.45}
 const pass=(x,z)=>ground('home',0,x,z)===0&&!(Math.abs(x-s.x)<4.2&&Math.abs(z-s.z)<3.5)
 assert.ok(route({x:s.x,z:s.z+6},door,pass).length)
})