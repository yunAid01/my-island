import test from 'node:test'
import assert from 'node:assert/strict'
import {villagerMotion} from '../src/world/residents/life/villager-motion.ts'

test('a sole stays planted through its support phase even on a turning path',()=>{
 const animate=villagerMotion(.116,.31,0)
 const last=[]
 let planted=0,raised=0,positive=false,negative=false
 for(let i=0;i<240;i++){
  const t=i/60,yaw=t*.32,x=2.5*(1-Math.cos(yaw)),z=2.5*Math.sin(yaw)
  const pose=animate(t,x,z,yaw,.7,false)
  positive||=pose.shift>.02
  negative||=pose.shift<-.02
  assert.equal(Math.min(...pose.feet.map(f=>f.lift)),0)
  for(const [j,f] of pose.feet.entries()){
   const wx=x+f.x*Math.cos(yaw)+f.z*Math.sin(yaw)
   const wz=z-f.x*Math.sin(yaw)+f.z*Math.cos(yaw)
   if(f.lift>.045)raised++
   const prev=last[j]
   if(prev&&f.planted&&prev.planted){
    assert.ok(Math.hypot(wx-prev.x,wz-prev.z)<.0001)
    planted++
   }
   last[j]={x:wx,z:wz,planted:f.planted}
  }
 }
 assert.ok(planted>180&&raised>50&&positive&&negative)
})

test('greeting is a finite gesture and talking is independent from walking',()=>{
 const animate=villagerMotion(.12,.31,2)
 let wave=0,speech=0,blinks=0
 for(let i=0;i<420;i++){
  const pose=animate(i/60,0,0,0,0,true,i>180&&i<240)
  assert.ok(pose.feet.every(f=>f.lift===0))
  if(i<90)wave=Math.max(wave,pose.wave)
  if(i>180&&i<240)speech=Math.max(speech,pose.voice)
  if(i>270)assert.equal(pose.wave,0)
  if(pose.blink>.8)blinks++
 }
 assert.ok(wave>.8&&speech>.5&&blinks>0)
 for(const t of [1797850000,1797850000.01,1,1800]){
  const pose=animate(t,200,180,3.14,1,false)
  assert.ok(pose.feet.every(f=>Number.isFinite(f.z)&&Math.abs(f.z)<.25))
 }
})
