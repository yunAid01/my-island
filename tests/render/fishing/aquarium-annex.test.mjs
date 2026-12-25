import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene,Box3} from 'three'
import {aquariumAnnex,nearAquariumAnnex} from '../../../src/world/fishing/aquarium/aquarium-annex.ts'
import {nearAquarium} from '../../../src/world/fishing/aquarium/aquarium-project.ts'
import {aquariumAnnexGate} from '../../../src/render/fishing/aquarium/aquarium-annex.ts'
import {exhibit} from '../../../src/world/waters.ts'
import {harbor,onPier} from '../../../src/world/harbor.ts'
import {ground} from '../../../src/world/journey.ts'
import {freeGround} from '../../../src/world/village-decor.ts'

test('old museum and actual dock gateway open the same public aquarium only in matching world',()=>{
 assert.ok(nearAquarium('home',exhibit.x,exhibit.z+4.6))
 assert.ok(nearAquarium('home',aquariumAnnex.x,aquariumAnnex.goalZ))
 assert.ok(!nearAquarium('ice',aquariumAnnex.x,aquariumAnnex.goalZ))
 assert.ok(!nearAquariumAnnex('home',aquariumAnnex.x+4,aquariumAnnex.goalZ))
})
test('annex route follows existing reserved pier and does not reserve new farm land',()=>{
 const port=harbor('home',0)
 let last=ground('home',0,0,78)
 for(let z=78.25;z<=aquariumAnnex.goalZ;z+=.25){
  const y=ground('home',0,0,z)
  assert.ok(y!==null&&last!==null&&Math.abs(y-last)<.15);last=y
 }
 assert.ok(onPier(port,aquariumAnnex.x,aquariumAnnex.goalZ))
 for(let z=port.start-6;z<=aquariumAnnex.goalZ;z+=.25){
  for(const x of [-.6,0,.6])assert.equal(ground('home',0,x,z),port.y)
 }
 for(let z=Math.ceil(port.start-2);z<=port.start+3;z++)for(const x of [-1,0,1])assert.equal(freeGround(x,z),false)
})
test('gateway posts use existing edge piles and opening leaves pedestrian headroom',()=>{
 const scene=new Scene(),root=aquariumAnnexGate(scene)
 scene.updateWorldMatrix(true,true)
 const b=new Box3().setFromObject(root,true)
 assert.ok(b.min.x< -1.53&&b.max.x>1.53)
 assert.ok(b.min.y>aquariumAnnex.y+.6)
 assert.ok(b.max.y>aquariumAnnex.y+3)
})
