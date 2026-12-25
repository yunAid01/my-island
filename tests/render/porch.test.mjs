import test from 'node:test'
import assert from 'node:assert/strict'
import {Group,Vector3} from 'three'
import {neighborModel} from '../../src/render/residents/visual/neighbor-model.ts'
import {neighborProps} from '../../src/render/residents/visual/neighbor-props.ts'
import {residents} from '../../src/world/residents/roster/neighbors.ts'

function guest(index,look=0){
 const spec=residents[index][look]
 const rig=neighborModel(new Group(),spec)
 neighborProps(rig,spec.prop)
 function pose(line,seconds){
  rig.animate(25,0,true,true,{line,seconds})
  rig.root.updateMatrixWorld(true)
 }
 return {rig,pose,part:name=>rig.root.getObjectByName(name)}
}
const location=part=>part.getWorldPosition(new Vector3())

test('Gyeongmin offers level cake and the flame goes out only at the birthday cue',()=>{
 const {pose,rig,part}=guest(0)
 pose(0,0)
 const hand=location(rig.leftHand)
 pose(0,.95)
 assert.ok(location(rig.leftHand).y>hand.y+.045)
 const up=new Vector3(0,1,0).transformDirection(rig.leftHand.matrixWorld)
 assert.ok(up.y>.998)
 assert.ok(part('candle-flame').scale.y>.8)
 pose(1,1.65)
 assert.ok(part('candle-flame').scale.y<.005)
 pose(0,0)
 assert.ok(part('candle-flame').scale.y>.8)
})

test('Subin keeps the sleeping puppy on the head while it dreams of running',()=>{
 const {pose,part}=guest(1)
 const paw=part('dream-paws')
 pose(0,.9)
 assert.equal(paw.rotation.x,0)
 const angles=[]
 for(let j=0;j<30;j++){
  pose(1,.6+j/30)
  angles.push(paw.rotation.x)
  assert.ok(location(paw).y>1.9)
 }
 assert.ok(Math.max(...angles)-Math.min(...angles)>.65)
 pose(1,3)
 assert.equal(Math.abs(paw.rotation.x),0)
})

test('Seoyeong curtsies with both heels planted and Hyoseon perks one ear before the other',()=>{
 const royal=guest(2),ears=guest(3)
 royal.pose(0,0)
 const start=location(royal.rig.head)
 royal.pose(0,.95)
 assert.ok(location(royal.rig.head).y<start.y-.05)
 for(const name of ['sole-l','sole-r'])assert.equal(location(royal.part(name)).y,0)
 const first=ears.part('ear-l'),last=ears.part('ear-r')
 ears.pose(0,0)
 const a=first.rotation.z,b=last.rotation.z
 ears.pose(0,.61)
 assert.ok(first.rotation.z-a>.24)
 assert.ok(Math.abs(last.rotation.z-b)<.025)
 ears.pose(0,.95)
 assert.ok(last.rotation.z-b<-.12)
 ears.pose(0,3)
 assert.equal(first.rotation.z,a)
 assert.equal(last.rotation.z,b)
})

test('advancing the line changes the performance and closing a visit clears all poses',()=>{
 for(const [index,variants] of residents.entries())for(const [i,spec] of variants.entries()){
  const {pose,rig}=guest(index,i)
  function snapshot(){
   const values=[]
   rig.root.traverse(o=>values.push(...o.matrixWorld.elements))
   assert.ok(values.every(Number.isFinite))
   return values
  }
  const neutral=()=>{rig.animate(25,0,true,true);rig.root.updateMatrixWorld(true);return snapshot()}
  const start=neutral()
  pose(0,.93)
  const first=snapshot()
  assert.notDeepEqual(first,start,spec.prop)
  if(spec.lines.length>1){
   pose(1,.93)
   assert.notDeepEqual(snapshot(),first,spec.prop)
  }
  assert.deepEqual(neutral(),start,spec.prop)
 }
})
