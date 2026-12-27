import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {greenery} from '../../src/render/highland/index.ts'
import {woodland} from '../../src/render/woodland.ts'
import {village} from '../../src/render/village.ts'
import {atelierGeometry} from '../../src/render/atelier.ts'
import {terrainMesh} from '../../src/render/garden-terrain-sample.ts'
import {rise,span} from '../../src/world/harbor.ts'
import {highlandTrees} from '../../src/world/homestead/highland.ts'
import {expressTree} from '../../src/world/homestead/west-express-geometry.js'
import {orchardSites,fruitTrees} from '../../src/world/farming/orchard.ts'
import {sapling} from '../../src/render/farming/fruit-tree.ts'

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
test('all apple trunks meet the triangulated cliff in both station layouts',()=>{
 for(const map of [undefined,expressTree]){
  const hill=new T.Group()
  greenery(hill,undefined,map)
  assert.equal(checkInstances(hill,m=>m.geometry===atelierGeometry('apple')),highlandTrees.length)
 }
})
test('groves, meadows, four home islands and village apples stay planted',()=>{
 const home=new T.Scene(),apples=[]
 home.scale.set(span,rise,span)
 assert.equal(checkInstances(woodland(home)),47*2) // nearby and distant silhouettes
 village(home,apples)
 home.updateMatrixWorld(true)
 assert.equal(apples.length,10)
 for(const g of apples)grounded(g.children[0].geometry,g.children[0].matrixWorld)
})
test('every orchard plot supports each fruit species',()=>{
 for(const kind of fruitTrees.keys()){
  const {trunk}=sapling(kind)
  for(const [x,z] of orchardSites){
   trunk.position.set(x,0,z)
   trunk.updateMatrixWorld(true)
   trunk.traverse(m=>{if(m.isMesh)grounded(m.geometry,m.matrixWorld)})
  }
 }
})
