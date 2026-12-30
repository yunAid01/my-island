import test from 'node:test'
import assert from 'node:assert/strict'
import {Group,Matrix4,Vector3} from 'three'
import {restingRod,rodBlank,rodGuides,rodRings} from '../../src/render/fishing/gear/rod-blank.ts'

const right=new Vector3(1,0,0),sides=9
const centre=(p,i)=>{const c=new Vector3();for(let k=0;k<sides;k++)c.add(new Vector3().fromBufferAttribute(p,i*sides+k));return c.divideScalar(sides)}
test('the bamboo tapers in one unbroken skin and passes through every solved joint',()=>{
 const points=Array.from({length:9},(_,i)=>new Vector3(0,.6*Math.sin(i/8*1.4),1.7*i/8))
 const {mesh,bend}=rodBlank(new Group(),0xffbf48);bend(points,right)
 const p=mesh.geometry.getAttribute('position')
 assert.ok(p.array.every(Number.isFinite))
 assert.ok(centre(p,0).distanceTo(points[0])<1e-5&&centre(p,rodRings.length-1).distanceTo(points[8])<1e-5)
 for(let i=1;i<rodRings.length;i++){
  assert.ok(rodRings[i].u>=rodRings[i-1].u)
  assert.ok(centre(p,i).distanceTo(centre(p,i-1))<.14,'no gap at ring '+i)
 }
 assert.ok(rodRings[0].r>3*rodRings.at(-1).r)
})
test('line guides hang under the rod and follow it when it bends',()=>{
 const rod=rodBlank(new Group(),0xffbf48),m=new Matrix4(),at=i=>{rod.eyes.getMatrixAt(i,m);return new Vector3().setFromMatrixPosition(m)}
 const rest=restingRod(1.76)
 rod.bend(rest,right)
 const before=rodGuides.map((_,i)=>at(i))
 before.forEach((p,i)=>{assert.ok(p.y<-.02);assert.ok(Math.abs(p.z-1.76*rodGuides[i])<.05);if(i)assert.ok(p.z>before[i-1].z)})
 assert.ok(rest[8].y<rest[4].y&&rest[8].y>-.2,'a slight droop towards the tip')
 rod.bend(rest.map((p,i)=>new Vector3(0,p.y-.5*(i/8)**2,p.z)),right)
 assert.ok(at(4).y<before[4].y-.3)
})
