import {test} from 'node:test'
import assert from 'node:assert/strict'
import {rail,run,lap,length,coasterStation,coasterFoot,coasterTieCount,coasterSupportStep} from '../src/world/monsters/star-run.ts'
test('shoreline circuit wraps both main island and garden peninsula, banks and clears the ferry channel',()=>{
 let slow=100,fast=0,prev=rail(0),bank=0
 const bounds=[Infinity,-Infinity,Infinity,-Infinity]
 for(let d=.12;d<length;d+=.12){
  const p=rail(d)
  assert.ok(Math.abs(.12-Math.hypot(p.x-prev.x,p.y-prev.y,p.z-prev.z))<.01)
  assert.ok(p.y>2)
  if(Math.abs(p.x)<11&&p.z>10)assert.ok(p.y>12)
  bank=Math.max(bank,Math.abs(p.roll))
  bounds[0]=Math.min(bounds[0],p.x);bounds[1]=Math.max(bounds[1],p.x)
  bounds[2]=Math.min(bounds[2],p.z);bounds[3]=Math.max(bounds[3],p.z)
  prev=p
 }
 assert.ok(bounds[0]<-65&&bounds[1]>123&&bounds[2]<-72&&bounds[3]>=19)
 assert.ok(length>520&&lap>40&&lap<75)
 assert.equal(rail(0).x,coasterStation.x);assert.equal(rail(0).z,coasterStation.z)
 assert.ok(bank>.22&&bank<.8)
 let last=-1
 for(let t=0;t<lap;t+=.02){
  const p=run(t)
  assert.ok(p.distance>=last&&p.distance<=length)
  slow=Math.min(slow,p.speed);fast=Math.max(fast,p.speed)
  last=p.distance
 }
 assert.ok(slow<5&&fast>17&&lap>16)
 assert.deepEqual(rail(0),rail(length))
 assert.equal(run(lap).done,true)
 assert.equal(run(lap).speed,0)
 assert.equal(run(0).distance,0)
})


test('the relocated platform and every rendered concrete pier keep public walking lanes open',async()=>{
 const {parkClear,parkGoal}=await import('../src/world/park/theme-park.ts')
 const {route}=await import('../src/world/land/footpath.ts')
 const {gardenLandRadius,gardenConnectorArea}=await import('../src/world/park/park-garden-district.ts')
 const gate=parkGoal(8)
 assert.deepEqual(gate,coasterStation.goal);assert.ok(parkClear(gate.x,gate.z))
 assert.ok(route({x:0,z:13},gate,parkClear).length)
 assert.ok(!parkClear(coasterStation.x,coasterStation.z))
 assert.ok(parkClear(-33,-12),'old station footprint is no longer a hidden wall')
 let count=0
 for(let i=0;i<coasterTieCount;i+=coasterSupportStep){
  const f=coasterFoot(i*length/coasterTieCount);if(!f)continue;count++
  for(const dx of [-.95,.95])for(const dz of [-.95,.95]){
   const x=f.x+dx,z=f.z+dz
   assert.ok(x>63?gardenLandRadius(x,z)>.94&&!gardenConnectorArea(x,z):Math.abs(x)>63||z<-70||z>14,JSON.stringify({x,z,f}))
  }
 }
 assert.ok(count>30&&count<55)
})
