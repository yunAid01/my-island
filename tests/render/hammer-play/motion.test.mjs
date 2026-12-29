import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {hammerRig} from '../../../src/render/hammer-play/rig.ts'
import {crushCurve,flatness,standing} from '../../../src/render/hammer-play/crush.ts'
import {strikeSize,whirlSize} from '../../../src/render/hammer-play/whirl.ts'

function stage(){
 const root=new T.Group(),props=new T.Group(),body=new T.Group()
 const arms=[new T.Group(),new T.Group()],legs=[new T.Group(),new T.Group()]
 root.add(props,body);body.add(...arms,...legs)
 const rig=hammerRig(props,body,arms,legs),head=props.getObjectByName('toy-hammer-head')
 // Lowest point of the head's real corners in the character's space.
 const lowest=()=>{root.updateMatrixWorld(true);return new T.Box3().setFromObject(head,true).min.y}
 return {root,body,arms,rig,lowest,head}
}
test('the hammer grows in three settled stages and the strike keeps that size',()=>{
 const sizes=[.6,1.2,1.7,3].map(whirlSize)
 for(let i=1;i<4;i++)assert.ok(sizes[i]>sizes[i-1]+.25,String(sizes))
 assert.ok(Math.abs(sizes[3]-strikeSize(1))<.01);assert.equal(strikeSize(.1),1)
})
test('the whirling head clears a friend standing close, and both mittens stay on the grip',()=>{
 const {rig,lowest,arms,root,body}=stage()
 for(let held=.2;held<3;held+=.05){
  rig(true,0,1+held,0,0)
  assert.ok(lowest()>standing-.02,`${held.toFixed(2)}: ${lowest()}`)
  const grip=root.getObjectByName('toy-hammer-mallet').getWorldPosition(new T.Vector3())
  for(const arm of arms)assert.ok(arm.localToWorld(new T.Vector3(0,-.291,0)).distanceTo(grip)<.2)
  assert.ok(body.position.y>=0)
 }
})
test('the slam rests on the flattened friend instead of sinking into the ground',()=>{
 for(const power of [.2,.5,1])for(const reach of [.5,1.2,2.1]){
  const {rig,lowest}=stage()
  for(const age of [.4,.5,.6]){
   rig(true,0,age,0,0,undefined,{power,reach})
   assert.ok(lowest()>.02&&lowest()<standing*(1-flatness(power))+.3,`${power}/${reach}/${age}: ${lowest()}`)
  }
 }
})
test('the friend is pressed to the ground, stays flat, springs up and ends exactly neutral',()=>{
 const {rig,body}=stage(),at=age=>{body.scale.set(1,1,1);rig(false,0,0,0,1,0,{crush:{power:1,age}});return body.scale.y}
 for(const age of [.06,.3,.8]){assert.ok(at(age)<.25);assert.equal(body.position.y,0)}
 let tallest=0
 for(let age=.87;age<1.5;age+=.02){tallest=Math.max(tallest,at(age));assert.ok(body.scale.y>0)}
 assert.ok(tallest>1.05)
 assert.ok(Math.abs(crushCurve(1.5))<1e-9)
})
