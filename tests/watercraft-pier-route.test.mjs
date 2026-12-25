import test from 'node:test'
import assert from 'node:assert/strict'
import {clubBerths,clubDock,clubGangway,nearWatercraft,watercraftSite} from '../src/world/watercraft-site.ts'
import {harbor} from '../src/world/harbor.ts'
import {walkingGround} from '../src/world/journey.ts'
import {bufferedRoute} from '../src/world/footpath.ts'
test('a dry walk from lookout to every berthed craft follows a real connected gangway',()=>{
 const floor=(x,z)=>walkingGround('home',0,x,z)
 const clear=(x,z)=>floor(x,z)!==null
 for(const {x} of Object.values(clubBerths)){
  const goal={x,z:clubDock.z},path=bufferedRoute(watercraftSite,goal,clear)
  assert.ok(bufferedRoute({x:0,z:harbor('home',0).start+15.4},goal,clear).length)
  assert.ok(path.length,'berth '+x+' has a real walking route')
  assert.ok(nearWatercraft(goal.x,goal.z))
  assert.ok(floor(goal.x,goal.z)>-1.95)
 }
 const x=(clubGangway.left+clubGangway.right)/2
 let previous=floor(x,clubGangway.back+.05)
 for(let z=clubGangway.back+.15;z<=clubDock.z;z+=.1){
  const y=floor(x,z)
  assert.notEqual(y,null)
  assert.ok(Math.abs(y-previous)<.12)
  previous=y
 }
 assert.equal(floor(clubDock.left-1,clubDock.z),null)
 assert.equal(floor(clubDock.left+.5,clubDock.z+clubDock.depth/2+.5),null)
})
