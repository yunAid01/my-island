import test from 'node:test'
import assert from 'node:assert/strict'
import {trail} from '../src/world/parade.ts'

test('pets round a corner in order, settle and reset on arrival',()=>{
 const follow=trail(-1)
 const step=(x,z,region='a')=>follow({x,z},region,1/60,()=>0)
 for(let i=0;i<=80;i++)step(i/10,0)
 const [a,b]=step(8,.1)
 assert.ok(a.x>b.x&&a.x<8)
 for(let i=2;i<=70;i++)step(8,i/10)
 for(let i=0;i<90;i++)step(8,7)
 for(const p of step(8,7))assert.ok(p.z<7&&p.z>4&&p.distance<.001)
 for(const p of step(-50,12,'b'))assert.ok(Math.abs(p.x+50)<3&&p.distance===0)
})

test('a narrow pier keeps both pets on deck behind their owner',()=>{
 const [first,last]=trail(1)({x:.94,z:20},'port',.05,(x,z)=>Math.abs(x)<1.53&&z<=20?2:null)
 assert.ok(first.z<19&&last.z<first.z-1)
 assert.equal(last.y,2)
})

test('a front-facing walk fans out on open ground',()=>{
 const step=trail(1)
 let pair
 for(let i=0;i<100;i++)pair=step({x:0,z:i/12},'home',1/60,()=>0)
 assert.ok(pair[0].x>1&&pair[1].x>pair[0].x+.6)
})

test('porch visitors keep both pets outside the speaker silhouette and resume the same trail',async()=>{
 const {lanes,visitorMark,greetingView,walkAt}=await import('../src/world/neighbor-walk.ts')
 const {ground}=await import('../src/world/journey.ts')
 const {homeLots}=await import('../src/world/community.ts')
 const floor=(x,z)=>homeLots.some(([a,b])=>Math.abs(x-a)<2.04&&Math.abs(z-b)<1.86)||
  Math.abs(x-10)<2.65&&Math.abs(z-7.4)<1.52?null:ground('home',0,x,z)
 for(const lane of lanes)for(const role of [0,1])for(const mode of ['local','online','group']){
  const groupShot=mode==='group'
  const owner=mode==='local'?{x:lane.x,z:lane.z+1.95}:visitorMark(lane,role)
  const point=mode==='local'?walkAt(lane,lane.period*role/2):lane
  const view=greetingView(point,owner)
  const {x,z}=groupShot?{x:0,z:1}:view
  const across=p=>(p.x-point.x)*z-(p.z-point.z)*x
  const step=trail(role?1:-1)
  const tick=shot=>step(owner,'home',1/60,floor,shot).map(p=>({...p}))
  let before
  for(let i=0;i<90;i++)before=tick()
  let pair=before
  for(let i=0;i<100;i++){
   const next=tick({point,view,groupShot})
   next.forEach((p,j)=>{
    assert.equal(p.y,floor(p.x,p.z))
    assert.ok(Math.hypot(p.x-pair[j].x,p.z-pair[j].z)<=8/60+.00001,'no teleport')
   })
   pair=next
  }
  assert.ok(Math.hypot(pair[0].x-pair[1].x,pair[0].z-pair[1].z)>1)
  for(const p of pair){
   assert.ok(Math.sign(across(owner))*across(p)>Math.abs(across(owner))+.4,lane.place+' '+mode)
   assert.ok(Math.cos(p.yaw-Math.atan2(point.x-p.x,point.z-p.z))>.99)
   assert.ok(p.distance<.001)
  }
  for(let i=0;i<100;i++)pair=tick()
  pair.forEach((p,j)=>assert.ok(Math.hypot(p.x-before[j].x,p.z-before[j].z)<.01))
 }
})
