import test from 'node:test'
import assert from 'node:assert/strict'
import {housePlan} from '../src/world/homes/house-plan.ts'
import {roomTarget} from '../src/world/homes/room-activities.ts'

test('Space only exits at the mat and all furnished corners can be reached from the entry',()=>{
 for(let i=0;i<=3;i++){
  const plan=housePlan(i)
  assert.equal(roomTarget(plan,0,plan.entry),undefined)
  assert.equal(roomTarget(plan,0,plan.depth/2-.3),'door')
  assert.equal(roomTarget(plan,1.2,plan.depth/2-.6),undefined)
  assert.equal(roomTarget(plan,0,0),undefined)
  const seen=new Set(),actions=new Set(),queue=[[0,Math.round(plan.entry*4)]]
  for(const [u,v] of queue){
   const key=u+','+v
   if(seen.has(key)||!plan.clear(u/4,v/4))continue
   seen.add(key)
   const a=roomTarget(plan,u/4,v/4)
   if(a)actions.add(a)
   queue.push([u+1,v],[u-1,v],[u,v+1],[u,v-1])
  }
  assert.deepEqual(actions,new Set(['door','bed','dresser','books','tea','fire'].slice(0,3+i)))
 }
})
