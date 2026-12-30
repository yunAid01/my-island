import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene,Vector3} from 'three'
import {heroModel} from '../../../../src/render/residents/couple/couple.ts'
import {hostSip} from '../../../../src/render/residents/dialogue/host-sip.ts'
import {understudies} from '../../../../src/world/residents/couple/presence.ts'
import {coupleAt,coupleStay,coupleStops} from '../../../../src/world/residents/couple/days.ts'
import {coupleLines,coupleTalk} from '../../../../src/world/residents/couple/talk.ts'
import {excursionPass} from '../../../../src/world/residents/life/resident-ground.ts'
import {residentCanRest} from '../../../../src/world/residents/life/resident-rail.ts'
import {setRailClock,trainBlocks} from '../../../../src/world/island-rail/footing.ts'
import {friendHomes,clubDoor} from '../../../../src/world/residents/club/homes.ts'
import {ground} from '../../../../src/world/travel/journey.ts'
import {jetty} from '../../../../src/world/homestead/harbor-green.ts'
import {route} from '../../../../src/world/land/footpath.ts'
import {townBlocked} from '../../../../src/world/plaza/new-town.ts'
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

test('the native couple avatar keeps walking after many metres and goes idle when stationary',()=>{
 for(const id of ['jiwon','yejin']){
  const rig=heroModel(new Scene(),id),arm=rig.rightHand.parent,rotations=[],steps=[],boot=rig.root.getObjectByName('stride-boot')
  for(let i=0;i<360;i++){
   rig.root.position.z=i*.025
   rig.animate(100+i/60,1,false,false)
   if(i>250){rotations.push(arm.rotation.x);steps.push(boot.getWorldPosition(new Vector3()).z-rig.root.position.z)}
  }
  assert.ok(Math.max(...rotations)-Math.min(...rotations)>.5,'arms still stride after six metres')
  assert.ok(Math.max(...steps)-Math.min(...steps)>.35,'feet still stride after six metres')
  const yaws=[]
  for(let i=0;i<90;i++){rig.animate(106+i/60,0,false,false);if(i>=80)yaws.push(arm.rotation.x)}
  assert.ok(yaws.every(x=>Math.abs(x)<.005),'arms stop when stationary')
  rig.root.position.x=50
  rig.animate(200,1,false,false)
  assert.ok(Math.abs(arm.rotation.x)<.005,'reappearing offscreen resident does not stride across a teleport')
  const resumed=[]
  for(let i=1;i<90;i++){rig.root.position.x=50+i*.025;rig.animate(200+i/60,1,false,false);resumed.push(arm.rotation.x)}
  assert.ok(Math.max(...resumed)-Math.min(...resumed)>.5,'walking resumes from the fresh position')
 }
})
test('couple peer reconnect hides the offline lookalike immediately; grace delays reappearance',()=>{
 const a=understudies();a.tick([0],0)
 assert.equal(a.avatarSize(1),1)
 a.tick([0,1],.01);assert.equal(a.avatarSize(1),0)
 a.tick([0,1],.5);assert.equal(a.avatarSize(1),0)
 a.tick([0],1);a.tick([0],10);assert.equal(a.avatarSize(1),0)
 a.tick([0,1],11);a.tick([0],12);a.tick([0],31);assert.equal(a.avatarSize(1),0)
 for(let i=0;i<20;i++)a.tick([0],32+i*.1)
 assert.equal(a.avatarSize(1),1)
 a.tick([0,1],34);assert.equal(a.avatarSize(1),0)
})
