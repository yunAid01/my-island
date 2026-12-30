import test from 'node:test'
import assert from 'node:assert/strict'
import {islandPaths} from '../src/world/land/island-paths.ts'
import {lavaFlow,craterDistance} from '../src/world/land/lava-flow.ts'
import {spanFor} from '../src/world/land/scale.ts'
import {ground} from '../src/world/travel/journey.ts'
import {route} from '../src/world/land/footpath.ts'

const seeds=[0,1,2,99],span=spanFor('lava')
function samples(id,seed){
 return islandPaths(id,seed).lines.slice(1).flatMap(line=>line.slice(1).flatMap((b,i)=>{
  const a=line[i],n=Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)*2)
  return Array.from({length:n},(_,k)=>({x:a.x+(b.x-a.x)*k/n,z:a.z+(b.z-a.z)*k/n}))
 }))
}
test('volcano roads go around the crater and only step over narrow channels',()=>{
 for(const seed of seeds){
  const {lots}=islandPaths('lava',seed),points=samples('lava',seed)
  for(const p of points)assert.ok(craterDistance(p.x,p.z)>2.1*span,seed+' '+p.x+' '+p.z)
  const hot=points.filter(p=>lavaFlow(seed,p.x,p.z,lots)>0).length
  assert.ok(hot/points.length<.07,seed+': '+hot+'/'+points.length)
 }
})
test('nobody lives, farms or builds on molten rock',()=>{
 for(const seed of seeds){
  const {lots}=islandPaths('lava',seed)
  for(const p of lots)for(const s of [-1,0,1])for(const t of [-1,0,1])
   assert.ok(lavaFlow(seed,p.x+s*p.w,p.z+t*p.d,lots)<0,seed+' '+p.x+' '+p.z)
 }
})
test('fjord roads stay out of the wash',()=>{
 for(const seed of seeds){
  const points=samples('ice',seed),low=points.filter(p=>(ground('ice',seed,p.x,p.z)??0)<-.2).length
  assert.ok(low/points.length<.05,seed+': '+low+'/'+points.length)
 }
})
test('an effort map bends a walk without changing plain walks',()=>{
 const a={x:0,z:0},b={x:12,z:0},open=()=>true
 assert.deepEqual(route(a,b,open),[b])
 const hill=(x,z)=>Math.hypot(x-6,z)<3?20:1
 const path=route(a,b,open,.2,hill)
 assert.deepEqual(path.at(-1),b)
 assert.ok(path.some(p=>Math.abs(p.z)>2))
})
