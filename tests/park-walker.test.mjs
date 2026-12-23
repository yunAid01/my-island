import test from 'node:test'
import assert from 'node:assert/strict'
import {parkWalker} from '../src/world/park-walker.ts'

test('remote walkers stride smoothly between sparse packets, take the short turn and stop at the last position',()=>{
 const sample=parkWalker()
 const a={x:0,z:3,yaw:3.1},b={x:1.2,z:3,yaw:-3.1}
 assert.equal(sample(a,0).step,0)
 sample(a,.1)
 let last=0
 for(let i=0;i<=7;i++){
  const p=sample(b,.12+i*.016)
  assert.ok(p.x>last&&p.x<=1.2)
  assert.ok(Math.abs(p.x-last-p.step)<.0001&&p.step<=.21)
  assert.ok(Math.abs(Math.cos(p.yaw)+1)<.005)
  last=p.x
 }
 const rest=sample(b,.38)
 assert.equal(rest.x,1.2)
 assert.equal(rest.step,0)
 assert.ok(Math.abs(rest.age-.26)<.001)
 const jump=sample({...b,x:17},.42)
 assert.deepEqual([jump.x,jump.step],[17,0])
 const back=sample({...b,x:16},.45,true)
 assert.deepEqual([back.x,back.step],[16,0])
})
