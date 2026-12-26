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
