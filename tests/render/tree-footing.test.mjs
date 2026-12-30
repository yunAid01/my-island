import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {woodland} from '../../src/render/plants/woodland.ts'
import {terrainMesh} from '../../src/render/land/garden-terrain-sample.ts'
import {homeTrees} from '../../src/world/timber/home-trees.ts'
import {selectWestStation} from '../../src/world/homestead/station-layout.ts'
import {fruitTree} from '../../src/render/trees/fruits.ts'
import {rise,span} from '../../src/world/harbor/harbor.ts'
import {orchardSites,fruitTrees} from '../../src/world/farming/orchard.ts'

const sample=terrainMesh(false)
function grounded(geometry,world){
 const points=geometry.attributes.position
 geometry.computeBoundingBox()
 let gap=-Infinity
 for(let i=0;i<points.count;i++){
  if(points.getY(i)>geometry.boundingBox.min.y+.001)continue
  const v=new T.Vector3().fromBufferAttribute(points,i).applyMatrix4(world)
  gap=Math.max(gap,v.y-sample(v.x,v.z))
 }
 const center=new T.Vector3().setFromMatrixPosition(world)
 assert.ok(Number.isFinite(gap)&&gap<=.002,`root at ${center.x},${center.z} floats by ${gap}m`)
}
function checkInstances(root,filter=()=>true){
 root.updateWorldMatrix(true,true)
 let count=0
 root.traverse(m=>{
  if(!m.isInstancedMesh||!filter(m))return
  for(let i=0;i<m.count;i++){
   const matrix=new T.Matrix4()
   m.getMatrixAt(i,matrix)
   grounded(m.geometry,matrix.premultiply(m.matrixWorld))
   count++
  }
 })
 return count
}
test('every tree of the island meets its ground in both station layouts',()=>{
 for(const west of [false,true]){
  selectWestStation(west)
  const home=new T.Scene();home.scale.set(span,rise,span)
  const potted=homeTrees().filter(t=>t.lift).length
  // Counted near and far. Palms in planters stand on their earth instead.
  assert.equal(checkInstances(woodland(home),m=>{const batch=m.name==='distant-tree'?m.parent:m;return batch.visible&&!batch.name.startsWith('palm')}),(homeTrees().length-potted)*2)
 }
 selectWestStation(false)
})
test('every orchard plot supports each fruit species',()=>{
 const at=new T.Matrix4()
 for(const kind of fruitTrees.keys())for(const [x,z] of orchardSites)grounded(fruitTree(kind).bare,at.makeTranslation(x,0,z))
})
