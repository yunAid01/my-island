import test from 'node:test'
import assert from 'node:assert/strict'
import {movementInput} from '../src/app/movement-input.ts'

function fixture(){
 const captures=[],pad={getBoundingClientRect:()=>({left:10,top:20,width:100,height:100}),setPointerCapture:id=>captures.push(id)},
  knob={style:{transform:'none'}},host={}
 const controls=movementInput(pad,knob,host)
 const pointer=(id,x,z)=>({pointerId:id,clientX:60+x,clientY:70+z})
 return {captures,pad,knob,host,controls,pointer}
}
test('joystick captures its active pointer and ignores other pointer motion',()=>{
 const {captures,pad,knob,controls,pointer}=fixture()
 pad.onpointermove(pointer(9,35,0))
 assert.deepEqual(controls.axes(),{x:0,z:0})
 pad.onpointerdown(pointer(7,35,0))
 assert.deepEqual(captures,[7])
 assert.deepEqual(controls.axes(),{x:1,z:0})
 assert.equal(knob.style.transform,'translate(31px,0px)')
 pad.onpointermove(pointer(9,-35,-35))
 assert.deepEqual(controls.axes(),{x:1,z:0})
 pad.onpointermove(pointer(7,0,-17.5))
 assert.deepEqual(controls.axes(),{x:0,z:-.5})
 assert.equal(knob.style.transform,'translate(0px,-15.5px)')
 pad.onpointerdown(pointer(9,0,35))
 assert.deepEqual(captures,[7,9])
 pad.onpointermove(pointer(7,0,-35))
 assert.deepEqual(controls.axes(),{x:0,z:1})
})
test('joystick uses radius 35, normalizes diagonal input and places the knob within radius 31',()=>{
 const {pad,knob,controls,pointer}=fixture()
 pad.onpointerdown(pointer(1,70,70))
 const {x,z}=controls.axes()
 assert.ok(Math.abs(x-Math.SQRT1_2)<1e-12)
 assert.ok(Math.abs(z-Math.SQRT1_2)<1e-12)
 assert.equal(knob.style.transform,`translate(${x*31}px,${z*31}px)`)
 assert.ok(Math.abs(Math.hypot(x,z)-1)<1e-12)
})
test('keyboard aliases combine with fresh pointer axes; release, lost capture, blur and reset clear held input',()=>{
 const {pad,host,knob,controls,pointer}=fixture()
 controls.press('KeyW');controls.press('KeyW');controls.press('ArrowUp')
 assert.deepEqual(controls.axes(),{x:0,z:-1})
 assert.equal(controls.release('KeyW'),true)
 assert.deepEqual(controls.axes(),{x:0,z:-1})
 pad.onpointerdown(pointer(1,17.5,0));controls.press('ArrowRight')
 assert.deepEqual(controls.axes(),{x:1.5,z:-1})
 pad.onpointermove(pointer(1,-17.5,0))
 assert.deepEqual(controls.axes(),{x:.5,z:-1})
 for(const reset of [pad.onlostpointercapture,host.onblur,controls.reset]){
  reset()
  assert.deepEqual(controls.axes(),{x:0,z:0})
  assert.equal(knob.style.transform,'none')
  assert.equal(controls.release('ArrowUp'),false)
  pad.onpointermove(pointer(1,35,0))
  assert.deepEqual(controls.axes(),{x:0,z:0})
  pad.onpointerdown(pointer(1,0,35));controls.press('KeyD')
 }
 controls.reset()
})
test('only up translates in arrow mode; down is a single turn even if held or briefly tapped',()=>{
 const {controls,pad,pointer}=fixture()
 controls.press('ArrowDown');let yaw=0
 for(let i=0;i<25;i++){const out=controls.heading(yaw,.05,true);assert.ok(out);assert.equal(out.x,0);assert.equal(out.z,0);yaw=out.yaw}
 assert.ok(Math.abs(yaw+Math.PI)<1e-8)
 controls.release('ArrowDown');assert.equal(controls.heading(yaw,.05,true),undefined)
 controls.press('ArrowDown');controls.release('ArrowDown')
 assert.ok(controls.heading(yaw,.05,true).yaw<yaw)
 controls.reset()
 controls.press('ArrowLeft');assert.equal(controls.heading(0,.05,true).z,0)
 controls.press('ArrowUp');assert.ok(controls.heading(0,.05,true).z>0)
 controls.press('KeyW');assert.equal(controls.heading(0,.05,true),undefined)
 controls.reset()
 pad.onpointerdown(pointer(1,35,0));assert.equal(controls.heading(0,.05,true),undefined)
})
