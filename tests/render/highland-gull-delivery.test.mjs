import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {postGull} from '../../src/render/highland/gull.ts'
import {seaSeats,tower} from '../../src/world/homestead/lighthouse.ts'
const y=16.9
function setup(){
 const root=new T.Group(),gull=postGull(root),s=seaSeats[0]
 gull.call(s.x,y,s.z,s.yaw)
 return {root,gull,at:root.getObjectByName('post-gull'),s}
}
test('letter corner is fixed to beak/head through flapping, landing and a waiting head nod',()=>{
 const {root,gull,at}=setup(),grip=root.getObjectByName('gull-beak-corner'),note=root.getObjectByName('gull-envelope')
 assert.ok(grip&&note)
 assert.equal(note.parent,grip);assert.equal(note.position.length(),0)
 assert.ok(grip.position.distanceTo(new T.Vector3(.04,-.105,.51))<1e-6)
 assert.equal(grip.parent.parent.parent.name,'animal-gull')
 const wing=root.getObjectByName('gull-flight-wing-right'),tip=root.getObjectByName('gull-flight-tip-right')
 assert.ok(wing&&tip);assert.equal(tip.parent,wing)
 let t=0,low=Infinity,high=-Infinity
 for(let i=0;i<320;i++){
  t+=.016;gull.tick(t,.016);root.updateMatrixWorld(true)
  const p=grip.getWorldPosition(new T.Vector3()),q=note.getWorldPosition(new T.Vector3())
  assert.ok(p.distanceTo(q)<1e-6,'envelope corner detaches')
  if(wing.visible){low=Math.min(low,wing.rotation.z);high=Math.max(high,wing.rotation.z)}
 }
 assert.ok(high-low>.6,'wing has a noticeable flap')
 assert.ok(gull.waiting())
 assert.ok(Math.abs(Math.hypot(at.position.x-tower.x,at.position.z-tower.z)-3.8)<.001)
 assert.ok(Math.abs(at.position.y-(y+1.09))<.001)
 gull.give();assert.equal(note.visible,false)
})
test('leaving before arrival starts from the actual airborne pose and flies outward smoothly',()=>{
 const {gull,at}=setup()
 gull.tick(.8,.8);const p=at.position.clone()
 gull.leave();gull.tick(.801,.001)
 assert.ok(at.position.distanceTo(p)<.2,'cancelling approach teleported the bird')
 const before=at.position.clone()
 gull.tick(.817,.016);assert.ok(at.position.distanceTo(before)<1)
 for(let i=0;i<350;i++)gull.tick(1+i*.016,.016)
 assert.equal(at.visible,false)
})
