import test from 'node:test'
import assert from 'node:assert/strict'
import {walkCamera} from '../../src/render/walk-camera.ts'
import {viewYaw} from '../../src/world/view.ts'
import {wrapHeading} from '../../src/world/stride.ts'

function orbitRig(){
 const handlers={}
 const orbit=walkCamera({addEventListener:(name,fn)=>{handlers[name]=fn},setPointerCapture(){}},()=>true)
 const point=(event,x)=>handlers[event]({pointerId:1,isPrimary:true,button:0,clientX:x,clientY:10})
 return {orbit,point}
}

test('walk behind the avatar in all directions, finish a short turn and keep the stopped view',()=>{
 for(const base of [0,viewYaw]){
  const {orbit}=orbitRig()
  const animate=(yaw,step=true)=>orbit.follow(base,yaw,step,1/60)
  assert.equal(animate(2,false),base)
  for(const yaw of [Math.PI,-Math.PI/2,Math.PI/2,0,Math.PI-.02,-Math.PI+.02]){
   let angle=animate(yaw)
   for(let frame=0;frame<60;frame++){
    const next=animate(yaw,frame<8)
    assert.ok(Math.abs(wrapHeading(next-angle))<.72)
    angle=next
   }
   assert.ok(Math.abs(wrapHeading(angle-yaw-Math.PI))<.002)
   assert.ok(Math.abs(wrapHeading(animate(yaw+1.2,false)-angle))<.001)
  }
 }
})

test('drag has priority and reset restores the original composition',()=>{
 const {orbit,point}=orbitRig(),turn=()=>orbit.follow(0,Math.PI,true,.04)
 for(let i=0;i<30;i++)turn()
 point('pointerdown',30);point('pointermove',130)
 for(let i=0;i<30;i++)assert.ok(Math.abs(turn()-.4)<.0001)
 point('pointerup',130)
 assert.ok(Math.abs(turn()-.4)<.0001)
 for(let i=0;i<50;i++)turn()
 assert.ok(Math.abs(turn())<.001)
 orbit.reset()
 assert.equal(orbit.follow(viewYaw,0,false,.05),viewYaw)
})


test('hold screen bearing while steering, then smoothly follow the last real step',()=>{
 const {orbit}=orbitRig(),base=viewYaw
 assert.equal(orbit.follow(base,0,false,.016),base)
 for(let i=0;i<80;i++){
  assert.ok(Math.abs(wrapHeading(orbit.follow(base,Math.PI/2,true,.016,true)-base))<1e-12)
 }
 let a=orbit.follow(base,Math.PI/2,false,.016,false)
 assert.ok(Math.abs(wrapHeading(a-base))<.72)
 for(let i=0;i<80;i++)a=orbit.follow(base,Math.PI/2,false,.016,false)
 assert.ok(Math.abs(wrapHeading(a-1.5*Math.PI))<.001)
 // A new press interrupts a turn from the actual bearing, never from its goal.
 assert.ok(Math.abs(wrapHeading(orbit.follow(base,Math.PI,true,.016,true)-a))<1e-12)
})

test('rear view while steering, a brief pause holds rear, a longer stop smoothly shows the face',()=>{
 const {orbit}=orbitRig(),yaw=.45
 const frame=(step,steering=false,portrait=true)=>orbit.follow(0,yaw,step,.02,steering,portrait)
 let a=0
 for(let i=0;i<65;i++)a=frame(true)
 assert.ok(Math.abs(wrapHeading(a-yaw-Math.PI))<.01)
 for(let i=0;i<35;i++)a=frame(false)
 assert.ok(Math.abs(wrapHeading(a-yaw-Math.PI))<.01)
 for(let i=0;i<190;i++){
  const next=frame(false)
  assert.ok(Math.abs(wrapHeading(next-a))<.26)
  a=next
 }
 assert.ok(Math.abs(wrapHeading(a-yaw))<.01)
 for(let i=0;i<65;i++)a=frame(true)
 assert.ok(Math.abs(wrapHeading(a-yaw-Math.PI))<.01)
})
test('manual camera orbit and special views suppress idle face framing until normal movement resumes',()=>{
 const {orbit,point}=orbitRig()
 for(let i=0;i<80;i++)orbit.follow(0,Math.PI,true,.02,false,true)
 for(let i=0;i<200;i++)assert.ok(Math.abs(orbit.follow(0,Math.PI,false,.02,false,false))<.01)
 point('pointerdown',30);point('pointermove',130);point('pointerup',130)
 for(let i=0;i<200;i++)assert.ok(Math.abs(orbit.follow(0,Math.PI,false,.02,false,true)-.4)<.01)
 orbit.reset()
 for(let i=0;i<200;i++)assert.ok(Math.abs(orbit.follow(0,Math.PI,false,.02,false,true))<.01)
})

test('idle camera chooses a clear front angle only once per stop and recenters after walking',()=>{
 const {orbit}=orbitRig();let calls=0,a=0
 const frame=step=>orbit.follow(0,0,step,.02,false,true,()=>{calls++;return .5})
 for(let i=0;i<70;i++)a=frame(true)
 for(let i=0;i<250;i++)a=frame(false)
 assert.equal(calls,1);assert.ok(Math.abs(wrapHeading(a-.5))<.01)
 for(let i=0;i<70;i++)a=frame(true)
 assert.ok(Math.abs(wrapHeading(a-Math.PI))<.01)
 for(let i=0;i<250;i++)a=frame(false)
 assert.equal(calls,2)
})
