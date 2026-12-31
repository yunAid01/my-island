import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Group,Mesh,Vector3} from 'three'
import {hillPark} from '../../src/render/highland/park/index.ts'
import {rise,span} from '../../src/world/harbor/harbor.ts'
test('the park bakes into few light meshes that stand on the lawn',()=>{
 const home=new Group();home.scale.set(span,rise,span)
 const park=hillPark(home),root=home.getObjectByName('hill-park');home.updateMatrixWorld(true)
 let meshes=0,triangles=0
 root.traverse(o=>{if(o instanceof Mesh){meshes++;const g=o.geometry;triangles+=(g.index?.count??g.attributes.position.count)/3*(o.isInstancedMesh?o.count:1);for(const v of g.attributes.position.array)assert.ok(Number.isFinite(v))}})
 assert.ok(meshes<=23&&triangles<122000,meshes+'/'+triangles)
 const box=new Box3().setFromObject(root.getObjectByName('hill-park-wood'))
 assert.ok(box.min.y>6.6&&box.min.y<6.9&&box.max.y<12)
 for(const s of park.swings){const p=s.getWorldPosition(new Vector3());assert.ok(p.y>9.2&&p.y<9.5)}
 assert.equal(park.swings.length,4)
 park.tick(1,{x:-20,z:-112});assert.ok(root.visible)
 park.tick(1,{x:60,z:110});assert.ok(!root.visible)
})
