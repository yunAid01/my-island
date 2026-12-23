import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Scene,Vector3} from 'three'
import {marketPromenade} from '../../src/render/market-promenade.ts'
import {marketLane} from '../../src/world/high-street.ts'
import {span,rise} from '../../src/world/harbor.ts'
import {boksulYard} from '../../src/render/boksul-yard.ts'
import {yardCenter,nurseryLayout} from '../../src/world/boksul-yard.ts'

test('market paving meets the world lane and is flush with the walking plane',()=>{
 const home=new Scene()
 home.scale.set(span,rise,span)
 const street=marketPromenade(home)
 home.updateMatrixWorld(true)
 const box=new Box3().setFromObject(street)
 assert.ok(Math.abs(box.min.x-marketLane.left)<.04)
 assert.ok(Math.abs(box.max.x-marketLane.right)<.04)
 assert.ok(box.min.y>-.04&&box.max.y<.13)
 assert.ok(box.min.z<=marketLane.z&&box.max.z>=marketLane.z+marketLane.halfWidth-.05)
 assert.ok(street.children.length<14)
})
test('nursery mats and path are batched, remain under the existing equipment and gate',()=>{
 const home=new Scene()
 home.scale.set(span,rise,span)
 const yard=boksulYard(home)
 home.updateMatrixWorld(true)
 const mats=yard.getObjectByName('nursery-grounds')
 assert.ok(mats?.isMesh)
 const box=new Box3().setFromObject(mats)
 assert.ok(box.max.y<.09&&box.min.y>-.04)
 const last=nurseryLayout.path.z+nurseryLayout.path.d/2
 assert.ok(Math.abs(box.max.z-yardCenter.z-last)<.05)
 for(const name of ['school','fence','slide','blocks'])assert.ok(yard.getObjectByName('nursery-'+name)?.isMesh)
 assert.ok(yard.getWorldPosition(new Vector3()).distanceTo(new Vector3(yardCenter.x,0,yardCenter.z))<1e-6)
})
