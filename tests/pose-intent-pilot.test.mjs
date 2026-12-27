import test from 'node:test'
import assert from 'node:assert/strict'
import {motionIntentSender,motionIntentReceiver} from '../src/world/social/pose-intent.ts'
const p=(x=0,z=0,vx=0,vz=0,place='home')=>({x,z,vx,vz,place})
test('intent sender emits start/stop, turns, drift and place changes; steady motion uses keyframes',()=>{
 const send=motionIntentSender()
 assert.equal(send(p(),0).seq,1)
 assert.equal(send(p(.001),100),undefined)
 assert.equal(send(p(0,0,5,0),110).seq,2)
 assert.equal(send(p(.5,0,5,0),210),undefined)
 assert.equal(send(p(10,0,5,0),2110),undefined)
 assert.equal(send(p(12,0,5,0),2510).seq,3)
 assert.equal(send(p(12,0,0,5),2630).seq,4)
 assert.equal(send(p(12,0,0,0),2640).seq,5)
 assert.equal(send(p(20),2660),undefined) // ordinary correction respects min gap
 assert.equal(send(p(20),2760).seq,6)
 assert.equal(send(p(0,0,0,0,'ice'),2761).seq,7)
 assert.equal(send(p(0,0,9,0),3000),undefined)
 assert.equal(send(p(0,0,0,0,'ice'),8760),undefined)
 assert.equal(send(p(0,0,0,0,'ice'),8761).seq,8)
})
test('receiver tolerates clock offset, rejects stale/malformed and freezes over loss',()=>{
 const r=motionIntentReceiver(0)
 assert.ok(r.accept({...p(10,0,5,0),seq:1,at:3000},50000))
 assert.deepEqual(r.read(51000),{x:15,z:0,place:'home',seq:1})
 assert.equal(r.accept({...p(0),seq:1,at:3100},51000),false)
 assert.equal(r.accept({...p(0,0,99,0),seq:2,at:3100},51000),false)
 assert.deepEqual(r.read(58000),{x:22,z:0,place:'home',seq:1})
 assert.equal(r.read(59000),null)
 assert.ok(r.accept({...p(3,4,0,0,'sky'),seq:2,at:4000},59000))
 assert.deepEqual(r.read(59000),{x:3,z:4,place:'sky',seq:2})
})
function path(now,i,seed,rapid){
 const step=(rapid?1.6+i%3*.4:4)*1000,offset=seed*(i+3)*137%2500+i*360
 const local=(now+offset)%(step*4),leg=Math.floor(local/step),t=local%step/1000,s=5.6,d=step/1000*s
 const [vx,vz]=[[s,0],[0,s],[-s,0],[0,-s]][leg], [x,z]=[[0,0],[d,0],[d,d],[0,d]][leg]
 return p(x+t*vx,z+t*vz,vx,vz)
}
test('nine unique players under 12 deterministic latency patterns and rapid turns',()=>{
 const costs=[5,5,5,5,5,2,2,2,2],duration=180000,step=60
 for(const rapid of [false,true]){
  let combined=0,worstP95=0,worstMax=0
  for(let seed=0;seed<12;seed++){
   const players=costs.map(cost=>({cost,send:motionIntentSender(),receive:motionIntentReceiver(),queued:[],n:0}))
   const errors=[]
   for(let now=0;now<duration;now+=step)for(const [i,c] of players.entries()){
    const current=path(now,i,seed,rapid),packet=c.send(current,10000+now)
    if(packet){c.n++;c.queued.push({packet,at:now+60*((c.n+i+seed)%3+1)})}
    for(let j=c.queued.length-1;j>=0;j--)if(c.queued[j].at<=now){c.receive.accept(c.queued[j].packet,now);c.queued.splice(j,1)}
    const view=c.receive.read(now);if(now>1000&&view)errors.push(Math.hypot(view.x-current.x,view.z-current.z))
   }
   errors.sort((a,b)=>a-b)
   worstP95=Math.max(worstP95,errors[Math.floor(errors.length*.95)])
   worstMax=Math.max(worstMax,errors.at(-1))
   combined+=players.reduce((n,c)=>n+c.n*c.cost,0)/(duration/1000)
  }
  const mean=combined/12
  console.log('INTENT',JSON.stringify({rapid,meanEventsPerSecond:mean,worstP95M:worstP95,worstMaxM:worstMax}))
  assert.ok(mean<(rapid?23:18),'intent lane uses far fewer positions than fixed 500ms')
  assert.ok(worstP95<1.1);assert.ok(worstMax<2.8)
 }
})
