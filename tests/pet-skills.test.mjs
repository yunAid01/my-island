import test from 'node:test'
import assert from 'node:assert/strict'
import {rosters} from '../src/world/pets/pet-looks.ts'
import {skillFor,skillClock,skillSpot,performanceAt} from '../src/world/pets/pet-skills.ts'

test('each of the seven companions has its own trick, including both dragons',()=>{
 const names=new Set()
 rosters.forEach((roster,seat)=>roster.forEach(id=>{
  const skill=skillFor(seat,id)
  names.add(skill.kind)
  assert.ok(skill.name)
  for(let t=0;t<2.9;t+=.016){
   const {pose,show,power}=performanceAt(skill.kind,t)
   assert.ok(show>=0&&show<=1&&power>=0&&power<=1)
   assert.ok(pose.hop>=0&&pose.limbs.length===2)
   for(const step of pose.limbs)assert.ok(Object.values(step).every(Number.isFinite))
  }
 }))
 assert.equal(names.size,7)
 assert.equal(skillFor(1,'boksul'),undefined)
 assert.equal(skillFor(0,'wawa'),undefined)
 assert.equal(skillFor(1,'unknown'),undefined)
})
test('the cooldown belongs to one pet and owner and cannot overlap another performance',()=>{
 const clock=skillClock()
 assert.equal(clock.start(0,'park',0),false)
 assert.ok(clock.start(0,'dragon',1))
 assert.equal(clock.wait(0,'dragon',1),8)
 assert.equal(clock.wait(1,'dragon',1),0)
 assert.equal(clock.start(0,'tiger',2),false)
 assert.equal(clock.start(0,'dragon',5),false)
 assert.ok(clock.start(1,'dragon',5))
 assert.equal(clock.wait(0,'dragon',8.3),1)
 assert.ok(clock.start(0,'dragon',9))
})
test('tricks can switch shoulders but never land in water or on a cliff',()=>{
 const player={x:0,y:0,z:0}
 assert.ok(skillSpot(player,0,()=>0).x<0)
 assert.ok(skillSpot(player,0,(x)=>x<0?null:.1).x>0)
 assert.equal(skillSpot(player,1,()=>null),undefined)
 assert.equal(skillSpot(player,1,()=>-3),undefined)
})
