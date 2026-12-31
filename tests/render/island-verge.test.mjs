import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {islandVerge3d} from '../../src/render/land/island-verge.ts'
import {vergePlant} from '../../src/render/land/verge-plants.ts'
import {footing} from '../../src/render/land/footing.ts'
import {basalt,boulderGeometry,lunarHalt,pyramid} from '../../src/render/land/island-monuments.ts'
import {span} from '../../src/world/harbor/harbor.ts'
import {spanFor} from '../../src/world/land/scale.ts'
import {stillGround} from '../../src/world/travel/journey.ts'
import {islandVerge} from '../../src/world/land/island-verge.ts'

const islands=['lava','sky','ice','amazon','deep','desert','squirrel','moon']
test('each island grows five plants of its own within the small-prop budget',()=>{
 const seen=new Set()
 for(const id of islands)for(let kind=0;kind<5;kind++){
  const g=vergePlant(id,kind),n=g.attributes.position.count
  assert.ok(g.index.count/3<=900,id+kind+' '+g.index.count/3)
  for(const v of g.attributes.position.array)assert.ok(Number.isFinite(v))
  g.computeBoundingBox()
  assert.ok(g.boundingBox.max.y<1.1&&g.boundingBox.min.y>-.2,id+kind)
  seen.add(n+':'+g.attributes.color.array.slice(0,30).join())
 }
 assert.equal(seen.size,40)
})
test('plants and kerbs rest on the drawn ground, and a tilled bed clears only its own soil',()=>{
 for(const id of ['amazon','sky','desert']){
  const root=new T.Group(),verge=islandVerge3d(root,id,0),floor=footing(id,0),node=root.getObjectByName('island-verge')
  const at=new T.Matrix4(),grass=node.children.find(m=>m.name==='verge-0')
  const triangles=node.children.reduce((n,m)=>n+m.count*m.geometry.index.count/3,0)
  assert.ok(triangles<90000,id+' aggregate verge triangles '+triangles)
  for(const mesh of node.children){
   assert.ok(mesh.userData.owned&&mesh.count>0)
   if(mesh.name==='coast-rocks')continue // half sunk in the shallows, checked with the coast
   for(let i=0;i<mesh.count;i+=17){
    mesh.getMatrixAt(i,at)
    const {12:x,13:y,14:z}=at.elements
    assert.ok(Math.abs(y-floor(x,z))<.05)
   }
  }
  const p=islandVerge(id,0).find(p=>p.kind===0)
  verge.clear([p]);grass.getMatrixAt(0,at);assert.equal(at.elements[0],0)
  verge.clear([]);grass.getMatrixAt(0,at);assert.notEqual(at.determinant(),0)
 }
})
test('drawn footing stays with the walking height on open ground',()=>{
 for(const id of ['desert','ice']){
  const floor=footing(id,0)
  for(const p of islandVerge(id,0).filter((_,i)=>i%31===0))assert.ok(Math.abs(floor(p.x,p.z)-stillGround(id,0,p.x,p.z))<.35)
 }
})
test('the pyramid keeps the square that walkers already avoid, and monuments are sound',()=>{
 const g=new T.Group();pyramid(g,4);g.updateWorldMatrix(true,true)
 const b=new T.Box3().setFromObject(g),half=2+.12*span/spanFor('desert')
 assert.ok(b.max.x<=half&&b.min.x>=-half&&b.max.z<=half&&b.min.z>=-half,JSON.stringify(b))
 const other=new T.Group();basalt(other,0,0,0,.4,1.4,2);lunarHalt(other)
 other.traverse(o=>{if(o.isMesh)for(const v of o.geometry.attributes.position.array)assert.ok(Number.isFinite(v))})
 assert.equal(boulderGeometry(),boulderGeometry())
})
