import test from 'node:test'
import assert from 'node:assert/strict'
import {clubAt,clubStay,clubStops} from '../../../../src/world/residents/club/days.ts'
import {wanderer} from '../../../../src/world/residents/life/wander.ts'
import {clubLines,clubTalk} from '../../../../src/world/residents/club/talk.ts'
import {clubDoor,clubHomes,nearClubHome} from '../../../../src/world/residents/club/homes.ts'
import {club} from '../../../../src/world/residents/club/people.ts'
import {cottageKey,validRoomKey} from '../../../../src/world/homes/indoor-presence.ts'
import {excursionPass} from '../../../../src/world/residents/life/resident-ground.ts'
import {residentCanRest} from '../../../../src/world/residents/life/resident-rail.ts'
import {setRailClock,trainBlocks} from '../../../../src/world/island-rail/footing.ts'
import {homeLots} from '../../../../src/world/talk/community.ts'
import {walkingGround} from '../../../../src/world/travel/journey.ts'
import {townBlocked} from '../../../../src/world/plaza/new-town.ts'
for(const id of ['taeyoung','beomjin','seoyeon'])test(id+' keeps to open ground all day and never jumps',()=>{
 for(const s of clubStops[id])assert.ok(excursionPass(s.x,s.z)&&excursionPass(s.x+1.4*Math.sin(s.yaw),s.z+1.4*Math.cos(s.yaw)),s.scene)
 let before=clubAt(id,0);const stayed=new Set()
 for(let t=.2;t<clubStay*clubStops[id].length*2;t+=.2){
  const now=clubAt(id,t)
  assert.ok(Math.hypot(now.x-before.x,now.z-before.z)<.65,'jump at '+t)
  assert.ok(excursionPass(now.x,now.z),'blocked at '+t)
  if(!residentCanRest(now.x,now.z)){
   assert.ok(['walk','run'].includes(now.kind),'resting on railway at '+t)
   setRailClock(t);assert.ok(!trainBlocks(now.x,now.z),'crossing under the train at '+t)
  }
  if(!now.speed)stayed.add(now.stop)
  before=now
 }
 assert.equal(stayed.size,clubStops[id].length)
 for(const page of Object.values(clubTalk[id]).flat().flatMap(l=>l.split('|')))assert.ok(page.length>2&&page.length<46,page)
 const told=[],heard=[];for(let i=0;i<6;i++)heard.push(clubLines(id,'home',13,told,()=>(i*.37)%1).join('|'))
 assert.equal(new Set(heard).size,6)
})
test('the four new homes have a free doorstep and a room of their own',()=>{
 for(const h of clubHomes){
  const d=clubDoor(h);assert.equal(nearClubHome(d.x,d.z)?.id,h.id);assert.notEqual(walkingGround('home',0,d.x,d.z),null)
  assert.ok(townBlocked(h.x,h.z)&&!townBlocked(d.x,d.z))
  assert.ok(validRoomKey(cottageKey(h.id)));assert.ok(club[h.id].stories.length>=3)
  assert.ok(homeLots.every(([x,z])=>Math.hypot(x-h.x,z-h.z)>8))
 }
 assert.throws(()=>cottageKey('nobody'))
})


test('a misplaced stop never teleports a resident onto forbidden ground',()=>{
 const good={x:-3,z:2,yaw:0},bad={x:0,z:-65,yaw:0},third={x:-2,z:4,yaw:0}
 const schedule=[good,bad,third],a=wanderer(schedule,20,1.7),b=wanderer(schedule,20,1.7)
 for(const time of [0,20,41,100,1000]){
  const p=a(time);assert.equal(p.speed,0);assert.ok(excursionPass(p.x,p.z))
  assert.deepEqual([p.x,p.z],[good.x,good.z])
  assert.deepEqual(a(time),b(time))
 }
})
