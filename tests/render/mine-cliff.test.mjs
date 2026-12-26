import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {mineCrag} from '../../src/render/town-fronts/mine-crag.ts'
import {ravine} from '../../src/render/home-ravine.ts'
import {town,townBlocked,townDoor,nearTown} from '../../src/world/new-town.ts'
import {walkingGround} from '../../src/world/journey.ts'
import {span,rise} from '../../src/world/harbor.ts'

test('mine roof connects to the surveyed waterfall banks without moving the entrance or blocking the existing passage',()=>{
 const s=town.mine,world=new T.Group(),banks=new T.Group();banks.scale.set(span,rise,span)
 ravine(banks);world.add(banks)
 const rock=mineCrag();rock.position.set(s.x,0,s.z);world.add(rock);world.updateMatrixWorld(true)
 const stone=banks.getObjectByName('falls-banks'),upper=new T.Raycaster(),lower=new T.Raycaster()
 let contact=0
 for(let z=-57;z< -53;z+=.5)for(let x=8;x<=13;x+=.5){
  upper.set(new T.Vector3(x,20,z),new T.Vector3(0,-1,0))
  lower.set(new T.Vector3(x,-1,z),new T.Vector3(0,1,0))
  const bank=upper.intersectObject(stone)[0],roof=lower.intersectObject(rock)[0]
  if(bank&&roof&&bank.point.y>roof.point.y+.1)contact++
 }
 assert.ok(contact>=8,'both masses meet across several survey points')
 const p=new T.Vector3(),positions=rock.geometry.attributes.position
 for(let i=0;i<positions.count;i++){
  p.fromBufferAttribute(positions,i).applyMatrix4(rock.matrixWorld)
  const y=walkingGround('home',0,p.x,p.z)
  if(!townBlocked(p.x,p.z)&&y!==null&&p.y>y+.1)assert.ok(p.y-y>=2.5,'clear standing passage')
 }
 const door=townDoor('mine')
 assert.equal(door.x,11.8);assert.ok(Math.abs(door.z+43.55)<1e-8)
 assert.equal(nearTown(door.x,door.z),'mine')
 assert.equal(walkingGround('home',0,door.x,door.z),0)
 assert.equal(townBlocked(door.x,door.z),false)
 // A walk-in view of the dark recess, not stone blocking the doorway.
 const opening=new T.Raycaster(new T.Vector3(s.x,1.1,door.z),new T.Vector3(0,0,-1))
 assert.ok(opening.intersectObject(rock)[0]?.point.z<=s.z+.6)
 rock.geometry.computeBoundingBox()
 assert.ok(rock.geometry.boundingBox.max.y>=6.7,'upper terraces reach the hill silhouette')
 assert.ok(rock.geometry.index.count/3<21000)
 assert.equal(Array.isArray(rock.material),false,'single existing draw batch')
})
