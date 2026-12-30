import test from 'node:test'
import assert from 'node:assert/strict'
import {cycles,meetings,outing,stroll,trips} from '../../../../src/world/residents/life/resident-outings.ts'
import {gathering,meetingWindow,residentLife} from '../../../../src/world/residents/life/resident-life.ts'
import {chatter,overheard} from '../../../../src/world/residents/dialogue/resident-chatter.ts'
import {town,townBlocked} from '../../../../src/world/plaza/new-town.ts'
import {porches} from '../../../../src/world/residents/life/resident-journeys.ts'
import {inPlaza} from '../../../../src/world/plaza/plaza.ts'
import {setRailClock,trainBlocks} from '../../../../src/world/island-rail/footing.ts'
import {walkingGround} from '../../../../src/world/travel/journey.ts'

test('a full rota keeps everyone on dry ground, apart, and moving without jumps',()=>{
 let before
 for(let t=0;t<cycles*120;t+=.25){
  const now=[0,1,2,3,4].map(i=>residentLife(i,t))
  now.forEach((p,i)=>{
   assert.notEqual(walkingGround('home',0,p.x,p.z),null,i+' at '+t)
   assert.ok(!townBlocked(p.x,p.z),i+' crossed a structure at '+t)
   if(before)assert.ok(Math.hypot(p.x-before[i].x,p.z-before[i].z)<.9,i+' jumped at '+t)
   for(let j=0;j<i;j++)assert.ok(Math.hypot(p.x-now[j].x,p.z-now[j].z)>1.15,i+' and '+j+' overlap at '+t)
  })
  before=now
 }
})
test('friends face each other, take turns, and stay long enough to be overheard',()=>{
 meetings.forEach((pairs,cycle)=>pairs.forEach(({pair})=>{
  const {from,to}=meetingWindow(cycle,pair)
  assert.ok(to-from>60,pair+' in cycle '+cycle)
  const roles=new Set()
  for(let t=from+.1;t<to;t+=1){
   const [a,b]=pair.map(i=>residentLife(i,cycle*120+t))
   assert.deepEqual([a.kind,b.kind].sort(),['hear','talk'])
   assert.ok(Math.cos(a.yaw-Math.atan2(b.x-a.x,b.z-a.z))>.99)
   roles.add(a.kind)
  }
  assert.equal(roles.size,2)
  assert.ok(gathering(cycle*120+(from+to)/2).some(g=>g.members.join()===pair.join()))
 }))
})
test('resting, napping and happy laps all happen during the rota',()=>{
 const kinds=new Set()
 for(let t=0;t<cycles*120;t++)for(let i=0;i<5;i++)kinds.add(residentLife(i,t).kind)
 for(const kind of ['rest','nap','run','talk','hear','tea','walk'])assert.ok(kinds.has(kind),kind)
 assert.equal(outing(3,0),undefined)
 assert.equal(stroll(0).at,0);assert.ok(Math.abs(stroll(1).at-1)<1e-9)
})
test('overheard lines are short, only from those present, and end with being noticed',()=>{
 for(const [key,talks] of Object.entries(chatter)){
  const members=key.split('-').map(Number)
  for(const lines of talks)for(const {who,text} of lines){assert.ok(members.includes(who),text);assert.ok([...text].length<=40,text)}
  const heard=overheard(members,7)
  assert.ok(heard.length>=4&&heard.at(-1).who!==heard.at(-2).who)
 }
 for(const pairs of meetings)for(const {pair} of pairs)assert.ok(overheard(pair,1).length,pair.join())
})

test('all ten dyads can actually meet during a complete repeating rota',()=>{
 const pairs=new Set(meetings.flat().map(({pair})=>[...pair].sort().join('-')))
 assert.equal(pairs.size,10)
 for(let i=0;i<5;i++){
  const a=residentLife(i,cycles*120-.25),b=residentLife(i,cycles*120)
  assert.ok(Math.hypot(a.x-b.x,a.z-b.z)<.9)
 }
})

