import test from 'node:test'
import assert from 'node:assert/strict'
import {trail} from '../src/world/park/parade.ts'
import {viewYaw} from '../src/world/land/view.ts'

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

test('Yun’s fourth companion keeps its distance even at a slow walk on the pier',()=>{
 const follow=trail(-1,4),port={x:0,y:0,start:-10,end:12}
 let team
 for(let i=0;i<165;i++)team=follow({x:0,z:i*.056},'pier',1/60,()=>0,undefined,port)
 for(let i=0;i<60;i++)team=follow({x:0,z:164*.056},'pier',1/60,()=>0,undefined,port)
 assert.ok(Math.abs(team[2].z-team[3].z-1.14)<.01)
})

test('a front-facing walk fans out on open ground',()=>{
 const step=trail(1)
 let pair
 for(let i=0;i<100;i++)pair=step({x:0,z:i/12},'home',1/60,()=>0)
 assert.ok(pair[0].x>1&&pair[1].x>pair[0].x+.6)
})

test('Yun keeps Boksul nearest without losing either of the two older companions',()=>{
 const follow=trail(-1,3),other=trail(1)
 const check=owner=>{
  const team=follow(owner,'home',1/60,()=>0)
  assert.equal(team.length,3)
  const distance=team.map(p=>Math.hypot(p.x-owner.x,p.z-owner.z))
  assert.ok(distance[0]>1.1&&distance[0]<1.9)
  assert.ok(distance[1]>distance[0]&&distance[2]>distance[1])
  const across=team.map(p=>(p.x-owner.x)*Math.cos(viewYaw)-(p.z-owner.z)*Math.sin(viewYaw))
  assert.ok(across[0]<-1,'Yun should not obscure Boksul')
  assert.ok(across[1]<across[0]-.7&&across[2]<across[1]-.7)
  for(const [i,p] of team.entries()){
   for(const q of team.slice(0,i))assert.ok(Math.hypot(p.x-q.x,p.z-q.z)>1)
   assert.ok(Math.abs(across[i])<4.35,'fits a portrait camera')
  }
 }
 check({x:-.86,z:1.6})
 assert.equal(other({x:.86,z:1.6},'home',1/60,()=>0).length,2)
 for(let i=1;i<=110;i++)follow({x:i/12,z:1.6},'home',1/60,()=>0)
 for(let i=1;i<=110;i++)follow({x:110/12,z:1.6+i/12},'home',1/60,()=>0)
 for(let i=1;i<=90;i++)follow({x:110/12,z:1.6+110/12},'home',1/60,()=>0)
 check({x:110/12,z:1.6+110/12})
})

test('both pet groups stay in single file on arrival, even beside a walkable bank',async()=>{
 const {ids}=await import('../src/world/land/terrain.ts')
 const {landing,ground}=await import('../src/world/travel/journey.ts')
 const {harbor}=await import('../src/world/harbor/harbor.ts')
 const teams=[trail(-1,4),trail(1,3)]
 for(const id of ids)for(let seed=0;seed<100;seed++){
  const port=harbor(id,seed)
  const floor=(x,z)=>ground(id,seed,x,z)
  for(const [role,owner] of landing(id,seed).entries()){
   const where=id+'/'+seed+' role '+role
   const team=teams[role](owner,where,1/60,floor,undefined,port)
   assert.equal(team.length,role?3:4)
   let previous=owner
   for(const p of team){
    assert.equal(p.distance,0,where)
    assert.equal(p.y,floor(p.x,p.z),where)
    assert.equal(p.y,owner.y,where)
    assert.ok(Math.abs(p.x-port.x)<1.53&&p.z>=port.start,where)
    assert.ok(previous.z-p.z>1,where)
    previous=p
   }
  }
 }
})

test('porch visitors keep all pets outside the speaker silhouette and resume the same trail',async()=>{
 const {lanes,visitorMark,greetingView,walkAt}=await import('../src/world/residents/life/neighbor-walk.ts')
 const {ground}=await import('../src/world/travel/journey.ts')
 const {homeLots}=await import('../src/world/talk/community.ts')
 const floor=(x,z)=>homeLots.some(([a,b])=>Math.abs(x-a)<2.04&&Math.abs(z-b)<1.86)||
  Math.abs(x-10)<2.65&&Math.abs(z-7.4)<1.52?null:ground('home',0,x,z)
 for(const lane of lanes)for(const role of [0,1])for(const mode of ['local','online','group']){
  const groupShot=mode==='group'
  const owner=mode==='local'?{x:lane.x,z:lane.z+1.95}:visitorMark(lane,role)
  const point=mode==='local'?walkAt(lane,lane.period*role/2):lane
  const view=greetingView(point,owner)
  const {x,z}=groupShot?{x:0,z:1}:view
  const across=p=>(p.x-point.x)*z-(p.z-point.z)*x
  const step=role?trail(1,3):trail(-1,4)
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
  assert.equal(pair.length,role?3:4)
  for(const [i,p] of pair.entries()){
   for(const q of pair.slice(0,i))assert.ok(Math.hypot(p.x-q.x,p.z-q.z)>1)
   assert.ok(Math.sign(across(owner))*across(p)>Math.abs(across(owner))+.4,lane.place+' '+mode)
   assert.ok(Math.cos(p.yaw-Math.atan2(point.x-p.x,point.z-p.z))>.99)
   assert.ok(p.distance<.001)
  }
  for(let i=0;i<100;i++)pair=tick()
  pair.forEach((p,j)=>assert.ok(Math.hypot(p.x-before[j].x,p.z-before[j].z)<.01))
 }
})
