import test from 'node:test'
import assert from 'node:assert/strict'
import {parkClear,parkGoal} from '../src/world/park/theme-park.ts'
import {route} from '../src/world/land/footpath.ts'
import {parkAttendants,nearParkAttendant,nearParkHost,parkGreeting,parkReply,pickParkGreeting,pickParkReply,parkQuestions,parkHostRoutes} from '../src/world/park/park-social.ts'

test('park attendants stand off the passenger routes on clear ground',()=>{
 for(const a of parkAttendants){
  assert.ok(parkClear(a.x,a.z))
  assert.ok(route({x:0,z:13},parkGoal(a.site),parkClear).length)
  assert.equal(nearParkAttendant(a)?.site,a.site)
 }
 assert.equal(nearParkAttendant({x:0,z:13}),undefined)
})
test('park characters select nearest host only in speaking range',()=>{
 const hosts=[{x:0,z:0},{x:3,z:0}]
 assert.equal(nearParkHost({x:2.5,z:0},hosts),1)
 assert.equal(nearParkHost({x:10,z:0},hosts),-1)
})
test('each host greeting rotates without immediate repetition; choices affect replies',()=>{
 for(let i=0;i<4;i++){
  assert.equal(new Set([0,1,2,3].map(n=>parkGreeting(i,n))).size,4)
  assert.notEqual(parkReply(i,0,0),parkReply(i,1,0))
 }
})

test('the park hosts have eight or more greetings and three replies per choice without immediate repetition',()=>{
 const moods=new Set(['greet','joke','laugh','surprised'])
 for(let i=0;i<4;i++){
  let last
  const greetings=new Set()
  for(let k=0;k<80;k++){
   const line=pickParkGreeting(i,k/79,last)
   greetings.add(line.text);assert.ok(moods.has(line.mood))
   assert.notEqual(line.index,last);last=line.index
  }
  assert.ok(greetings.size>=8)
  for(let choice=0;choice<parkQuestions.length;choice++){
   const replies=new Set()
   let previous
   for(let k=0;k<30;k++){
    const line=pickParkReply(i,choice,k/29,previous)
    replies.add(line.text);assert.ok(moods.has(line.mood))
    assert.notEqual(line.index,previous);previous=line.index
   }
   assert.ok(replies.size>=3)
  }
 }
})

test('paired promenade routes stay on clear land and their second pair has room for harmless encounters',()=>{
 for(const route of parkHostRoutes)for(let i=0;i<route.length;i++){
  const [x,z]=route[i],[a,b]=route[(i+1)%route.length]
  for(let t=0;t<=1;t+=.02)assert.ok(parkClear(x+(a-x)*t,z+(b-z)*t),'host route crosses a blocked cell')
 }
 const a=parkHostRoutes[2],b=parkHostRoutes[3]
 assert.ok(Math.min(...a.map(([x,z],i)=>Math.hypot(x-b[i][0],z-b[i][1])))<3.5)
 assert.ok(Math.min(...a.map(([x])=>x))-Math.max(...b.map(([x])=>x))>1.3)
})
