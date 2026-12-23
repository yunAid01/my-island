import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Scene,Vector3,Matrix4} from 'three'
import {parkIsland} from '../../src/render/park-island.ts'

const scene=new Scene()
const park=parkIsland(scene)
const find=name=>scene.getObjectByName('park-'+name)

test('the entrance faces the pier and no scenery obstructs the walkable plaza or ride pads',()=>{
 const plaza=new Box3().setFromObject(find('promenade'))
 for(const x of [-18,18])for(const z of [-14,14]){
  assert.ok(plaza.containsPoint(new Vector3(x,-.02,z)))
 }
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
