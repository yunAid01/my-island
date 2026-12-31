import test from 'node:test'
import assert from 'node:assert/strict'
import {residents} from '../../../../src/world/residents/roster/neighbors.ts'
import {atCottageDoor,cottagePlan,cottageSize,moveVisitor,nearby} from '../../../../src/world/residents/home/cottage-plan.ts'

test('a visitor can walk from the mat to each activity in every furnished cottage',()=>{
 const titles=new Set()
 for(const [resident] of residents){
  const plan=cottagePlan(resident.id)
  titles.add(plan.theme)
  assert.ok(plan.clear(0,plan.entry))
  assert.ok(plan.entry>3.8)
  assert.ok(plan.clear(5.65,4.4)&&plan.clear(-5.65,4.4))
  assert.ok(!plan.clear(7,0)&&!plan.clear(0,5.8))
  for(const spot of plan.obstacles.filter(o=>'label' in o)){
   const {host,visitor}=plan.stage(spot.kind)
   assert.ok(Math.hypot(host.x-visitor.x,host.z-visitor.z)>1.7)
   assert.ok(plan.clear(visitor.x,visitor.z))
  }
  for(const piece of plan.items)assert.equal(plan.clear(piece.x,piece.z),false)
  const queue=[{x:0,z:plan.entry}],seen=new Set(),found=new Set()
  for(const p of queue){
   const a=nearby(plan,p)
   if(a)found.add(a.kind)
   for(const [dx,dz] of [[1,0],[0,1],[-1,0],[0,-1]]){
    const q={x:p.x+.25*dx,z:p.z+.25*dz},key=q.x+','+q.z
    if(!seen.has(key)&&plan.clear(q.x,q.z)){seen.add(key);queue.push(q)}
   }
  }
  assert.deepEqual([...found].sort(),['hobby','host','shelf','tea'])
 }
 assert.equal(titles.size,5)
})
test('walking slides along furniture and never crosses the walls or the host',()=>{
 for(const [resident] of residents){
  const plan=cottagePlan(resident.id),p={x:0,z:plan.entry}
  for(const [dx,dz] of [[0,-1],[-1,-1],[1,0],[1,1],[0,1],[-1,0]]){
   for(let i=0;i<60;i++){
    const d=moveVisitor(plan,p,dx,dz,.08)
    assert.ok(d<=.32+1e-6&&plan.clear(p.x,p.z))
   }
  }
 }
})
test('the way out of a cottage is offered on its doormat alone',()=>{
 const front=cottageSize.depth/2
 for(const [{id}] of residents){
  const plan=cottagePlan(id)
  for(const x of [-.8,0,.8])for(const z of [front-.6,front-.3,front])
   assert.ok(plan.clear(x,z)&&atCottageDoor({x,z})&&!nearby(plan,{x,z}),id+' lets you out from anywhere on the mat')
  for(const [x,z] of [[0,plan.entry],[0,0],[1.45,front-.6],[-1.45,front-.6]])assert.ok(!atCottageDoor({x,z}))
 }
})
