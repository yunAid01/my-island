import test from 'node:test'
import assert from 'node:assert/strict'
import {ground} from '../src/world/travel/journey.ts'
import {settlement} from '../src/world/land/settlement.ts'
import {starterYard,validYard,changeYard,yardCell,cellAt,blocksYard,recipes} from '../src/world/homes/yard.ts'

test('three gifts are ready and moving or returning furniture never costs more',()=>{
 const yard=starterYard(),home=settlement(null)
 assert.equal(yard.filter(v=>v==='bag').length,3)
 assert.deepEqual(changeYard(yard,home,0,[1,2,0]),'')
 assert.deepEqual(changeYard(yard,home,0,[1,2,3]),'')
 assert.deepEqual(changeYard(yard,home,0,[7,1,2]),'')
 assert.deepEqual(yard[0],[7,1,2])
 assert.equal(home.miles,130)
 assert.equal(changeYard(yard,home,0,'bag'),'')
 assert.deepEqual(yard,starterYard())
 assert.equal(validYard(yard),true)
})
test('crafting validates first, charges once and keeps a fixed inventory',()=>{
 const yard=starterYard(),home=settlement(null)
 const i=recipes.findIndex(r=>r.wood>0&&r.miles>0)
 assert.ok(i>=3)
 assert.ok(changeYard(yard,home,i,[7,1,0]))
 assert.equal(home.miles,130)
 home.wood=9
 const before=structuredClone({yard,home})
 for(const cell of [[4,0,0],[-1,1,0],[8,4,0],[1,1,4],[0,0.5,0],'bag']){
  assert.ok(changeYard(yard,home,i,cell))
  assert.deepEqual({yard,home},before)
 }
 assert.ok(changeYard(yard,home,90,[0,0,0]))
 assert.equal(changeYard(yard,home,0,[0,0,0]),'')
 assert.ok(changeYard(yard,home,i,[0,0,2]))
 assert.deepEqual(home,before.home)
 assert.equal(changeYard(yard,home,i,[3,3,1]),'')
 assert.equal(changeYard(yard,home,i,'bag'),'')
 assert.equal(changeYard(yard,home,i,[0,2,1]),'')
 assert.equal(home.wood,9-recipes[i].wood)
 assert.equal(home.miles,130-recipes[i].miles)
 const noMiles={miles:0,wood:7}
 assert.ok(changeYard(starterYard(),noMiles,i,[1,1,2]))
 assert.deepEqual(noMiles,{miles:0,wood:7})
})
test('both houses have 32 flat planting spots, a clear entrance and no shared obstacle',()=>{
 for(const owner of [0,1]){
  const y=starterYard()
  for(let c=0;c<9;c++)for(let r=0;r<4;r++){
   const {x,z}=yardCell(owner,c,r)
   assert.deepEqual(cellAt(owner,x,z),[c,r])
   for(const u of [-.85,0,.85])for(const v of [-.85,0,.85])assert.equal(ground('home',0,x+u,z+v),0)
   if(c===4)continue
   y[0]=[c,r,0]
   assert.ok(blocksYard(y,owner,x,z))
   assert.ok(!blocksYard(y,1-owner,x,z))
   assert.ok(!blocksYard(y,owner,yardCell(owner,4,r).x,z))
  }
  assert.equal(cellAt(owner,0,0),null)
 }
})

test('decorative spawns stay out of the yard and the last path segment follows the reserved column',async()=>{
 const {habitat}=await import('../src/world/land/biome.ts')
 const {homeRoads,doorPaths}=await import('../src/world/homestead/roads.ts')
 const points=habitat('home',0)
 for(const role of [0,1]){
  const {x,z}=yardCell(role,4,1.5)
  for(const p of points)assert.ok(Math.abs(p.x-x)>=8.75||Math.abs(p.z-z)>=4.4,p.kind)
  assert.ok(homeRoads[role].length>2&&doorPaths[role].some(([u])=>Math.abs(u-x)<1),'the path to the door uses the open column')
 }
})
