import test from 'node:test'
import assert from 'node:assert/strict'
import {ids,height} from '../../../src/world/land/terrain.ts'
import {spanFor} from '../../../src/world/land/scale.ts'
import {harbor} from '../../../src/world/harbor/harbor.ts'
import {ground,walkingGround} from '../../../src/world/travel/journey.ts'
import {expeditionHeight} from '../../../src/world/travel/expedition-expansion.ts'
import {coastAt,hasCoast} from '../../../src/world/expedition/coast.ts'
import {coastRocks} from '../../../src/world/expedition/coast-rocks.ts'
import {islandTrees,treeBlocked,axeReach} from '../../../src/world/land/island-trees.ts'
import {waterTarget} from '../../../src/world/waterpark/waters.ts'
const coasts=ids.filter(hasCoast)

test('선착장 앞은 먼바다까지 물길이 열려 있다',()=>{
 for(const id of coasts)for(const seed of [0,1,7]){
  const {x,end}=harbor(id,seed),span=spanFor(id)
  for(let z=end;z<20*span;z+=2)for(const dx of [-4,0,4])if(ground(id,seed,x+dx,z)===null)assert.equal(walkingGround(id,seed,x+dx,z),null,`${id} ${seed} ${z}`)
 }
})
test('아마존 강과 얼음섬 피오르는 굽이치며 바다까지 이어진다',()=>{
 for(const [id,mid,ways] of [['amazon',z=>2.75*Math.sin(z*.58),[1,-1]],['ice',z=>1.6*Math.sin(z*.52),[1]]])for(const seed of [0,3])for(const way of ways){
  for(let d=9;d<20;d+=.25)assert.ok(expeditionHeight(id,mid(way*d),way*d,seed)<-.86,`${id} ${seed} ${way*d}`)
 }
})
test('새 해안은 갑자기 꺾이는 절벽 없이 이어진다',()=>{
 for(const id of coasts)for(let x=-18;x<18;x+=.37)for(let z=-18;z<18;z+=.41){
  if(height(id,x,z,1)>-3||coastAt(id,x,z,1).from<1)continue
  const y=expeditionHeight(id,x,z,1)
  for(const [a,b] of [[.1,0],[0,.1]])assert.ok(Math.abs(expeditionHeight(id,x+a,z+b,1)-y)<.42,`${id} ${x} ${z}`)
 }
})
test('새 숲은 첫 숲 뒤에 번호를 받고, 도끼를 들고 다가설 수 있다',()=>{
 for(const id of ids.slice(1)){
  const trees=islandTrees(id,1),first=trees.findIndex(p=>ground(id,1,p.x,p.z)===null)
  assert.ok(first>10&&trees.length-first>=10,id)
  for(const [i,p] of trees.entries())if(i>=first){
   assert.equal(ground(id,1,p.x,p.z),null)
   assert.ok(walkingGround(id,1,p.x,p.z+axeReach)!==null&&!treeBlocked(trees,p.x,p.z+axeReach),id+' '+i)
  }
 }
})
test('해안 바위는 걷는 땅과 뱃길을 막지 않는다',()=>{
 for(const id of coasts){
  const list=coastRocks(id,1),port=harbor(id,1);assert.ok(list.length>30,id)
  for(const p of list){
   if(id!=='moon')assert.equal(walkingGround(id,1,p.x,p.z),null)
   assert.ok(Math.abs(p.x-port.x)>=34||p.z<port.start)
  }
 }
})
test('새 땅 한가운데에서는 낚싯줄이 땅으로 던져지지 않는다',()=>{
 for(const id of coasts.filter(v=>v!=='moon')){
  const span=spanFor(id);let seen=0
  for(let x=-17;x<17;x+=1.3)for(let z=-17;z<17;z+=1.3){
   const c=coastAt(id,x,z,1),y=walkingGround(id,1,x*span,z*span)
   if(y===null||ground(id,1,x*span,z*span)!==null||c.inland<1.5||c.from<1.2)continue
   const spot=waterTarget(id,1,x*span,z*span,0)
   if(spot?.kind==='sea'||spot?.kind==='lake'){const u=x+Math.sin(spot.yaw)*spot.distance/span,v=z+Math.cos(spot.yaw)*spot.distance/span;assert.ok(expeditionHeight(id,u,v,1)<-.8)}
   seen++
  }
  assert.ok(seen>15,id+' '+seen)
 }
})
