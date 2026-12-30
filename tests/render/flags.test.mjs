import test from 'node:test'
import assert from 'node:assert/strict'
import {Group} from 'three'
import {ids,names} from '../../src/world/land/terrain.ts'
import {flagPoles,flagRow} from '../../src/render/harbor-town/flag-row.ts'
import {cloths} from '../../src/render/land/island-flags.ts'
import {walkingGround} from '../../src/world/travel/journey.ts'
import {islandBanner} from '../../src/render/land/island-banner.ts'
test('all nine flags are cut to one size and fly from a fixed hoist',()=>{
 for(const [i,id] of ids.entries()){
  const root=new Group(),tick=islandBanner(root,id,10)
  const flag=root.getObjectByName(names[i])
  const {width,height}=flag.geometry.parameters
  assert.deepEqual([width,height,flag.position.x,flag.parent.position.y],[2.62,2.97,-1.31,2.95])
  const {position:p,uv}=flag.geometry.attributes
  for(const t of [0,1,5]){
   tick(t)
   let moving=false
   for(let j=0;j<p.count;j++){
    if(uv.getX(j)===1){
     assert.ok(Math.abs(p.getX(j)+flag.position.x)<1e-6)
     assert.equal(Math.abs(p.getZ(j)),0)
     assert.ok(Math.abs(p.getY(j)-(uv.getY(j)-.5)*height)<1e-6)
    }else if(Math.abs(p.getZ(j))>.01)moving=true
   }
   assert.ok(moving)
  }
 }
})
test('every other island has its own flag along both sides of the home pier',()=>{
 assert.deepEqual(new Set(flagPoles.map(p=>p.id)),new Set(ids.slice(1)))
 assert.equal(flagPoles.filter(p=>p.side<0).length,4)
 assert.equal(new Set(ids.map(id=>cloths[id].dye)).size,9)
 // The poles stand outside the planks, so the walk down the pier stays open.
 for(const p of flagPoles){assert.ok(Math.abs(p.x)>1.7);for(const x of [-1.4,0,1.4])assert.notEqual(walkingGround('home',0,x,p.z),null)}
 const root=new Group(),tick=flagRow(root),at=root.getObjectByName('island-flags').geometry.attributes.position
 const hem=at.getY(0),before=at.getZ(69);tick(1.3)
 assert.equal(at.getY(0),hem);assert.notEqual(at.getZ(69),before)
 for(let i=0;i<at.count;i++)assert.ok(Math.abs(at.getX(i))>1.9&&at.getY(i)>1.5)
})
