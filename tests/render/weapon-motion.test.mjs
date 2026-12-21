import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene,Vector3} from 'three'
import {friend} from '../../src/render/friends.ts'
import {weaponMotion} from '../../src/render/weapon-motion.ts'

function rig(park){
 const actor=friend(new Scene(),park),root=actor.root
 const grip=root.getObjectByName('held-tool'),body=root.getObjectByName('portrait-body')
 const head=root.getObjectByName('portrait-head')
 const arms=body.children.filter(o=>Math.abs(o.position.x)===.377)
 const legs=body.children.filter(o=>Math.abs(o.position.x)===.18&&o.position.y===.4)
 const boots=root.getObjectsByProperty('name','stride-boot')
 assert.ok(arms.length===2&&legs.length===2&&boots.length===2)
 function pose(tool,t){
  actor.animate(2,0,false,0,tool)
  weaponMotion(body,head,arms,legs,grip,tool,t)
  root.updateMatrixWorld(true)
  return grip.localToWorld(new Vector3(0,0,tool==='sword'?1.32:1.9))
 }
 return {pose,root,grip,arms,boots,head}
}

test('the blade cuts across the centreline and the drawn spear extends straight into the same contact beat',()=>{
 for(const park of [false,true]){
  const {pose}=rig(park)
  const start=pose('sword',.125),slash=pose('sword',.255),end=pose('sword',.36)
  assert.ok(start.x< -1.4&&start.y>1.14)
  assert.ok(end.x>.8&&end.y<start.y-.45)
  assert.ok(Math.abs(slash.x)<.16&&slash.z>1.66&&slash.y>.4&&slash.y<1.05)
  const wind=pose('spear',.135),thrust=pose('spear',.255)
  assert.ok(thrust.z>2.26&&thrust.z-wind.z>.55&&Math.abs(thrust.x)<.14)
  assert.ok(Math.abs(thrust.x-wind.x)<.64&&Math.abs(thrust.y-wind.y)<.31)
 }
})

test('both grips leave and return to the normal carry pose, with planted soles and no blade through the face',()=>{
 for(const park of [false,true])for(const tool of ['sword','spear']){
  const {pose,root,grip,arms,boots,head}=rig(park)
  root.rotation.y=.77
  root.position.set(.9,.5,-2)
  const rest=pose(tool,0)
  for(let i=0;i<=39;i++){
   const tip=pose(tool,i*.02)
   const palm=grip.getWorldPosition(new Vector3())
   assert.ok(palm.distanceTo(arms[0].localToWorld(new Vector3(0,-.291,0)))<1e-6)
   const face=head.getWorldPosition(new Vector3())
   for(let j=0;j<=12;j++)assert.ok(palm.clone().lerp(tip,j/12).distanceTo(face)>.748,tool+' '+i+' '+j)
   boots.forEach((b,k)=>{
    const anchor=root.localToWorld(new Vector3(k?.18:-.18,0,0))
    assert.ok(b.getWorldPosition(new Vector3()).distanceTo(anchor)<1e-6)
   })
  }
  assert.ok(rest.distanceTo(pose(tool,.78))<1e-6)
  assert.ok(rest.distanceTo(pose(tool,.01))<.07)
  assert.ok(rest.distanceTo(pose(tool,.77))<.02)
 }
})
