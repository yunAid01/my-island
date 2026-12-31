import test from 'node:test'
import assert from 'node:assert/strict'
import {islandLife,lifeCycle} from '../src/world/quests/island-life.ts'

for(const id of ['lava','sky','ice','amazon','deep','desert','moon','squirrel'])test(id+' neighbours walk, meet and spend time their own way',()=>{
 const day=islandLife(id,0),again=islandLife(id,0),kinds=new Set(),pairs=new Set()
 let before
 for(let t=0;t<lifeCycle*8;t+=.5){
  const now=[0,1,2,3].map(i=>day.life(i,t,false))
  now.forEach((p,i)=>{
   assert.ok(Number.isFinite(p.x+p.z+p.yaw))
   if(before)assert.ok(Math.hypot(p.x-before[i].x,p.z-before[i].z)<1.6,i+' jumped at '+t)
   kinds.add(p.kind)
  })
  for(const g of day.talks(t)){
   pairs.add(g.members.join())
   const [a,b]=g.members.map(i=>now[i])
   assert.ok(Math.hypot(a.x-b.x,a.z-b.z)<3.2&&Math.hypot(a.x-b.x,a.z-b.z)>1)
  }
  before=now
 }
 assert.deepEqual(again.life(2,333,false),day.life(2,333,false))
 assert.ok(kinds.has('talk')&&kinds.has('hear')&&kinds.has('walk')&&kinds.size>=6,[...kinds].join())
 // They live far apart now, so some pairs are too long a walk to meet in one round.
 assert.ok(pairs.size>=1,[...pairs].join(' '))
})
