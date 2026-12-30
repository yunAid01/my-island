import assert from 'node:assert/strict'
import test from 'node:test'
import * as T from 'three'
import {tallShip} from '../../src/render/harbor-town/tall-ship.ts'
import {waveTallShip} from '../../src/render/harbor-town/tall-ship-cloth.ts'
test('old harbor sculpture remains in bounds, only two material batches, finite geometry',()=>{
 const root=tallShip(new T.Group()),meshes=root.children
 assert.equal(root.scale.x,2.35);assert.equal(meshes.length,2)
 const bounds=new T.Box3().setFromObject(root)
 assert(bounds.min.y< -1.28&&bounds.min.y> -1.32)
 assert(bounds.max.y>11.6&&bounds.max.y<11.7)
 assert(bounds.min.z> -7.96&&bounds.max.z<9.88)
 const count=meshes.reduce((n,m)=>n+m.geometry.attributes.position.count/3,0)
 assert(count<43000&&count>35000)
 for(const mesh of meshes)for(const p of mesh.geometry.attributes.position.array)assert(Number.isFinite(p))
})
test('cloth flexes gently while exact pinned borders and static hull remain unchanged',()=>{
 const root=tallShip(new T.Group()),mesh=root.getObjectByName('tall-ship'),sail=root.getObjectByName('tall-ship-cloth')
 const hull=mesh.geometry.attributes.position.array.slice(),p=sail.geometry.attributes.position,base=p.array.slice()
 waveTallShip(root,1);const moved=p.array.slice()
 assert.deepEqual(mesh.geometry.attributes.position.array,hull)
 let pinned=0,flexed=0,max=0
 for(let i=0;i<base.length;i+=3){
  const d=Math.hypot(base[i]-moved[i],base[i+1]-moved[i+1],base[i+2]-moved[i+2]);max=Math.max(max,d)
  if(d<1e-6)pinned++;else flexed++
 }
 assert(pinned>100&&flexed>100);assert(max<.05)
 waveTallShip(root,1.01);assert.deepEqual(p.array,moved)
 waveTallShip(root,2);assert.notDeepEqual(p.array,moved)
})
