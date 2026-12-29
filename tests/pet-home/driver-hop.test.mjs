import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {busDriver,driverHop} from '../../src/render/island-bus/driver.ts'
import {driverSeat} from '../../src/world/island-bus/seats.ts'
test('운전석에 오르는 내내 기사님 모자가 지붕 아래에 있다',()=>{
 const roof=2.46,side=.94,post=2.35,seat=.6,him=busDriver();him.tick(1,.016,0,1);him.root.updateMatrixWorld(true)
 const size=new T.Box3().setFromObject(him.root,true)
 for(let u=0;u<=1;u+=.02){
  const x=post+(driverSeat.x-post)*u
  if(x-size.max.x<side)assert.ok(seat*u+driverHop*Math.sin(Math.PI*u)+size.max.y<roof,`u ${u}`)
 }
})
