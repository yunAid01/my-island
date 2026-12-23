import test from 'node:test'
import assert from 'node:assert/strict'
import {depthAt} from '../src/world/basins.ts'
import {ground} from '../src/world/journey.ts'
import {harbor} from '../src/world/harbor.ts'
import {route} from '../src/world/footpath.ts'
import {stageCenter,stageSeats,stageBlocked} from '../src/world/concert.ts'
import {yardCenter,yardSpot,nurseryBlocked} from '../src/world/boksul-yard.ts'
import {garageCenter,garageSpot,garageBlocked} from '../src/world/village-garage.ts'
import {station,stationDoor,stationBlocked} from '../src/world/city.ts'
import {constructionSite} from '../src/world/construction-site.ts'
import {nearMeadow} from '../src/world/meadow.ts'
import {storeBlocked} from '../src/world/high-street.ts'
import {tailorBlocked} from '../src/world/tailor-shop.ts'
test('harbor services have independent dry entrances and reachable routes',()=>{
 const dock=harbor('home',0),annexDoor={x:constructionSite.x,z:constructionSite.z+4.45}
 const locations=[yardCenter,garageCenter,station,constructionSite]
 for(const p of locations)assert.ok(Math.hypot(p.x-dock.x,p.z-dock.start)<40,'harbor district')
 const pass=(x,z)=>ground('home',0,x,z)!==null&&!stageBlocked(x,z)&&!nurseryBlocked(x,z)&&!garageBlocked(x,z)&&!stationBlocked(x,z)&&!storeBlocked(x,z)&&!tailorBlocked(x,z)&&!(Math.abs(x-constructionSite.x)<4.2&&Math.abs(z-constructionSite.z)<3.5)
 for(const goal of [yardSpot,garageSpot,stationDoor,annexDoor,...stageSeats]){
  assert.ok(pass(goal.x,goal.z),'clear entrance')
  assert.ok(route({x:0,z:dock.start},goal,pass).length,'walk from pier')
 }
 assert.ok(stageCenter.x>0)
 for(let x=stageCenter.x-5;x<=stageCenter.x+5;x++)for(let z=stageCenter.z-3;z<=stageCenter.z+3;z++){
  assert.equal(ground('home',0,x,z),0)
  assert.ok(!depthAt('home',x,z),'stage must not sit within visually shallow water')
  assert.ok(!nearMeadow(x,z)&&!storeBlocked(x,z)&&!stationBlocked(x,z))
 }
})
 
test('home forage wire slots retain the exact pre-layout habitat order',async()=>{
 const {habitat}=await import('../src/world/biome.ts')
 const {createHash}=await import('node:crypto')
 const hash=createHash('sha256').update(JSON.stringify(habitat('home',0).map(({y,...p})=>p))).digest('hex')
 assert.equal(hash,'18ef1288dd878014ec0c37462c2f83a43b113ecf9e72c3b90899760ed7228ed7')
})