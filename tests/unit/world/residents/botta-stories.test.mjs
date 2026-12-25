import test from 'node:test'
import assert from 'node:assert/strict'
import {bottaHomes,conversationBeat,marketWalk} from '../../../../src/world/residents/botta/botta-village.ts'

test('food alley stories preserve the four faces and answer in pairs',()=>{
 const pairs={spoon:'peace',peace:'spoon',toast:'chicken',chicken:'toast'}
 assert.deepEqual(bottaHomes.map(h=>h.name),['조현덕','김호빈','김원식','조다현'])
 for(const host of bottaHomes){
  const before=conversationBeat(host.id,0,.5)
  const reply=conversationBeat(host.id,0,2.7)
  assert.equal(before.id,host.id)
  assert.equal(reply.id,pairs[host.id])
  assert.ok(before.line!==reply.line)
  assert.ok(host.choices.every(([label,answer,echo])=>label&&answer.length>8&&echo.length>8))
 }
 assert.match(bottaHomes[0].welcome,/다이어트/)
 assert.match(bottaHomes[2].welcome,/캡사이신/)
 assert.match(bottaHomes[3].welcome,/실험/)
})

test('neighbors take turns around each counter and can pause to meet on the open street',()=>{
 const seen=new Set()
 for(let i=0;i<720;i++){
  const poses=bottaHomes.map((h,k)=>marketWalk(k,i/16))
  for(const [k,p] of poses.entries()){
   const h=bottaHomes[k]
   if(p.z>h.counter+2.6)seen.add(h.id)
   assert.ok(!poses.some((q,j)=>j!==k&&Math.hypot(p.x-q.x,p.z-q.z)<1.5))
   assert.ok(bottaHomes.every(s=>Math.abs(p.x-s.x)>1.6||p.z<s.counter+.2||p.z>s.counter+1.7))
  }
 }
 assert.equal(seen.size,4)
})
