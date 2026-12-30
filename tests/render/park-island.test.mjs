import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Scene,Vector3,Matrix4} from 'three'
import {parkIsland} from '../../src/render/park/park-island.ts'

import {parkPaving} from '../../src/render/park/park-paths.ts'
const scene=new Scene()
const park=parkIsland(scene)
const find=name=>scene.getObjectByName('park-'+name)

test('five shared tree silhouettes keep crowns clear, pivot at saw height, drop timber and grow back',()=>{
 const trees=[]
 scene.traverse(m=>{if(m.userData.woodlot!==undefined)trees.push(m)})
 assert.ok(trees.length>=10)
 assert.equal(new Set(trees.map(t=>t.geometry)).size,5)
 for(const tree of trees){
  tree.updateWorldMatrix(true,false)
  const b=new Box3().setFromObject(tree,true)
  assert.ok(b.max.y>2.25&&b.min.y<=0)
  assert.ok(b.max.x< -18||b.min.x>18||b.max.z< -14||b.min.z>14,tree.name)
 }
 const cuts=trees.map(()=>0),now=5000,first=trees[0],i=first.userData.woodlot
 cuts[i]=now+3600000
 park.timber(cuts,i,.87,now)
 const visible=(name)=>{let n=0;scene.traverseVisible(m=>{if(m.name===name)n+=m.count});return n}
 assert.equal(visible('orchard-stumps'),0)
 park.timber(cuts,i,1.31,now)
 assert.equal(visible('orchard-stumps'),1)
 assert.equal(visible('orchard-timber'),3)
 park.timber(cuts,-1,0,now+3599999)
 assert.equal(visible('orchard-stumps'),1)
 park.timber(cuts,-1,0,now+3600000)
 assert.equal(visible('orchard-stumps'),0)
 first.updateWorldMatrix(true,false)
 assert.ok(new Box3().setFromObject(first).max.y>2.25)
})

test('the entrance faces the pier and no scenery obstructs the walkable plaza or ride pads',()=>{
 for(const x of [-18,18])for(const z of [-14,14])assert.ok(parkPaving(x,z)<0,'the square is paved to its corners')
 const dock=new Box3().setFromObject(find('pier'))
 assert.ok(dock.containsPoint(new Vector3(0,0,16)))
 assert.ok(dock.min.z>14&&dock.max.z>20)
 const p=new Vector3(),matrix=new Matrix4()
 for(const m of find('island').children){
  if(!m.isMesh||m===find('promenade'))continue
  const attr=m.geometry.getAttribute('position')
  for(let i=0;i<(m.isInstancedMesh?m.count:1);i++){
   if(m.isInstancedMesh)m.getMatrixAt(i,matrix)
   else matrix.identity()
   for(let j=0;j<attr.count;j++){
    p.fromBufferAttribute(attr,j).applyMatrix4(matrix)
    if(p.y<=0)continue
    assert.ok(Math.abs(p.x)>18||Math.abs(p.z)>14,m.name)
    for(const x of [-14,14])for(const z of [-6,7])
     assert.ok((p.x-x)**2+(p.z-z)**2>25,m.name)
   }
  }
 }
})
test('the bunting and water move without accumulating drift or adding meshes',()=>{
 const root=find('island')
 const banner=find('bunting').geometry.getAttribute('position')
 const sample=t=>{
  park.tick(t)
  return [banner.getZ(12),...find('ripples').position.toArray()]
 }
 const start=sample(0)
 assert.notDeepEqual(sample(1),start)
 assert.deepEqual(sample(0),start)
 assert.ok(root.children.length<=16)
 for(const key of ['ticket-booth','popcorn-cart','lanterns','fair-lights','fir','marigold','starcup','sea','shore'])
  assert.ok(find(key))
 for(const m of root.children)assert.ok(m.geometry.getAttribute('position').array.every(Number.isFinite))
})

test('the grass has a deterministic painted surface and the square keeps a flush compass',()=>{
 const grass=find('meadow-surface'),walk=find('promenade')
 assert.ok(grass&&walk)
 const colors=grass.geometry.getAttribute('color')
 assert.ok(new Set(colors.array).size>12)
 assert.ok(new Box3().setFromObject(grass).max.y<0)
 assert.ok(new Box3().setFromObject(walk).max.y<=0)
 assert.equal(grass.castShadow,false)
})