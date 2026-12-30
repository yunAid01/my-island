import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {setWestStationLayout} from '../../src/world/city/city.ts'
import {dkrcRun} from '../../src/app/interaction/dkrc-run.ts'
import {clubAt,clubStay} from '../../src/world/residents/club/days.ts'
import {groupRunTiming} from '../../src/world/residents/club/group-run.ts'
import {selectHillHamlet} from '../../src/world/residents/club/hill-hamlet.ts'
const root=()=>{
 const a=new T.Group(),arm=new T.Group(),socket=new T.Group()
 socket.name='held-tool';socket.visible=false;arm.add(socket);a.add(arm);return a
}
test('legacy four-seat runtime action joins explicitly and clears on unsuitable pose or actor switch',()=>{
 selectHillHamlet(4);setWestStationLayout(true)
 try{
  const seconds=groupRunTiming(clubStay*3).run+14,last=clubAt('taeyoung',seconds),a=root(),b=root(),session=dkrcRun()
  a.position.set(last.x-3.8*Math.sin(last.yaw),6.9,last.z-3.8*Math.cos(last.yaw));b.position.copy(a.position)
  const frame={seconds,x:a.position.x,z:a.position.z,home:true,solo:false,legacyOnline:true,busy:false,emptyHand:true}
  let action=session.nearby(a,frame)
  assert.equal(action.label,'DKRC 러닝 합류하기');assert.equal(session.draw(a,1),false)
  action.run();assert.equal(session.draw(a,1),true)
  assert.equal(session.nearby(a,frame).label,'러닝 그만하기')
  assert.deepEqual(a.position.toArray(),[frame.x,6.9,frame.z])
  session.nearby(a,{...frame,emptyHand:false});assert.equal(session.draw(a,2),false)
  session.nearby(a,frame).run();session.nearby(b,frame)
  assert.equal(session.draw(b,2),false);assert.equal(a.getObjectByName('dkrc-player-blue-flag').visible,false)
  session.nearby(b,frame).run();assert.equal(session.draw(b,2),true)
  session.clear();assert.equal(b.getObjectByName('dkrc-player-blue-flag').visible,false)
  for(const mode of [0,5]){selectHillHamlet(mode);assert.equal(session.nearby(a,frame),undefined)}
 }finally{selectHillHamlet(0);setWestStationLayout(false)}
})
