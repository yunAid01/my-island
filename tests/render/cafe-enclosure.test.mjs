import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {joiner} from '../../src/render/parts/house-kit.ts'
import {cafeEnclosure} from '../../src/render/homes/cafe-enclosure.ts'
import {atStore,shops,storeBlocked} from '../../src/world/plaza/high-street.ts'
import {entrance,interiorClear} from '../../src/world/shops/shop-interiors.ts'

test('cafe has a closed door, opaque lower side walls, real glazed upper windows and an unchanged accessible entrance',()=>{
 const root=new T.Group(),k=joiner(41)
 cafeEnclosure(k,root,1.95)
 root.add(k.bake('cafe-wall-test'));root.updateMatrixWorld(true)
 const wall=root.getObjectByName('cafe-wall-test'),pane=root.getObjectByName('cafe-glazing')
 const bounds=new T.Box3().setFromObject(root,true)
 assert.ok(bounds.min.x>-2.28&&bounds.max.x<2.28&&bounds.max.z<1.83)
 const ray=new T.Raycaster()
 for(const [x,y] of [[0,.75],[-1.22,.75],[1.22,.75]]){
  ray.set(new T.Vector3(x,y,3),new T.Vector3(0,0,-1))
  assert.ok(ray.intersectObject(wall).length,'front door/wall missing')
 }
 for(const x of [-1.22,1.22]){
  ray.set(new T.Vector3(x+.1,1.77,3),new T.Vector3(0,0,-1))
  assert.ok(ray.intersectObject(pane).length,'window missing')
 }
 assert.equal(pane.geometry.index.count/3,10,'five panes in one batch')
 assert.equal(pane.material.transparent,true);assert.equal(pane.material.forceSinglePass,true)
 const s=shops[0]
 assert.equal(storeBlocked(s.x,s.z),true)
 assert.equal(storeBlocked(s.door.x,s.door.z),false)
 assert.equal(atStore(s.door.x,s.door.z),s)
 assert.equal(interiorClear('cafe',entrance('cafe').x,entrance('cafe').z),true)
})
