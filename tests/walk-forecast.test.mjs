import test from 'node:test'
import assert from 'node:assert/strict'
import {forecast,validGoing,walkForecast} from '../src/world/social/walk-forecast.ts'
import {drawnBehind,peerMotion} from '../src/world/social/peer-motion.ts'
import {budgetedPose,onFoot} from '../src/world/pose-budget.ts'
import {publicPose,readPose} from '../src/world/talk/pair.ts'
const pose=(role=0,x=0)=>({role,zone:'home',seed:0,x,y:0,z:0,yaw:0,wave:false,action:'',age:0})
// A sender on its 60 ms timer; returns the messages with their times.
function walk(place,seconds,peers=[pose(1)]){
 const f=walkForecast(),sent=[];let last='',act='',at=-1e9,told
 for(let now=0;now<=seconds*1000;now+=20){
  const p=place(now/1000);f.see(p,now)
  if(now%60)continue
  const o=budgetedPose(p,0,last,act,now-at,false,false,'four',()=>peers,f,now,told)
  if(o){last=o.value;act=o.action;at=now;told=p;sent.push({now,p:{...p,...f.tell(p,now,onFoot(p))}})}
 }
 return sent
}
test('a straight walk needs far fewer messages and is drawn where the friend really is',()=>{
 const place=t=>({...pose(),x:Math.min(t,8)*6,yaw:Math.PI/2}),sent=walk(place,12)
 assert.ok(sent.length<=9,'messages '+sent.length)
 assert.ok(sent.at(-1).now-8000<600);assert.equal(sent.at(-1).p.go,undefined)
 const draw=peerMotion(1);let i=0
 for(let now=0;now<=12000;now+=20){
  while(sent[i+1]?.now+100<=now)i++
  const d=draw(sent[i].p,now/1000),off=Math.abs(d.x-place(now/1000).x)
  if(now>2000)assert.ok(off<2.6,now+': '+off)
  if(now>9500)assert.ok(off<.05,'rests at the true place, '+off)
 }
})
test('standing still stays quiet, and a changed tool or a new action still goes out',()=>{
 assert.ok(walk(()=>pose(),18).length<=5)
 const tool=walk(t=>({...pose(),tool:t>3?'axe':'sword'}),5).find(s=>s.p.tool==='axe')
 assert.ok(tool&&tool.now<=3600)
 const dig=walk(t=>({...pose(),x:Math.min(t,3)*6,action:t>3?'dig':''}),5).find(s=>s.p.action==='dig')
 assert.ok(dig&&dig.now<=3180)
})
test('turning right round is told at once, and a door is not a walk',()=>{
 const back=walk(t=>({...pose(),x:t<4?t*6:48-t*6}),5).filter(s=>s.now>4000)
 assert.ok(back[0].now<=4400,'told at '+back[0].now)
 assert.ok(walk(t=>({...pose(),x:t<2?0:80}),3).every(s=>!s.p.go))
})
test('a walk is carried on for a short while only, and impossible speeds are refused',()=>{
 assert.deepEqual(forecast({x:0,y:0,z:0},[6,0,0],60),{x:15.600000000000001,y:0,z:0})
 for(const bad of [[99,0,0],[NaN,0,0],[1,2],'x',[0,20,0]])assert.equal(validGoing(bad),false)
 const p={...pose(3),go:[6,0,0]}
 assert.deepEqual(publicPose(p).go,[6,0,0]);assert.deepEqual(readPose(p,0).go,[6,0,0])
 assert.equal(readPose({...p,go:[60,0,0]},0),null)
})
test('a turn told after a long straight walk is faded in, while a real jump still snaps',()=>{
 const from={...pose(),go:[6,0,0]}
 for(const seconds of [1.8,2.4]){
  const arrive=p=>{const draw=peerMotion();let d,t=0;for(;t<seconds;t+=1/60)d=draw(from,t);const next=[draw(p,t)];for(let i=1;i<=90;i++)next.push(draw(p,t+i/60));return {before:d,next}}
  const turn={...pose(),x:seconds*6-2.4,z:2.4,go:[0,0,6]},{before,next}=arrive(turn)
  assert.ok(Math.hypot(next[0].x-before.x,next[0].z-before.z)<.4,'no jump after '+seconds)
  assert.ok(Math.hypot(next[90].x-turn.x,next[90].z-turn.z-9+6*drawnBehind)<.05,'and it ends on the true path, a moment behind')
  assert.equal(arrive({...pose(),x:40}).next[0].x,40)
 }
})
test('a friend who sets off, bends and stops is drawn without jerks, sliding or walking backwards',()=>{
 const way=t=>t<1?null:t<3?0:t<4.5?1:t<5.5?null:t<7?1.6:null
 let x=0,z=0,yaw=0;const track=Array.from({length:541},(_,i)=>{const d=way(i/60);if(d!==null){x+=.1*Math.sin(d);z+=.1*Math.cos(d);yaw=d}return {x,z,yaw}})
 const place=t=>({...pose(),...track[Math.min(540,Math.round(t*60))]}),sent=walk(place,9)
 const draw=peerMotion(1);let i=0,before,speed=[0,0],jerk=0,back=0
 for(let f=0;f<=540;f++){
  while(sent[i+1]?.now+100<=f*1000/60)i++
  const d=draw(sent[i].p,f/60)
  if(before){
   const v=[(d.x-before.x)*60,(d.z-before.z)*60];jerk=Math.max(jerk,Math.hypot(v[0]-speed[0],v[1]-speed[1]));speed=v
   back+=Math.max(0,-(v[0]*Math.sin(d.yaw)+v[1]*Math.cos(d.yaw))/60)
  }
  before=d
 }
 assert.ok(jerk<3.2,'speed changed at once by '+jerk);assert.ok(back<.35,'walked backwards '+back)
 assert.ok(Math.hypot(before.x-x,before.z-z)<.01)
})
