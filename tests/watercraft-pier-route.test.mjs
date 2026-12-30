import test from 'node:test'
import assert from 'node:assert/strict'
import {clubBerths,clubDock,clubGangway,clubGateApproach,nearWatercraft,watercraftSite} from '../src/world/boats/watercraft-site.ts'
import {berths,occupied} from '../src/world/harbor/marina.ts'
import {harbor} from '../src/world/harbor/harbor.ts'
import {advance,ground,walkingGround} from '../src/world/travel/journey.ts'
import {bufferedRoute} from '../src/world/land/footpath.ts'
test('a dry walk from lookout to every berthed craft follows a real connected gangway',()=>{
 const floor=(x,z)=>walkingGround('home',0,x,z)
 const clear=(x,z)=>floor(x,z)!==null
 for(const b of berths){
  assert.equal(ground('home',0,b.x,b.z),null,b.id)
  for(let x=b.x-4;x<=b.x+4;x+=.5)for(let z=b.z-2.5;z<=b.z+2.5;z+=.5)
   if(occupied(x,z))assert.equal(floor(x,z),null,b.id+' hull reserve '+x+','+z)
 }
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
 let walker={...clubGateApproach,y:floor(clubGateApproach.x,clubGateApproach.z)}
 for(let i=0;i<60&&walker.z<clubDock.z;i++){
  const next=advance('home',0,walker.x,walker.z,0,1,.05)
  assert.ok(next.z>walker.z&&Math.abs(next.y-walker.y)<.13)
  walker=next
 }
 assert.ok(walker.z>=clubDock.z)
 assert.equal(floor(clubDock.left-1,clubDock.z),null)
 assert.equal(floor(clubDock.left+.5,clubDock.z+clubDock.depth/2+.5),null)
})
