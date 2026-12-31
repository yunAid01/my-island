import test from 'node:test'
import assert from 'node:assert/strict'
import {hallBenches,hallCourts,hallLamps,hallRails,hallTubs,streetSign,studioLot} from '../../../src/world/harbor-town/cape-halls.ts'
import {homeHeight} from '../../../src/world/homes/home.ts'
import {longLanes,nearLongLane} from '../../../src/world/homestead/long-shore.ts'
import {town,townBlocked,townDoor} from '../../../src/world/plaza/new-town.ts'
import {span} from '../../../src/world/land/scale.ts'
import {homeTrees} from '../../../src/world/timber/home-trees.ts'

const level=(x,z)=>Math.abs(homeHeight(x/span,z/span))<.05
const inside=(b,x,z)=>x>b.left&&x<b.right&&z>b.back&&z<b.front
test('both halls, their forecourts and the photo studio stand on level lawn, clear of trees and road',()=>{
 const lots=[...hallCourts.map(c=>({...c,left:c.left+4})),studioLot,...['garden','insectarium','studio'].map(k=>{const t=town[k];return {left:t.x-t.w/2,right:t.x+t.w/2,back:t.z-t.d/2,front:t.z+t.d/2}})]
 for(const l of lots){
  for(const x of [l.left+.2,(l.left+l.right)/2,l.right-.2])for(const z of [l.back+.2,l.front-.2]){
   assert.ok(level(x,z),`${x},${z} is not level`)
   assert.ok(!nearLongLane(x,z,-.3),`${x},${z} is on the road`)
  }
  assert.ok(!homeTrees().some(t=>inside(l,t.x,t.z)))
 }
})
test('the road, the forecourts and both doors stay open to walkers',()=>{
 for(const [x,z] of longLanes[1])if(z>96)assert.ok(!townBlocked(x,z),`road shut at ${x},${z}`)
 for(const key of ['garden','insectarium','studio']){
  const d=townDoor(key),road=longLanes[1].reduce((a,b)=>Math.abs(b[1]-d.z)<Math.abs(a[1]-d.z)?b:a)
  for(let i=0;i<=40;i++){const x=road[0]+(d.x-road[0])*i/40;assert.ok(!townBlocked(x,d.z),`${key} shut at ${x}`)}
 }
})
test('rails, lamps, tubs, benches and the name board are solid, with gaps to the beach',()=>{
 for(const [x,z] of [...hallLamps,...hallTubs,...hallBenches,...hallRails.map(r=>r[1])])assert.ok(townBlocked(x,z))
 const s=streetSign
 for(const a of [-1,1])assert.ok(townBlocked(s.x+a*s.half*Math.cos(s.turn),s.z-a*s.half*Math.sin(s.turn)))
 assert.ok(!townBlocked(72.2,115)&&!townBlocked(70,129))
})
