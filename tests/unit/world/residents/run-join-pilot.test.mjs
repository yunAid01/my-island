import test from 'node:test'
import assert from 'node:assert/strict'
import {clubAt,clubStay} from '../../../../src/world/residents/club/days.ts'
import {groupRunTiming} from '../../../../src/world/residents/club/group-run.ts'
import {groupRunGround} from '../../../../src/world/residents/club/group-run-route.ts'
import {selectHillHamlet} from '../../../../src/world/residents/club/hill-hamlet.ts'
import {runJoinPilot} from '../../../../src/world/residents/club/run-join-pilot.ts'
test('local explicit join and cancel leave position, inventory and other sessions unchanged',()=>{
 selectHillHamlet(4)
 try{
  const timing=groupRunTiming(clubStay*3),seconds=timing.run+14,last=clubAt('taeyoung',seconds)
  const point={x:last.x-3.8*Math.sin(last.yaw),z:last.z-3.8*Math.cos(last.yaw)}
  assert.ok(groupRunGround(point.x,point.z))
  const frame=Object.freeze({seconds,...point,home:true,solo:true,busy:false,emptyHand:true}),session=runJoinPilot(),other=runJoinPilot()
  assert.equal(session.label(frame),'DKRC 러닝 합류하기');assert.equal(session.update(frame),false)
  assert.equal(session.join(frame),true);assert.equal(other.update(frame),false)
  assert.equal(session.label(frame),'러닝 그만하기');assert.deepEqual([frame.x,frame.z],[point.x,point.z])
  session.leave();assert.equal(session.update(frame),false)
  for(const changed of [{solo:false},{home:false},{busy:true},{emptyHand:false},{movingAway:true},{seconds:timing.rest},{x:9999},{x:last.x,z:last.z}]){
   assert.equal(session.join(frame),true);assert.equal(session.update({...frame,...changed}),false);assert.equal(session.join({...frame,...changed}),false)
  }
  for(const mode of [0,5]){selectHillHamlet(mode);assert.equal(session.join(frame),false)}
 }finally{selectHillHamlet(0)}
})

test('join button is reliably available near front, middle or back of moving team, then cancels if far or busy',()=>{
 selectHillHamlet(4)
 try{
  const seconds=groupRunTiming(clubStay*3).run+14
  const base={seconds,home:true,solo:true,busy:false,emptyHand:true},team=['beomjin','seoyeon','taeyoung']
  for(const id of team){
   const at=clubAt(id,seconds),session=runJoinPilot()
   const around=[[-2,0],[2,0],[0,2],[0,-2]].map(([x,z])=>({...base,x:at.x+x,z:at.z+z}))
   const options=around.filter(f=>session.label(f))
   assert.ok(options.length>=2,JSON.stringify({id,around}))
   for(const option of options){assert.ok(session.join(option));assert.ok(session.label(option));session.leave()}
  }
  assert.equal(runJoinPilot().label({...base,x:999,z:999}),undefined)
  const at=clubAt('beomjin',seconds)
  assert.equal(runJoinPilot().label({...base,x:at.x+2,z:at.z,busy:true}),undefined)
 }finally{selectHillHamlet(0)}
})
test('actual rendered crew gate prevents phantom join while resident models load or are hidden',()=>{
 selectHillHamlet(4)
 try{
  const seconds=groupRunTiming(clubStay*3).run+14,a=clubAt('taeyoung',seconds)
  const frame={seconds,x:a.x-3.8*Math.sin(a.yaw),z:a.z-3.8*Math.cos(a.yaw),home:true,solo:true,busy:false,emptyHand:true}
  const session=runJoinPilot(),shown={...frame,visibleRunners:['beomjin','seoyeon','taeyoung']}
  assert.equal(session.label({...frame,visibleRunners:[]}),undefined)
  assert.equal(session.label({...frame,visibleRunners:['beomjin','taeyoung']}),undefined)
  assert.ok(session.join(shown));assert.equal(session.update({...shown,visibleRunners:[]}),false)
 }finally{selectHillHamlet(0)}
})