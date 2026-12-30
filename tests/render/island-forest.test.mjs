import test from 'node:test'
import assert from 'node:assert/strict'
import {Group,Matrix4,Vector3} from 'three'
import {ground,landing,rise,span,walkingGround} from '../../src/world/travel/journey.ts'
import {route} from '../../src/world/land/footpath.ts'
import {settle} from '../../src/world/talk/community.ts'
import {retreatReserved,retreatSites,retreatBlocked} from '../../src/world/travel/retreat-sites.ts'
import {skylineReserved,skylineSite,skylineBlocked} from '../../src/world/sky/skyline.ts'
import {axeReach,chopTree,islandTrees,restoreCuts,treeBlocked,woodKinds} from '../../src/world/land/island-trees.ts'
import {islandForest} from '../../src/render/land/island-forest.ts'
import {selectGuestStorage} from '../../src/render/online/island-storage.ts'
import {settlement} from '../../src/world/land/settlement.ts'

test('eight touring groves have distinct, rooted trees, a clear stance and a route from the pier',()=>{
 for(const id of Object.keys(woodKinds))for(const seed of [0,42,99]){
  const trees=islandTrees(id,seed),sites=retreatSites(id,seed),monument=skylineSite(id,seed)
  const homes=settle(id,seed).residents
  // Trees of the outer land follow the first ones and stand on the newer ground.
  const land=(x,z)=>ground(id,seed,x,z)??walkingGround(id,seed,x,z)
  const ok=(x,z)=>land(x,z)!==null&&!retreatBlocked(sites,x,z)&&!skylineBlocked(monument,x,z)&&
   !treeBlocked(trees,x,z)&&!homes.some(h=>Math.abs(h.x-x)<1.67&&Math.abs(h.z-1.45-z)<1.42)
  const start=landing(id,seed)[0]
  assert.deepEqual(new Set(trees.map(p=>p.kind)),new Set(woodKinds[id]))
  assert.ok(trees.length>=16)
  const distance=p=>Math.hypot(start.x-p.x,start.z-p.z)
  const target=trees.reduce((a,b)=>distance(a)<distance(b)?a:b)
  assert.ok(route(start,{x:target.x,z:target.z+axeReach},ok).length,id+' '+seed)
  for(const {x,y,z} of trees){
   assert.equal(y,land(x,z))
   assert.ok(!retreatReserved(sites,x,z)&&!skylineReserved(monument,x,z))
   assert.ok(treeBlocked(trees,x,z))
   assert.ok(ok(x,z+axeReach))
  }
 }
})

test('a chop requires an axe, pays once, never changes home cuts and regrows at an hour',()=>{
 const home=settlement(null),original=home.cut.slice()
 const cuts=restoreCuts('bad',2,1000)
 assert.equal(chopTree(home,cuts,0,1000),false)
 home.axe=true
 assert.equal(chopTree(home,cuts,2,1000),false)
 assert.ok(chopTree(home,cuts,0,1000))
 assert.equal(chopTree(home,cuts,0,3600999),false)
 assert.equal(home.wood,3)
 assert.equal(home.miles,160)
 assert.deepEqual(home.cut,original)
 assert.deepEqual(restoreCuts(JSON.stringify(cuts),2,3600999),[3601000,0])
 assert.deepEqual(restoreCuts(JSON.stringify(cuts),2,3601000),[0,0])
 assert.ok(chopTree(home,cuts,0,3601000))
})

test('batches share the orchard fall, scatter wood, persist one stump per seat, seed and island',()=>{
 const storage=globalThis.localStorage,now=Date.now,data=new Map()
 let t=1000,seat=0
 const home=settlement(null)
 home.axe=true
 try{
  Date.now=()=>t
  globalThis.localStorage={setItem:(k,v)=>data.set(k,v),getItem:k=>data.get(k)??null}
  const root=new Group(),forest=islandForest(root,()=>seat)
  root.scale.set(span,rise,span)
  const show=(id='amazon',seed=0)=>{forest.clear();root.clear();forest.show(id,seed)}
  show()
  const p=islandTrees('amazon',0)[0]
  const grove=root.getObjectByName('forest-palm')
  const location=new Vector3(),matrix=new Matrix4()
  grove.getMatrixAt(0,matrix)
  root.updateMatrixWorld()
  location.setFromMatrixPosition(matrix.premultiply(grove.matrixWorld))
  assert.ok(location.distanceTo(p)<.001)
  const count=grove.count
  const stump=()=>root.getObjectByName('orchard-stumps').count
  assert.equal(forest.nearest(p.x,p.z,3),p)
  assert.ok(forest.chop(p,home,p))
  forest.tick(0)
  assert.equal(stump(),0)
  assert.equal(grove.count,count)
  forest.tick(1.35)
  assert.equal(stump(),1)
  assert.ok(root.getObjectByName('orchard-timber').visible)
  forest.tick(Infinity)
  assert.equal(grove.count,count-1)
  assert.equal(forest.nearest(p.x,p.z,3),undefined)
  assert.equal(forest.chop(p,home,p),undefined)
  seat=1;forest.tick(Infinity);assert.equal(stump(),0)
  seat=0;forest.tick(Infinity);assert.equal(stump(),1)
  show('amazon',1);assert.equal(stump(),0)
  show('deep');assert.equal(stump(),0)
  selectGuestStorage(2);show();assert.equal(stump(),0)
  selectGuestStorage(0);show();assert.equal(stump(),1)
  t+=3600000;forest.tick(Infinity)
  assert.equal(stump(),0)
  assert.equal(forest.nearest(p.x,p.z,3),p)
 }finally{
  Date.now=now
  selectGuestStorage(0)
  if(storage===undefined)delete globalThis.localStorage
  else globalThis.localStorage=storage
 }
})
