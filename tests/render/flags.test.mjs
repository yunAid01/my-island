import test from 'node:test'
import assert from 'node:assert/strict'
import {Group} from 'three'
import {ids,names} from '../../src/world/terrain.ts'
import {islandBanner} from '../../src/render/island-banner.ts'
test('home keeps original dimensions, eight flags fly at 3:2 with a fixed hoist',()=>{
 for(const [i,id] of ids.entries()){
  const root=new Group(),tick=islandBanner(root,id,10,0)
  const flag=root.getObjectByName(names[i])
  const {width,height}=flag.geometry.parameters
  if(id==='home')assert.deepEqual([width,height,flag.position.x,flag.parent.position.y],[2.62,2.97,-1.31,2.95])
  else assert.equal(width/height,1.5)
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
