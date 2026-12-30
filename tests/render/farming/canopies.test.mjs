import assert from 'node:assert/strict'
import test from 'node:test'
import * as T from 'three'
import {atelierMesh} from '../../../src/render/atelier/atelier.ts'
import {fruitTree,fruitTreeCount} from '../../../src/render/trees/fruits.ts'
import {fruitTrees} from '../../../src/world/shops/provisions.ts'
import {orchardView} from '../../../src/render/farming/orchard-view.ts'

function validate(geo,max){
 const {position:p,normal:n,color,plantPart}=geo.attributes
 assert.ok(plantPart,'separate the bark, foliage and harvest surfaces')
 assert.equal(p.count,plantPart.count)
 assert.ok(geo.index.count<=max*3)
 for(const array of [p,n,color])assert.ok(array.array.every(Number.isFinite))
 for(let i=0;i<p.count;i++)assert.ok(Math.abs(Math.hypot(n.getX(i),n.getY(i),n.getZ(i))-1)<.016)
 return new Set(Array.from(geo.index.array,i=>plantPart.getX(i)))
}

test('eight kinds of fruit tree, each its own shape, keep bark and leaves when picked',()=>{
 assert.equal(fruitTreeCount,fruitTrees.length)
 const shapes=new Set()
 for(const kind of fruitTrees.keys()){
  const {full,bare,fruit}=fruitTree(kind),{position:p,plantPart}=full.attributes,sides=new Set()
  const before=validate(full,5400),after=validate(bare,5400)
  assert.ok([0,1,2,3].every(part=>before.has(part)))
  assert.ok(after.has(0)&&after.has(2)&&!after.has(3)&&bare.attributes.position===p)
  assert.deepEqual([...validate(fruit,2800)],[3])
  for(const i of fruit.index.array)sides.add([p.getX(i)>0,p.getZ(i)>0].join())
  assert.equal(sides.size,4,'fruit on every side')
  assert.ok(plantPart.count<6000);assert.equal(fruitTree(kind).full,full)
  shapes.add(p.array.slice(0,3000).join())
 }
 assert.equal(shapes.size,fruitTrees.length)
})
test('each orchard tree is one draw in the shared finish and swaps to its picked shape',()=>{
 const scene=new T.Scene(),draw=orchardView(scene),trees=[0,1,2,0].map(kind=>({kind,ready:0,grown:0,felled:false}))
 draw({trees},1)
 const at=i=>scene.getObjectByName('orchard-tree-'+i)
 for(const i of [0,1,2,3]){assert.equal(at(i).material,atelierMesh('cherry').material);assert.equal(at(i).geometry,fruitTree(trees[i].kind).full)}
 trees[0].ready=10;draw({trees},3)
 assert.equal(at(0).geometry,fruitTree(0).bare);assert.equal(at(3).geometry,fruitTree(0).full)
})
