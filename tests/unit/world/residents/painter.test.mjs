import {test} from 'node:test'
import assert from 'node:assert/strict'
import {easels,easelAt,painterAt,sitting} from '../../../../src/world/residents/painter/day.ts'
import {painterLines,painterTalk} from '../../../../src/world/residents/painter/talk.ts'
import {excursionPass} from '../../../../src/world/residents/life/resident-ground.ts'

test('every painting place is dry, open ground with room for the easel and a visitor',()=>{
 for(const [i,e] of easels.entries()){
  assert.ok(excursionPass(e.x,e.z),e.view)
  const stand=easelAt(i);assert.ok(excursionPass(stand.x,stand.z),e.view+' easel')
  assert.ok([-1.5,1.5].some(a=>excursionPass(e.x+Math.sin(e.yaw+a)*1.8,e.z+Math.cos(e.yaw+a)*1.8)),e.view+' visitor')
 }
})
test('the painter walks between places without a jump and is the same for both players',()=>{
 let before=painterAt(0),painted=new Set()
 for(let t=.25;t<=sitting*easels.length+1;t+=.25){
  const now=painterAt(t)
  assert.ok(Math.hypot(now.x-before.x,now.z-before.z)<.55,'jump at '+t)
  assert.ok(excursionPass(now.x,now.z),'blocked at '+t)
  if(now.kind==='paint')painted.add(now.stop)
  before=now
 }
 assert.equal(painted.size,easels.length)
 assert.deepEqual(painterAt(431.2),painterAt(431.2))
})
test('the painter does not repeat a recent talk and always answers in short pages',()=>{
 const told=[],heard=[]
 for(let i=0;i<8;i++)heard.push(painterLines('sea',13,told,()=>(i*.37)%1).join('|'))
 assert.equal(new Set(heard).size,8)
 for(const line of Object.values(painterTalk).flat())for(const page of line.split('|'))assert.ok(page.length>2&&page.length<46,page)
})
