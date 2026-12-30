import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Scene,Raycaster,Vector3} from 'three'
import {cottageShell} from '../../src/render/residents/home/cottage-shell.ts'
import {cottageSize} from '../../src/world/residents/home/cottage-plan.ts'
import {roomLayout} from '../../src/render/room/room-layout.ts'
import {housePlan} from '../../src/world/homes/house-plan.ts'
import {exitRunner} from '../../src/render/draw/exit-runner.ts'
import {interior,interiorKeys,entrance,atDoor} from '../../src/world/shops/shop-interiors.ts'

function check(root,front){
 root.updateMatrixWorld(true)
 const mat=root.getObjectByName('exit-runner')
 assert.ok(mat)
 const bounds=new Box3().setFromObject(mat)
 assert.ok(bounds.min.z<front-.65&&bounds.max.z>front+.25&&bounds.max.z<front+.6)
 assert.ok(bounds.max.y>.04&&bounds.max.y<.14)
 const surface=new Raycaster(new Vector3(0,1,front+.1),new Vector3(0,-1,0)).intersectObject(mat)[0]
 assert.ok(surface&&surface.point.y>.04)
}
test('a supported threshold projects just beyond the open edge of every room',()=>{
 for(const theme of ['min','park-pup','kang']){
  const scene=new Scene()
  cottageShell(scene,theme)
  check(scene,cottageSize.depth/2)
 }
 for(let level=0;level<=3;level++)for(let room=0;room<=level;room++){
  const plan=housePlan(level,room)
  check(roomLayout(plan).root,plan.depth/2)
 }
})
test('storefronts share one exit shape and keep the interaction near the inside edge',()=>{
 for(const key of interiorKeys){
  const {z}=interior(key),scene=new Scene()
  scene.add(exitRunner(z))
  check(scene,z)
  assert.ok(atDoor(key,0,z-.65)&&atDoor(key,0,entrance(key).z))
 }
})
