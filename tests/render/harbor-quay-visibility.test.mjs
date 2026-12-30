import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {harborTown} from '../../src/render/harbor-town/index.ts'
import {span,rise} from '../../src/world/harbor/harbor.ts'
import {quayGround} from '../../src/world/harbor-town/quay.ts'
import {townDoor} from '../../src/world/plaza/new-town.ts'

test('actual native quay masonry can build before aquarium facade, dry continuous door footing and no duplication',()=>{
 const home=new T.Group();home.scale.set(span,rise,span);const harbor=harborTown(home)
 assert.equal(harbor.buildQuay(),true);assert.equal(harbor.buildQuay(),false)
 const deck=home.getObjectByName('harbor-masonry');assert.ok(deck?.isMesh);home.updateMatrixWorld(true)
 const door=townDoor('aquarium'),picker=new T.Raycaster(new T.Vector3(door.x,3,door.z),new T.Vector3(0,-1,0)),hits=picker.intersectObject(deck)
 assert.ok(hits.length>0);const y=quayGround(door.x,door.z);assert.equal(y,-.56);assert.ok(Math.abs(hits[0].point.y-y)<.16,`visible footing ${hits[0].point.y} vs collision ${y}`)
 for(let z=door.z;z<117;z+=.5)assert.equal(quayGround(door.x,z),y)
 assert.ok(y>-.7*rise+.3)
})