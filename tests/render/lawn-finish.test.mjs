import test from 'node:test'
import assert from 'node:assert/strict'
import {Matrix4,Scene,Vector3} from 'three'
import {lawnClumps} from '../../src/render/wild-grass.ts'
import {gardenDistrict} from '../../src/render/park-garden-district.ts'
import {gardenWalk} from '../../src/render/garden-walk.ts'
import {habitatPlacement} from '../../src/world/placement.ts'
import {gardenLandRadius,gardenSite,gardenWalkable} from '../../src/world/park-garden-district.ts'
import {coastGap,groves} from '../../src/world/home.ts'
import {laneSign,laneStop,storeBlocked,streetBlocked} from '../../src/world/high-street.ts'
import {freeGround} from '../../src/world/village-decor.ts'
import {span} from '../../src/world/scale.ts'

test('outer lawn clumps favour the shore and never cover a path, plot or trunk',()=>{
 const clumps=lawnClumps()
 assert.ok(clumps.length>90&&clumps.length<=150)
 assert.equal(lawnClumps(),clumps)
 for(const {x,z} of clumps){
  assert.ok(Math.hypot(x,z)>=27&&habitatPlacement('home',0,x,z),x+','+z)
  assert.ok(!groves.some(([a,b])=>Math.hypot(a*span-x,b*span-z)<.8))
 }
 const near=clumps.filter(c=>coastGap(c.x/span,c.z/span)<6).length
 assert.ok(near>clumps.length/2)
})
test('the shop street ends at a planted stop with one solid signpost',()=>{
 const scene=new Scene();gardenWalk(scene)
 assert.ok(scene.getObjectByName('lane-signpost'))
 assert.ok(!streetBlocked(laneStop.x,laneStop.z)&&streetBlocked(laneSign.x,laneSign.z))
 assert.ok(!storeBlocked(laneSign.x,laneSign.z),'seeded plants keep their original rule')
 assert.ok(Math.hypot(laneSign.x-laneStop.x,laneSign.z-laneStop.z)>laneStop.radius+.3)
 assert.equal(freeGround(Math.round(laneSign.x),Math.round(laneSign.z)),false)
})
test('pavilion shrubs and stones stay beyond the walk limit, with only flat planting inside',()=>{
 const scene=new Scene();gardenDistrict(scene)
 const at=new Matrix4(),p=new Vector3()
 const each=(name,check)=>{
  const mesh=scene.getObjectByName(name)
  assert.ok(mesh.count>12,name)
  for(let i=0;i<mesh.count;i++){mesh.getMatrixAt(i,at);check(p.setFromMatrixPosition(at))}
 }
 for(const name of ['pavilion-hedges','pavilion-stones'])each(name,p=>assert.ok(!gardenWalkable(p.x,p.z)&&gardenLandRadius(p.x,p.z)<1))
 for(const name of ['pavilion-blooms-0','pavilion-blooms-1','pavilion-grass'])
  each(name,p=>assert.ok(gardenLandRadius(p.x,p.z)<.95&&Math.max(Math.abs(p.x-gardenSite.x),Math.abs(p.z-gardenSite.z))>3.6))
})
