import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Raycaster,Scene,Vector3} from 'three'
import {gardenWalk} from '../../src/render/online/garden-walk.ts'
import {concertSite,districtLanes} from '../../src/world/harbor/harbor-district.ts'
import {inPlaza} from '../../src/world/plaza/plaza.ts'
import {marketLane} from '../../src/world/plaza/high-street.ts'
import {harbor,span,rise} from '../../src/world/harbor/harbor.ts'
import {boksulYard} from '../../src/render/homes/boksul-yard.ts'
import {yardCenter,nurseryLayout} from '../../src/world/homes/boksul-yard.ts'

test('home paving is one sandstone network from the cottages to the shops and the pier',()=>{
 const home=new Scene()
 gardenWalk(home)
 home.scale.set(span,rise,span)
 home.updateMatrixWorld(true)
 const road=home.getObjectByName('garden-walk'),ray=new Raycaster(new Vector3(),new Vector3(0,-1,0))
 const paved=(x,z)=>{ray.ray.origin.set(x,6,z);return new Set(ray.intersectObject(road,false).map(h=>h.point.y.toFixed(3))).size}
 const pier=harbor('home',0)
 // Market doors, the once separate east lane and the walk down to the boards.
 for(let x=marketLane.left+.3;x<19;x+=.5)assert.equal(paved(x,marketLane.z+.01),1,'gap or overlap at '+x)
 for(let z=56;z<pier.start;z+=.5)assert.equal(paved(.03,z),1,'gap or overlap at '+z)
 for(const line of districtLanes)for(const [x,z] of line){
  // Stairs and hilltop flagstones are laid by the hill itself.
  if(z<-48)continue
  // The last leg runs in under the concert stage, which has its own boards.
  const stage=Math.abs(x-concertSite.x)<6&&Math.abs(z-concertSite.z)<4.2
  // The big square lays its rings and the fir's roundabout over one floor.
  const laid=paved(x+.02,z+.02);if(inPlaza(x,z,.6))assert.ok(laid>0,x+','+z);else assert.equal(laid,stage?0:1,x+','+z)
 }
 assert.equal(home.getObjectByName('market-promenade'),undefined)
 assert.equal(road.material[0].customProgramCacheKey(),'stone-path-v1')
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
