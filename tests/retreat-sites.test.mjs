import test from 'node:test'
import assert from 'node:assert/strict'
import {ids} from '../src/world/land/terrain.ts'
import {settle} from '../src/world/talk/community.ts'
import {depthAt} from '../src/world/land/basins.ts'
import {route} from '../src/world/land/footpath.ts'
import {ground,landing} from '../src/world/travel/journey.ts'
import {retreatSites,nearRetreat,retreatBlocked} from '../src/world/travel/retreat-sites.ts'

for(const id of ids.slice(1))test(id+' has solid, reachable retreat sites with dry entrances',()=>{
 for(const seed of id==='sky'?[0,35,42,0xffffffff]:[0,42,0xffffffff]){
  const sites=retreatSites(id,seed),homes=settle(id,seed).residents
  const clear=(x,z)=>ground(id,seed,x,z)!==null&&!homes.some(p=>Math.abs(p.x-x)<1.67&&Math.abs(p.z-1.45-z)<1.42)
  const walk=(x,z)=>clear(x,z)&&!retreatBlocked(sites,x,z)
  const start=landing(id,seed)[0]
  assert.ok(walk(start.x,start.z))
  for(const [key,w,d] of [['arena',3.6,1.6],['house',2,1.5],['plot',1.2,1]]){
   const {x,z}=sites[key],goal={x,z:z+2.6}
   for(let col=-4;col<=4;col++)for(let row=-2;row<=2;row++){
    const u=w*col/4,v=d*row/2
    assert.ok(clear(x+u,z+v)&&!depthAt(id,x+u,z+v),seed+' '+key+' land')
    assert.ok(retreatBlocked(sites,x+u,z+v))
   }
   assert.ok(walk(goal.x,goal.z))
   assert.equal(nearRetreat(sites,goal.x,goal.z),key)
   assert.ok(route(start,goal,walk).length,seed+' '+key+' path')
  }
 }
})
