import {test} from 'node:test'
import assert from 'node:assert/strict'
import {depthAt} from '../src/world/land/basins.ts'
import {settle} from '../src/world/talk/community.ts'
import {route} from '../src/world/land/footpath.ts'
import {tourStops} from '../src/world/harbor/harbor-tour.ts'
import {harbor,onPier} from '../src/world/harbor/harbor.ts'
import {ground,landing} from '../src/world/travel/journey.ts'
import {retreatSites,retreatBlocked} from '../src/world/travel/retreat-sites.ts'
import {skylineSite,skylineReserved,skylineBlocked,clearLandmark} from '../src/world/sky/skyline.ts'
import {ids} from '../src/world/land/terrain.ts'

for(const id of ids.slice(1))test(id+' landmark stands on dry terrain and has a clear walking route from the pier',()=>{
 for(const seed of [0,4,42,98,0xffffffff]){
  const site=skylineSite(id,seed),homes=settle(id,seed).residents
  const sites=retreatSites(id,seed),port=harbor(id,seed)
  const walk=(x,z)=>ground(id,seed,x,z)!==null&&!skylineBlocked(site,x,z)&&!retreatBlocked(sites,x,z)&&
   homes.every(p=>Math.abs(p.x-x)>=1.67||Math.abs(p.z-1.45-z)>=1.42)
  const {x,z,y,foundation,goal}=site
  for(let i=-10;i<=10;i++)for(let j=-7;j<=7;j++){
   const u=x+i*.5,v=z+j*.5,h=ground(id,seed,u,v)
   assert.ok(h!==null&&h<y&&h>y-foundation)
   assert.ok(!depthAt(id,u,v)&&!onPier(port,u,v))
   assert.ok(!retreatBlocked(sites,u,v))
   assert.ok(homes.every(p=>Math.abs(u-p.x)>2.3||Math.abs(v-p.z+1.45)>2))
   assert.ok(skylineBlocked(site,u,v)&&skylineReserved(site,u,v))
  }
  const stop=tourStops(id,seed).at(-1)
  assert.deepEqual({x:stop.x,z:stop.z},goal)
  assert.ok(walk(goal.x,goal.z))
  assert.ok(route(landing(id,seed)[0],goal,walk).length)
  for(const p of Object.values(sites)){
   assert.ok(walk(p.x,p.z+2.6))
   assert.ok(route(landing(id,seed)[0],{x:p.x,z:p.z+2.6},walk).length)
  }
 }
})

test('returning visitors keep the same island and facing when a new landmark covers an old save',()=>{
 const home={zone:'home',seed:0,yaw:1,x:1,z:3}
 assert.equal(clearLandmark(home),home)
 for(const zone of ['lava','sky','ice','amazon','deep','desert','squirrel','moon']){
  const {x,z,goal}=skylineSite(zone,32)
  const saved={zone,seed:32,x,z,yaw:-1.9}
  const free=clearLandmark(saved)
  assert.deepEqual(free,{...saved,...goal})
  assert.equal(clearLandmark(free),free)
  assert.equal(saved.z,z)
 }
})
