import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {place,owner} from '../../tools/atelier/dankook/viewer/placement.js'

test('campus walk rays hit repeated tree trunks in each cell, without turning ground into walls',()=>{
 const scene=new T.Scene(),root=new T.Group(),floor=[],solid=[]
 const geometry=new T.BoxGeometry(1,4,1),material=new T.MeshBasicMaterial()
 root.position.x=14
 for(const [x,name] of [[0,'cherry'],[2,'cherry'],[300,'cherry'],[-4,'campus-ground'],[-8,'campus-ground']]){
  const mesh=new T.Mesh(geometry,material)
  mesh.name=name
  mesh.position.x=x
  root.add(mesh)
 }
 place(root,{scene,solid,floor,dress(){},lamps:[]})
 scene.updateMatrixWorld(true)
 assert.equal(solid.length,2)
 assert.ok(solid.every(m=>m.isInstancedMesh))
 const ray=new T.Raycaster(new T.Vector3(),new T.Vector3(0,0,-1),0,.8)
 for(const x of [14,16,314]){
  ray.ray.origin.set(x,1.6,1)
  assert.ok(ray.intersectObjects(solid).length)
  assert.equal(ray.intersectObjects(floor).length,0)
 }
 for(const x of [6,10]){
  ray.ray.origin.set(x,1.6,1)
  assert.equal(ray.intersectObjects(solid).length,0)
  assert.ok(ray.intersectObjects(floor).length)
 }
 geometry.dispose();material.dispose()
})

test('park roads, fixed obstacles and animated rides keep separate walk and tap targets',()=>{
 const scene=new T.Scene(),root=new T.Group(),solid=[],floor=[],riding=[]
 const geometry=new T.BoxGeometry(1,4,1),material=new T.MeshBasicMaterial()
 for(const [x,name] of ['pine','oak','road-a','road-b','rotor-a','rotor-b'].entries()){
  const tree=new T.Mesh(geometry,material)
  tree.name=name;tree.position.x=x*2;root.add(tree)
 }
 place(root,{scene,solid,floor,dress(){},lamps:[],park:{moves:/^rotor/,riding}})
 scene.updateMatrixWorld(true)
 assert.deepEqual([solid.length,floor.length,riding.length],[1,1,1])
 assert.equal(riding[0].list.length,2)
 const ray=new T.Raycaster(new T.Vector3(2,1.6,1),new T.Vector3(0,0,-1),0,.8)
 const hit=ray.intersectObjects(solid)[0]
 assert.ok(hit)
 assert.equal(owner(hit.object,hit.instanceId),'oak')
 assert.equal(owner(riding[0].mesh,1),'rotor-b')
 ray.ray.origin.x=6
 assert.equal(ray.intersectObjects(solid).length,0)
 assert.ok(ray.intersectObjects(floor).length)
 geometry.dispose();material.dispose()
})
