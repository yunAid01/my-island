import test from 'node:test'
import assert from 'node:assert/strict'
import {freePlay} from '../src/world/homes/nursery-freeplay.ts'
import {snowHeight,courseAt} from '../src/world/homes/nursery-course.ts'
const gap=(p,q)=>Math.hypot(p.x-q.x,p.y-q.y,p.z-q.z)
test('pup hops off to investigate snow, tows the empty sled up, and boards again',()=>{
 const sample=freePlay(42)
 let down=0,tow=0,paused=false,riding=false
 for(let n=0;n<60*70;n++){
  const {sled,pups,towing}=sample(n/60,99),p=pups[0]
  assert.ok(Math.abs(sled.y-snowHeight(sled.z))<1e-7)
  if(towing){
   assert.ok(sled.z>p.z+.6)
   assert.ok(Math.abs(p.y-snowHeight(p.z))<.06)
   if(!tow)assert.ok(down)
   tow++
  }
  if(sled.z< -2&&p.y>sled.y+.15&&!riding){down++;riding=true}
  if(sled.z>1.8&&gap(p,sled)>.7){paused=true;riding=false}
 }
 assert.ok(down>=4&&tow>100&&paused)
})
test('free play changes activities and waits while keeping continuous separate paths',()=>{
 for(const seed of [11,870]){
  const sample=freePlay(seed)
  let previous,exchanged=false
  const actions=new Set()
  for(let n=0;n<60*155;n++){
   const {pups,activities}=sample(n/60,99)
   for(const activity of activities)actions.add(activity)
   if(pups[1].x>7&&pups[1].y>1)exchanged=true
   for(const [i,p] of pups.entries()){
    if(previous)assert.ok(gap(p,previous[i])<.13, [seed,n,i,gap(p,previous[i])])
    assert.ok(p.y>=0&&Math.abs(p.x)<8.33&&Math.abs(p.z)<3.57)
   }
   assert.ok(gap(pups[1],pups[2])>.72)
   previous=pups
  }
  assert.ok(exchanged)
  for(const key of ['tow','sled','slide','gym','sniff','bounce','look'])assert.ok(actions.has(key),key)
 }
})
test('the same session is independent of animation framerate and a fresh seed changes decisions',()=>{
 const a=freePlay(4),b=freePlay(4),c=freePlay(111)
 let divergent=0
 for(let i=0;i<75;i++){
  const state=a(i,99)
  let fine=b(i,99)
  for(const j of [0,1,2])assert.ok(gap(state.pups[j],fine.pups[j])<1e-5)
  if(gap(c(i,99).pups[0],state.pups[0])>.4)divergent++
  for(let n=1;n<60;n++)b(i+n/60,99)
 }
 assert.ok(divergent>12)
})
test('slide has planted feet on steps and accelerates into a seated glide',()=>{
 const left=courseAt(1,.8,99),right=courseAt(1,1.2,99)
 assert.ok((left.paws.limbs[0].kick-left.paws.limbs[1].kick)*(right.paws.limbs[0].kick-right.paws.limbs[1].kick)<0)
 const p=courseAt(1,4.5,99)
 assert.ok(p.y>.19&&p.y<1.36&&p.paws.limbs[0].kick>.48)
})
test('the ball can go to either puppy twice but never skips the other one for a third turn',()=>{
 const sample=freePlay(192)
 let prev=0,repeats=0,sides=[]
 for(let frame=0;frame<6000;frame++){
  const p=sample(frame/60,99)
  const side=Math.abs(p.ball.x)>1?Math.sign(p.ball.x):0
  if(!prev&&side){
   if(sides.at(-1)===side)repeats++
   assert.ok(sides.at(-1)!==side||sides.at(-2)!==side)
   sides.push(side)
  }
  prev=side
 }
 assert.ok(sides.length>=30&&repeats>2)
})
