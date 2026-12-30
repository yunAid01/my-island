import test from 'node:test'
import assert from 'node:assert/strict'
import {assertHomeRoute} from './support/home-walk-fixture.mjs'
import {advance,walkingGround} from '../src/world/travel/journey.ts'
import {townBlocked} from '../src/world/plaza/new-town.ts'
import {stairs,stairY} from '../src/world/homestead/highland.ts'
import {railNear} from '../src/world/island-rail/line.ts'
import {terrainMesh} from '../src/render/land/garden-terrain-sample.ts'

const ground=(d,s=0)=>[49.5+.8*d+.6*s,-73.9+.6*d-.8*s]
test('the eastern stone descent connects the hill path to the trackside beach in both directions',()=>{
 const mesh=terrainMesh(false)
 for(const side of [-1,0,1]){
  let last=6.9
  for(let i=-70;i<=418;i++){
   const d=i*.05,[x,z]=ground(d,side),y=walkingGround('home',0,x,z)
   assert.notEqual(y,null,'missing footing at '+[x,z])
   assert.equal(townBlocked(x,z),false)
   assert.ok(Math.abs(y-last)<.23,'step too high at '+[x,z])
   assert.ok(mesh(x,z)<=y+.055,'earth above the stone at '+[x,z])
   assert.ok((railNear(x,z)?.d??Infinity)>3,'inside the railway at '+[x,z])
   last=y
  }
  assert.ok(Math.abs(last)<.16)
 }
})
test('stair edge stops walkers, both landings allow entry',()=>{
 for(const side of [-1.55,1.55]){
  for(const d of [5,10,15,18])assert.equal(walkingGround('home',0,...ground(d,side)),null)
  for(const d of [-3,21])assert.notEqual(walkingGround('home',0,...ground(d,side)),null)
 }
})

test('manual and guided walks climb back up from beside the tunnel',()=>{
 const start={x:47.1,z:-75.7},goal={x:66.3,z:-61.3}
 assertHomeRoute(start,goal,'east stairs down')
 assertHomeRoute(goal,start,'east stairs up')
 for(const direction of [1,-1]){
  const d=direction>0?-2:21
  let [x,z]=ground(d),y=walkingGround('home',0,x,z)
  for(let i=0;i<82;i++){
   const step=advance('home',0,x,z,direction*.8,direction*.6,.05,townBlocked)
   assert.ok(Math.abs(y-step.y)<.23,'smooth manual step')
   ;({x,z,y}=step)
  }
  const [a,b]=ground(d+direction*.28*82)
  assert.ok(Math.hypot(x-a,z-b)<.01)
 }
})

test('the main steps are set into a sloping grassy bank with a walkable rest halfway',()=>{
 const mesh=terrainMesh(false)
 const mid=(stairs.top+stairs.bottom)/2
 assert.equal(stairY(mid+.45),stairY(mid-.45))
 for(let z=stairs.bottom-2;z>=stairs.top+1;z-=.2){
  const y=stairY(z)
  for(const side of [-1,0,1]){
   const x=stairs.x+side
   assert.ok(mesh(x,z)<=y+.08&&mesh(x,z)>y-.65,'embedded tread at '+[x,z])
   assert.equal(walkingGround('home',0,x,z),y)
  }
 }
})
