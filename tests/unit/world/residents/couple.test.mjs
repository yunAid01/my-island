import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene} from 'three'
import {heroModel} from '../../../../src/render/residents/couple/couple.ts'
import {hostSip} from '../../../../src/render/residents/dialogue/host-sip.ts'
import {understudies} from '../../../../src/world/residents/couple/presence.ts'
import {coupleAt,coupleStay,coupleStops} from '../../../../src/world/residents/couple/days.ts'
import {coupleLines,coupleTalk} from '../../../../src/world/residents/couple/talk.ts'
import {excursionPass} from '../../../../src/world/residents/life/resident-ground.ts'
import {residentCanRest} from '../../../../src/world/residents/life/resident-rail.ts'
import {setRailClock,trainBlocks} from '../../../../src/world/island-rail/footing.ts'
import {friendHomes,clubDoor} from '../../../../src/world/residents/club/homes.ts'
import {ground} from '../../../../src/world/journey.ts'
import {jetty} from '../../../../src/world/homestead/harbor-green.ts'
import {route} from '../../../../src/world/footpath.ts'
import {townBlocked} from '../../../../src/world/new-town.ts'
test('tea with 지원 and 예진 swaps only their arms, never the whole body',()=>{
 for(const id of ['jiwon','yejin']){
  const rig=heroModel(new Scene(),id),sip=hostSip(rig)
  sip.pose(1);assert.ok(rig.body.visible&&rig.head.visible&&!rig.leftHand.parent.visible&&!rig.rightHand.parent.visible)
  sip.pose();assert.ok(rig.leftHand.parent.visible&&rig.rightHand.parent.visible)
 }
})
test('a neighbour slips away when its player signs in and comes back a while after',()=>{
 const a=understudies();a.tick([0],0)
 assert.deepEqual([0,1,2,3].map(a.size),[0,1,1,1],'whoever is already playing is never shown')
 a.tick([0,1],10);a.tick([0,1],10.4)
 assert.equal(a.home(1),false)
 a.tick([0],10.5);a.tick([0],15);assert.equal(a.size(1),0,'a short reconnection shows nothing')
 a.tick([0,1],16);a.tick([0],17);a.tick([0],36);assert.equal(a.size(1),0)
 for(let t=37;t<39;t+=.1)a.tick([0],t)
 assert.ok(a.home(1)&&!a.home(0))
 const b=understudies();b.tick([],0);b.tick([1],.1);b.tick([1],.5);assert.ok(b.size(1)>.3&&b.size(1)<.7)
})
for(const id of ['jiwon','yejin'])test(id+' keeps to open ground beside the other, without a jump',()=>{
 let before=coupleAt(id,0);const stayed=new Set()
 for(let t=.2;t<coupleStay*coupleStops[id].length*2;t+=.2){
  const now=coupleAt(id,t)
  assert.ok(Math.hypot(now.x-before.x,now.z-before.z)<.5,'jump at '+t)
  assert.ok(excursionPass(now.x,now.z),'blocked at '+t)
  if(!residentCanRest(now.x,now.z)){
   assert.ok(['walk','run'].includes(now.kind),'resting on railway at '+t)
   setRailClock(t);assert.ok(!trainBlocks(now.x,now.z),'crossing under the train at '+t)
  }
  if(!now.speed)stayed.add(now.stop)
  before=now
 }
 assert.equal(stayed.size,coupleStops[id].length)
 for(const page of Object.values(coupleTalk[id]).flat().flatMap(l=>l.split('|')))assert.ok(page.length>2&&page.length<46,page)
 assert.ok(coupleLines(id,'home',13,[]).length)
})
test('the four friends have a free doorstep on the new lawn',()=>{
 for(const h of friendHomes){const d=clubDoor(h);assert.ok(townBlocked(h.x,h.z)&&!townBlocked(d.x,d.z)&&excursionPass(d.x,d.z),h.id)}
})
test('the lawn is walked to from the pier, ends in a jetty, and never leads under the sea',()=>{
 for(const h of friendHomes)assert.ok(route({x:3.4,z:88},clubDoor(h),excursionPass).length,h.id)
 assert.equal(ground('home',0,jetty.x,jetty.front-.5),0)
 for(let x=16;x<=76;x+=.5)for(let z=74;z<=104;z+=.5){const y=ground('home',0,x,z);if(y!==null&&x>38)assert.ok(y>-1.5,'under water at '+x+','+z)}
})
