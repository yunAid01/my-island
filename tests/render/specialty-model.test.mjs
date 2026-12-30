import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {specialtyModel} from '../../src/render/gear-dungeon/specialty-model.ts'
import {islandIds} from '../../src/world/gear-dungeon/gear.ts'
import {craftKinds} from '../../src/world/gear-dungeon/specialty-craft.ts'
test('216 representative models: finite six-side bounds, bottom at ground and bounded triangle/mesh counts',()=>{
 const scene=new T.Scene()
 for(const island of islandIds)for(const kind of craftKinds)for(const tier of [1,5,10]){
  const g=specialtyModel(scene,{island,kind,tier}),b=new T.Box3().setFromObject(g)
  assert.ok(Math.abs(b.min.y)<.001,[island,kind,tier,b.min.y].join(' '))
  assert.ok([...b.min,...b.max].every(Number.isFinite));assert.ok(b.max.y>.4&&b.max.y<5)
  let triangles=0,draws=0
  g.traverse(o=>{if(o instanceof T.Mesh){draws++;triangles+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3*(o instanceof T.InstancedMesh?o.count:1)}})
  assert.ok(draws>0&&draws<70);assert.ok(triangles<55000,[island,kind,tier,triangles].join(' '))
  const center=b.getCenter(new T.Vector3())
  for(const axis of [new T.Vector3(1,0,0),new T.Vector3(-1,0,0),new T.Vector3(0,1,0),new T.Vector3(0,-1,0),new T.Vector3(0,0,1),new T.Vector3(0,0,-1)]){
   const camera=new T.OrthographicCamera(-6,6,6,-6,.1,40);camera.position.copy(center).addScaledVector(axis,15);if(axis.y)camera.up.set(0,0,-axis.y)
   camera.lookAt(center);camera.updateMatrixWorld()
   for(const x of [b.min.x,b.max.x])for(const y of [b.min.y,b.max.y])for(const z of [b.min.z,b.max.z]){
    const p=new T.Vector3(x,y,z).project(camera);assert.ok(Math.abs(p.x)<=1&&Math.abs(p.y)<=1&&Math.abs(p.z)<=1)
   }
  }
  scene.remove(g)
 }
})
