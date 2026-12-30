import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {terrainMesh} from '../../src/render/land/garden-terrain-sample.ts'
import {mineCrag} from '../../src/render/town-fronts/mine-crag.ts'
import {ravine} from '../../src/render/sea/home-ravine.ts'
import {assertHomeRoute} from '../support/home-walk-fixture.mjs'
import {districtLanes} from '../../src/world/harbor/harbor-district.ts'
import {town,townBlocked,townDoor,nearTown} from '../../src/world/plaza/new-town.ts'
import {walkingGround} from '../../src/world/travel/journey.ts'
import {span,rise} from '../../src/world/harbor/harbor.ts'

test('mine mouth meets the waterfall bank at ground level, leaving the stair approach open',()=>{
 const s=town.mine,world=new T.Group(),banks=new T.Group();banks.scale.set(span,rise,span)
 ravine(banks);world.add(banks)
 const rock=mineCrag();rock.position.set(s.x,0,s.z);world.add(rock);world.updateMatrixWorld(true)
 const stone=banks.getObjectByName('falls-banks'),upper=new T.Raycaster(),lower=new T.Raycaster()
 let contact=0
 for(let z=-62;z< -56;z+=.5)for(let x=8;x<=13;x+=.5){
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
 assert.equal(door.x,13.6)
 assert.ok(door.z<=-55.5&&door.z>=-56.8,'the entry is inset behind the front bank of the falls')
 assert.ok(districtLanes.some(l=>l.at(-1)[0]===door.x&&Math.abs(l.at(-1)[1]-door.z)<.01))
 assert.equal(nearTown(11.8,-43.55),undefined)
 assertHomeRoute({x:11.8,z:-40.6},door,'waterfall mine door')
 assertHomeRoute(door,{x:22.4,z:-49},'mine to the stone staircase')
 assert.equal(nearTown(door.x,door.z),'mine')
 const floor=walkingGround('home',0,door.x,door.z)
 assert.ok(floor!==null&&Math.abs(floor)<.01,'level footing within 1 cm of the rail approach')
 assert.equal(townBlocked(door.x,door.z),false)
 // A walk-in view of the dark recess, not stone blocking the doorway.
 const opening=new T.Raycaster(new T.Vector3(s.x,1.1,door.z),new T.Vector3(0,0,-1))
 for(const dx of [-1.37,0,1.37])for(const y of [.35,2.72]){
  opening.set(new T.Vector3(s.x+dx,y,door.z),new T.Vector3(0,0,-1))
  assert.ok(opening.intersectObject(rock)[0]?.point.z<=s.z+.65,'wide and tall gallery opening')
 }
 for(const offset of [-1.92,-.85,0,.85,1.92])for(const y of [.25,1.4,2.1]){
  opening.set(new T.Vector3(s.x+offset,y,door.z),new T.Vector3(0,0,-1))
  assert.ok((opening.intersectObject(stone)[0]?.point.z??-Infinity)<s.z+1.5,'cliff cuts across the door')
 }
 const soil=terrainMesh(false)
 for(const sgn of [-1,1])for(let z=1.92;z<3.72;z+=.06)assert.ok(soil(s.x+sgn*.36,s.z+z)<.06,'soil covers the ore rail')
 rock.geometry.computeBoundingBox()
 assert.ok(rock.geometry.boundingBox.max.y>=6.7,'upper terraces reach the hill silhouette')
 assert.ok(rock.geometry.index.count/3<21000)
 assert.equal(Array.isArray(rock.material),false,'single existing draw batch')
})
