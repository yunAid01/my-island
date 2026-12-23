import {test} from 'node:test'
import assert from 'node:assert/strict'
import {rail,run,lap,length} from '../src/world/star-run.ts'
test('the full park circuit banks and descends faster, with an unobstructed ferry channel',()=>{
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
 assert.ok(bounds[0]<-32&&bounds[1]>32&&bounds[2]<-32&&bounds[3]>=18)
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
