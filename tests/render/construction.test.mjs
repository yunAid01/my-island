import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {batch,box,group} from '../../src/render/toys.ts'
import {assemble,buildingSite,constructionDuration,frameConstruction} from '../../src/render/construction.ts'

test('permanent pieces land from bottom to top and restore the exact batched house',()=>{
 const house=group(new T.Scene())
 box(house,0x884422,0,.15,0,4,.3,4)
 box(house,0x884422,0,2,0,4,3.4,4)
 box(house,0xff4422,0,4,0,5,.6,5)
 batch(house)
 const original=house.children.map(m=>m.instanceMatrix.array.slice())
 const size=i=>{
  const matrix=new T.Matrix4()
  house.children[i].getMatrixAt(0,matrix)
  return matrix.getMaxScaleOnAxis()
 }
 assemble(house,.42)
 assert.equal(size(0),4)
 assert.ok(size(1)<.01)
 assemble(house,.95)
 assert.ok(size(1)>1)
 assemble(house,1)
 house.children.forEach((m,i)=>assert.deepEqual(m.instanceMatrix.array,original[i]))
})

test('reusable build site puts up scaffold, hoists planks, fits rafters, then clears away',()=>{
 const world=new T.Scene()
 const show=buildingSite(world)
 const visible=name=>world.getObjectByName(name).visible
 const site=world.getObjectByName('construction')
 show(.6)
 assert.ok(site.visible)
 assert.ok(!visible('rafters'))
 show(3.2)
 assert.ok(visible('rafters')&&visible('scaffold'))
 const load=world.getObjectByName('lift')
 const y=load.position.y
 show(4.3)
 assert.ok(load.position.y>y)
 const count=site.children.length
 show(constructionDuration-.1)
 assert.ok(!visible('rafters')&&!visible('scaffold'))
 show(constructionDuration)
 assert.ok(!site.visible)
 show(1)
 assert.equal(site.children.length,count)
})

test('camera fits a tall house on narrow and wide screens and returns to the player',()=>{
 for(const aspect of [.46,1.66]){
  const camera=new T.PerspectiveCamera(43,aspect,.1,360)
  const target=new T.Vector3(0,1.26,4.91)
  const eye=new T.Vector3(0,9,18)
  for(const t of [0,1.1,3,5.35,constructionDuration]){
   camera.position.copy(eye)
   const aim=frameConstruction(camera,target,t,aspect)
   if(t===0||t===constructionDuration){
    assert.ok(eye.equals(camera.position)&&aim.equals(target))
    continue
   }
   camera.lookAt(aim)
   camera.updateMatrixWorld()
   for(const point of [[-5,0,4],[5,0,4],[0,8,4],[-2.2,9.9,-.8]]){
    const ndc=new T.Vector3(...point).project(camera)
    assert.ok(Math.abs(ndc.x)<1&&Math.abs(ndc.y)<1)
   }
  }
  assert.deepEqual(target.toArray(),[0,1.26,4.91])
 }
})