test('friends share trips to the pond, the pool and a picnic, clear of the new shops',()=>{
 const places=new Set(),blocks=Object.values(town).map(s=>[s.x,s.z,s.w,s.d])
 for(let t=0;t<cycles*120;t+=.25){
  for(const g of gathering(t))if(g.place){places.add(g.place);assert.equal(g.members.length,2)}
  for(let i=0;i<5;i++){const p=residentLife(i,t);for(const [x,z,w,d] of blocks)assert.ok(Math.hypot(Math.max(0,Math.abs(p.x-x)-w),Math.max(0,Math.abs(p.z-z)-d))>.8,i+' near a shop at '+t)}
 }
 assert.deepEqual([...places].sort(),['picnic','pond','pool'])
 for(const {pair,place} of trips)for(let i=0;i<5;i++)assert.equal(pair.includes(i),[...Array(cycles*24).keys()].some(k=>residentLife(i,k*5).kind!=='walk'&&gathering(k*5).some(g=>g.place===place&&g.members.includes(i))),place+i)
})
test('friends face each other, take turns, and stay long enough to be overheard',()=>{
 meetings.forEach((pairs,cycle)=>pairs.forEach(({pair})=>{
  const {from,to}=meetingWindow(cycle,pair)
  assert.ok(to-from>60,pair+' in cycle '+cycle)
  const roles=new Set()
  for(let t=from+.1;t<to;t+=1){
   const [a,b]=pair.map(i=>residentLife(i,cycle*120+t))
   assert.deepEqual([a.kind,b.kind].sort(),['hear','talk'])
   assert.ok(Math.cos(a.yaw-Math.atan2(b.x-a.x,b.z-a.z))>.99)
   roles.add(a.kind)
  }
  assert.equal(roles.size,2)
  assert.ok(gathering(cycle*120+(from+to)/2).some(g=>g.members.join()===pair.join()))
 }))
})
test('resting, napping and happy laps all happen during the rota',()=>{
 const kinds=new Set()
 for(let t=0;t<cycles*120;t++)for(let i=0;i<5;i++)kinds.add(residentLife(i,t).kind)
 for(const kind of ['rest','nap','run','talk','hear','tea','walk'])assert.ok(kinds.has(kind),kind)
 assert.equal(outing(3,0),undefined)
 assert.equal(stroll(0).at,0);assert.ok(Math.abs(stroll(1).at-1)<1e-9)
})
test('overheard lines are short, only from those present, and end with being noticed',()=>{
 for(const [key,talks] of Object.entries(chatter)){
  const members=key.split('-').map(Number)
  for(const lines of talks)for(const {who,text} of lines){assert.ok(members.includes(who),text);assert.ok([...text].length<=40,text)}
  const heard=overheard(members,7)
  assert.ok(heard.length>=4&&heard.at(-1).who!==heard.at(-2).who)
 }
 for(const pairs of meetings)for(const {pair} of pairs)assert.ok(overheard(pair,1).length,pair.join())
})

test('everyone spends most of the day by the big square, goes home, and lets the train go by',()=>{
 for(let i=0;i<5;i++){
  let square=0,home=0
  for(let t=0;t<cycles*120;t+=.5){
   const p=residentLife(i,t);setRailClock(t)
   assert.ok(!trainBlocks(p.x,p.z),i+' under the train at '+t)
   if(inPlaza(p.x,p.z,3))square++
   if(Math.hypot(p.x-porches[i].x,p.z-porches[i].z)<.1)home++
  }
  assert.ok(square>cycles*240*.6&&home>cycles*240*.05,i+' '+square+' '+home)
 }
})
test('from midnight to six everybody is at their own front door',()=>{
 // 03:00 in Korea, on the clock that every client shares.
 const night=Math.floor(1797850000/86400)*86400+18*3600
 for(let i=0;i<5;i++){
  const p=residentLife(i,night)
  assert.ok(Math.hypot(p.x-porches[i].x,p.z-porches[i].z)<.1);assert.equal(p.kind,'nap')
 }
 assert.equal(gathering(night).length,0)
})
