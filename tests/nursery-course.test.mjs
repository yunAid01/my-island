import test from 'node:test'
import assert from 'node:assert/strict'
import {ballAt,courseAt,sledAt,snowHeight,gymHeight} from '../src/world/homes/nursery-course.ts'
import {nursery,nurseryBlocked,yardCenter} from '../src/world/homes/boksul-yard.ts'

test('yard has fenced wings for the sled and climbing frame',()=>{
 assert.ok(nursery.side>=8.5)
 for(const s of [-1,1])for(const z of [-3,0,3])assert.ok(nurseryBlocked(yardCenter.x+7.2*s,yardCenter.z+z))
})
test('six classmates have continuous routes and keep contact with their toys',()=>{
 for(let t=0;t<24;t+=.01){
  const runner=sledAt(t),climber=courseAt(2,t,99),sledder=courseAt(0,t,99)
  assert.equal(runner.y,snowHeight(runner.z))
  assert.equal(climber.y,gymHeight(climber.z))
  assert.ok(Math.abs(sledder.y-runner.y)<.19&&sledder.y>runner.y)
  for(let i=0;i<6;i++){
   const a=courseAt(i,t,99),b=courseAt(i,t+.01,99)
   assert.ok(Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z)<.08)
   assert.ok(Number.isFinite(a.pitch+a.yaw)&&a.y>=0)
  }
 }
})
test('teacher plays catch with both puppies and greets visitors at the gate',()=>{
 const passes=Array.from({length:52},(_,i)=>ballAt(.1*i,99))
 assert.ok(passes.some(p=>p.x>1)&&passes.some(p=>p.x< -1)&&passes.some(p=>p.y>1.4))
 for(const i of [3,4,5])assert.equal(courseAt(i,8,5).gather,1)
})
