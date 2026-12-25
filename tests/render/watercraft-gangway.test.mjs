import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene,Group,Raycaster,Vector3} from 'three'
import {clubGangwayModel} from '../../src/render/watercraft-gangway.ts'
import {clubGangway,clubElbow,clubDock,clubWalkGround} from '../../src/world/watercraft-site.ts'
import {tideLine} from '../../src/world/marina.ts'
test('visible gangway plank tops coincide with dry walking heights, including the elbow',()=>{
 const scene=new Scene(),parent=new Group()
 scene.add(parent);parent.position.y=tideLine
 const model=clubGangwayModel(parent)
 scene.updateMatrixWorld(true)
 const ray=new Raycaster(),points=[]
 for(let z=clubGangway.back+.2;z<clubGangway.front-.1;z+=.25)points.push([(clubGangway.left+clubGangway.right)/2,z])
 for(let x=clubElbow.left+.2;x<clubGangway.left-.1;x+=.25)points.push([x,clubDock.z])
 for(const [x,z] of points){
  ray.set(new Vector3(x,10,z),new Vector3(0,-1,0))
  const hits=ray.intersectObject(model,true)
  assert.ok(hits.length,'visible floor at '+x+','+z)
  assert.ok(Math.abs(hits[0].point.y-clubWalkGround(x,z))<.09,'matching floor at '+x+','+z)
 }
})
