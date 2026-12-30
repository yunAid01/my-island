import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Vector3} from 'three'
import {catalog} from '../../../src/world/wardrobe/bag.ts'
import {fish} from '../../../src/world/fishing/catalog/fishing.ts'
import {fishStage,sideView} from '../../../src/render/fishing/catalog/fish-stage.ts'

test('catalog portraits fit the actual silhouette of every specimen in the preview frame',()=>{
 const stage=fishStage(),seen=new Set()
 const rows=catalog({},[{}],'guide')
 for(const row of rows){
  const pose=sideView(row.f)
  stage.pose(row,false,4,...pose)
  assert.ok(stage.scene.overrideMaterial?.isMeshBasicMaterial)
  stage.frame(280,160,140,80,260,142)
  const {body,camera}=stage
  body.updateMatrixWorld(true)
  camera.updateMatrixWorld()
  const bounds=new Box3(),p=new Vector3()
  body.traverseVisible(part=>{
   if(!part.isMesh)return
   const points=part.geometry.attributes.position
   for(let i=0;i<points.count;i++)
    bounds.expandByPoint(p.fromBufferAttribute(points,i).applyMatrix4(part.matrixWorld).project(camera))
  })
  assert.ok(bounds.min.x>=-1&&bounds.max.x<=1&&bounds.min.y>=-1&&bounds.max.y<=1,row.f.name)
  assert.ok(Math.max(bounds.max.x-bounds.min.x,bounds.max.y-bounds.min.y)>1.4,row.f.name)
  seen.add(body.getObjectByName('specimen-skin').material.map)
 }
 assert.equal(seen.size,fish.length)
 stage.dispose()
 assert.equal(stage.body.children.length,0)
})

test('study uses the shared model, animated fins and correct discovery state on a donated fish',()=>{
 const stage=fishStage(),f=fish[0]
 const row=catalog({},[{[f.name]:{count:0,best:22,total:1,donated:true}}],'guide')[0]
 stage.pose(row,false,4,...sideView(f))
 assert.ok(stage.scene.overrideMaterial)
 const skin=stage.body.getObjectByName('specimen-skin')
 assert.ok(skin.material.map.image.width>=192,'individual scales remain visible in close-up')
 const tail=stage.body.getObjectByName('caudal-fin')
 const initial=tail.quaternion.clone()
 stage.pose(row,true,4.19,.3,.65)
 assert.equal(stage.scene.overrideMaterial,null)
 assert.equal(stage.body.getObjectByName('specimen-skin'),skin)
 assert.ok(stage.body.getObjectByName('median-fins'))
 assert.ok(initial.angleTo(tail.quaternion)>.01)
 stage.frame(1280,800,320,400,450,350)
 stage.camera.updateMatrixWorld()
 const center=new Vector3().project(stage.camera)
 assert.ok(Math.abs(center.x+.5)<1e-5&&Math.abs(center.y)<1e-5)
 stage.dispose()
})
