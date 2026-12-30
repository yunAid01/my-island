import test from 'node:test'
import assert from 'node:assert/strict'
import {Matrix4,Scene,Vector3} from 'three'
import {lawnClumps} from '../../src/render/land/wild-grass.ts'
import {gardenDistrict} from '../../src/render/park/park-garden-district.ts'
import {parkPaving} from '../../src/render/park/park-paths.ts'
import {gardenWalk} from '../../src/render/online/garden-walk.ts'
import {habitatPlacement} from '../../src/world/plaza/placement.ts'
import {gardenLandRadius,gardenSite,gardenWalkable} from '../../src/world/park/park-garden-district.ts'
import {coastGap,groves} from '../../src/world/homes/home.ts'
import {laneSign,laneStop,storeBlocked,streetBlocked} from '../../src/world/plaza/high-street.ts'
import {freeGround} from '../../src/world/plaza/village-decor.ts'
import {span} from '../../src/world/land/scale.ts'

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
test('pavilion foliage fills selected empty pockets while shrubs and stones stay outside the walk limit',()=>{
 const scene=new Scene();gardenDistrict(scene)
 const at=new Matrix4(),p=new Vector3(),all=[]
 const each=(name,check)=>{
  const mesh=scene.getObjectByName(name)
  assert.ok(mesh.isInstancedMesh&&mesh.count>12,name)
  for(let i=0;i<mesh.count;i++){mesh.getMatrixAt(i,at);check(p.setFromMatrixPosition(at))}
  return mesh
 }
 for(const name of ['pavilion-hedges','pavilion-stones'])each(name,p=>assert.ok(!gardenWalkable(p.x,p.z)&&gardenLandRadius(p.x,p.z)<1))
 let triangles=0
 for(const name of ['pavilion-blooms-0','pavilion-blooms-1','pavilion-grass']){
  const mesh=each(name,p=>{
   assert.ok(gardenLandRadius(p.x,p.z)<.95&&Math.max(Math.abs(p.x-gardenSite.x),Math.abs(p.z-gardenSite.z))>3.6)
   assert.ok(parkPaving(p.x,p.z)>.4)
   all.push(p.clone())
  })
  assert.ok(!mesh.castShadow)
  triangles+=mesh.count*mesh.geometry.index.count/3
 }
 // Several deliberate pockets of colour, not an everywhere-dense blanket.
 for(const [x,z] of [[88,-4.3],[94,-6],[104,-16],[114,-2],[107,2.1],[103,1.5],[93,3.9],[112,10.2]])
  assert.ok(all.filter(p=>Math.hypot(p.x-x,p.z-z)<1.35).length>=5,x+','+z)
 assert.ok(triangles<=42000,triangles)
})
