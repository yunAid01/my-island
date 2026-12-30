import {test} from 'node:test'
import assert from 'node:assert/strict'
import {puppyAt,puppyLooks} from '../src/world/talk/boksul-play.ts'

test('the class races without crossing fences or each other and runs up to greet visitors',()=>{
 let hops=0
 for(let step=0;step<1600;step++){
  const t=step/25
  const group=puppyLooks.map((_,i)=>puppyAt(i,t,t-12))
  for(const [i,p] of group.entries()){
   assert.ok(Math.abs(p.x)<4.36&&Math.abs(p.z)<2.96)
   assert.ok(p.y>=0&&p.y<.65)
   for(const q of group.slice(i+1))assert.ok(Math.hypot(p.x-q.x,p.z-q.z)>.77)
   if(t>15&&t<21)assert.ok(p.z>1.35)
   if(p.y>.1)hops++
  }
 }
 assert.ok(hops>50)
})
