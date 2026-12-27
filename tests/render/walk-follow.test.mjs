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
