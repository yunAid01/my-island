import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene,Vector3,Quaternion} from 'three'
import {friend} from '../../src/render/people/friends.ts'
import {wrapHeading,footTrack,pace,playerCycle} from '../../src/world/land/stride.ts'

test('a foot in stance holds its world position, including slow analogue steps',()=>{
 for(const run of [0,.25,.6,1]){
  const {length,support}=pace(run)
  const planted=footTrack(0,run)
  for(let i=0;i<=100;i++){
   const u=support*i/100,p=footTrack(u,run)
   assert.ok(Math.abs(p.z+length*u-planted.z)<1e-6)
   assert.ok(p.y<1e-6)
  }
  let lift=0
  for(let i=0;i<160;i++){
   const u=i/160,a=footTrack(u,run),b=footTrack(u+1/160,run)
   assert.ok(Math.abs(a.z-b.z)<.038)
   assert.ok(a.y>=0&&a.y<.24)
   lift=Math.max(a.y,lift)
  }
  assert.ok(lift>.09)
 }
})
test('stopping settles weight and the same distance gives a matching gait at 30 and 120fps',()=>{
 const walk=fps=>{
  const run=playerCycle()
  let pose
  for(let n=1;n<=fps;n++)pose=run(n/fps,5.6/fps,true)
  return {pose,run}
 }
 const a=walk(30),b=walk(120)
 assert.ok(Math.abs(a.pose.phase-b.pose.phase)<.0001)
 assert.ok(a.run(1.04,0,false).weight>0)
 assert.equal(b.run(1.3,0,false).weight,0)
})
test('both actors keep their boots grounded on support and release walk offsets for other actions',()=>{
 for(const park of [false,true]){
  const actor=friend(new Scene(),park),body=actor.root.getObjectByName('portrait-body')
  const shoes=actor.root.getObjectsByProperty('name','stride-boot')
  assert.equal(shoes.length,2)
  const pos=new Vector3()
  let lift=0,contact=0
  for(let n=0;n<90;n++){
   actor.animate(n/60,1,false,.03)
   actor.work('',0)
   for(const shoe of shoes){
    shoe.getWorldPosition(pos)
    assert.ok(pos.y>=-1e-5)
    if(Math.abs(pos.y)<.002)contact++
    lift=Math.max(lift,pos.y)
   }
  }
  assert.ok(contact>55&&lift>.09)
  actor.work('dig',.9)
  for(const shoe of shoes)assert.ok(Math.abs(shoe.getWorldPosition(pos).y)<1e-5)
  actor.ridePose(3,new Quaternion())
  assert.equal(body.position.length(),0)
  actor.animate(4,0,false)
  assert.ok(shoes.every(o=>Math.abs(o.getWorldPosition(pos).y)<1e-5))
 }
})

test('a full turn does not dirty the saved heading when the avatar stands still',()=>{
 for(const angle of [Math.PI+.03,-Math.PI-.16,12*Math.PI+.57]){
  const stored=Math.round(wrapHeading(angle)*1000)/1000
  assert.ok(Math.abs(stored)<=Math.PI)
  assert.ok(Math.abs(wrapHeading(angle-stored))<.001)
 }
})
