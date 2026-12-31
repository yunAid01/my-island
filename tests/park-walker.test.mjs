import test from 'node:test'
import assert from 'node:assert/strict'
import {parkWalker} from '../src/world/park/park-walker.ts'
import {peerMotion} from '../src/world/social/peer-motion.ts'

test('remote walkers stride smoothly between sparse packets, take the short turn and stop at the last position',()=>{
 const sample=parkWalker()
 const a={x:0,z:3,yaw:3.1},b={x:1.2,z:3,yaw:-3.1}
 assert.equal(sample(a,0).step,0)
 sample(a,.1)
 let last=0
 for(let i=0;i<=7;i++){
  const p=sample(b,.12+i*.016)
  assert.ok(p.x>last&&p.x<=1.2)
  assert.ok(Math.abs(p.x-last-p.step)<.0001&&p.step<=.21)
  assert.ok(Math.abs(Math.cos(p.yaw)+1)<.005)
  last=p.x
 }
 for(let t=.25;t<1.3;t+=.016){const p=sample(b,t);assert.ok(p.x>=last&&p.x<=1.2,'never past the spot and back');last=p.x}
 const rest=sample(b,1.32)
 assert.equal(rest.x,1.2)
 assert.equal(rest.step,0)
 assert.ok(Math.abs(rest.age-1.2)<.001)
 const jump=sample({...b,x:17},1.36)
 assert.deepEqual([jump.x,jump.step],[17,0])
 const back=sample({...b,x:16},1.39,true)
 assert.deepEqual([back.x,back.step],[16,0])
})

test('walking stays continuous at the actual budgeted 0.5 and 1 second packet cadence',()=>{
 for(const period of [30,60]){
  const sample=parkWalker()
  let packet={x:0,y:0,z:0,yaw:0},moving=0,frames=0,peak=0
  for(let i=0;i<=period*5;i++){
   if(i%period===0)packet={...packet,x:i/60*5.6}
   const pose=sample(packet,i/60)
   if(i>=period&&i<period*5){frames++;if(pose.step>.001)moving++;peak=Math.max(peak,pose.step)}
   assert.ok(pose.x<=packet.x+1e-8,'never extrapolate through obstacles')
  }
  assert.ok(moving/frames>.93,'movement must not pause between packets: '+moving+'/'+frames)
  assert.ok(peak<.19,'one frame should not leap: '+peak)
  const end=sample(packet,period*5/60+1.25)
  assert.equal(end.x,packet.x)
  assert.equal(sample(packet,period*5/60+1.3).step,0)
 }
})

test('remote motion adapts to jitter, heights, vehicles and explicit scene resets without overshoot',()=>{
 const sample=peerMotion(1)
 let p={x:0,y:0,z:0,yaw:Math.PI-.05,zone:'home',vehicle:'car'}
 let last=sample(p,0),peak=0
 const arrivals=[30,63,91,125,153,185]
 for(let i=1;i<=220;i++){
  if(arrivals.includes(i))p={...p,x:i/60*11,y:i/60*.4,yaw:-Math.PI+.05}
  const q=sample(p,i/60)
  assert.ok(q.x>=last.x-1e-8&&q.x<=p.x+1e-8)
  assert.ok(q.y>=last.y-1e-8&&q.y<=p.y+1e-8)
  assert.ok(Math.abs(Math.cos(q.yaw)+1)<.01)
  peak=Math.max(peak,q.step);last=q
 }
 assert.ok(peak<.36,'jitter and vehicle movement must not jump: '+peak)
 const elsewhere={...p,x:100,y:2,z:4,zone:'ice',seed:3}
 assert.deepEqual(sample(elsewhere,3.7),{x:100,y:2,z:4,yaw:elsewhere.yaw,age:0,step:0})
 const snap=sample({...elsewhere,x:3},3.8,true)
 assert.deepEqual([snap.x,snap.step],[3,0])
})

test('idle heartbeats do not make the first move crawl; indoors use the confirmed safe goal',()=>{
 const sample=peerMotion(.5,5)
 const p={x:0,y:0,z:0,yaw:0,zone:'room',room:'home'}
 sample(p,0);sample({...p},4.5)
 const next={...p,x:2}
 let q=sample(next,4.55,false,{x:1.5,y:.04,z:0})
 for(let i=1;i<=80;i++)q=sample(next,4.55+i/60,false,{x:1.5,y:.04,z:0})
 assert.equal(q.x,1.5);assert.equal(q.y,.04)
 assert.equal(sample(next,5.9,false,{x:1.5,y:.04,z:0}).step,0)
})
