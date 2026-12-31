import {strict as assert} from 'node:assert'
import {test} from 'node:test'
import {settlement} from '../src/world/land/settlement.ts'
import {canTill,freeKey,tendFree,freeSpot} from '../src/world/farming/free-farm.ts'
import {buyDecor,changeDecor} from '../src/world/plaza/village-decor.ts'
import {validFreePlots} from '../src/world/farming/free-farm-save.js'
import {validProfile} from '../server/profile-state.js'
import {basins} from '../src/world/land/basins.ts'
import {harbor} from '../src/world/harbor/harbor.ts'
import {plotCenters} from '../src/world/farming/fields.ts'
import {bedSites} from '../src/world/farming/meadow.ts'
import {ids} from '../src/world/land/terrain.ts'
const point=freeSpot(31,27)
const find=(s,id='home',seed=0)=>{
 for(let z=-39;z<=45;z+=3)for(let x=-42;x<=42;x+=3){
  const p={x,z}
  if(canTill(s,id,seed,p))return p
 }
 throw Error('No safe soil in '+id)
}
test('grid identity is stable by island and seed; no malformed or duplicate cells',()=>{
 assert.deepEqual(point,{x:30,z:27})
 assert.notEqual(freeKey('home',0,point),freeKey('ice',0,point))
 assert.notEqual(freeKey('ice',0,point),freeKey('ice',1,point))
 assert(!validFreePlots([{region:'home',seed:1,x:0,z:0,crop:-1,watered:-1,dug:true}]))
 // Whole metres since 2026-12-31; before that only every third one.
 assert(validFreePlots([{region:'ice',seed:0,x:1,z:0,crop:-1,watered:-1,dug:true}]))
 assert(!validFreePlots([{region:'ice',seed:0,x:.5,z:0,crop:-1,watered:-1,dug:true}]))
})
test('private tilling, seed debit, crop growth, single harvest and empty-only restore',()=>{
 const s=settlement(null),p=find(s),legacy=structuredClone(s.plots)
 s.seeds=[1,0,0,0];s.can=true
 assert(tendFree(s,'home',0,p,'dig',0,1000))
 assert(!tendFree(s,'home',0,p,'dig',0,1000))
 assert(tendFree(s,'home',0,p,'plant',0,1000))
 assert.equal(s.seeds[0],0)
 assert(!tendFree(s,'home',0,p,'restore',0,2000))
 assert(tendFree(s,'home',0,p,'water',0,2000))
 assert(!tendFree(s,'home',0,p,'harvest',0,2001))
 assert(tendFree(s,'home',0,p,'harvest',0,47000))
 assert(!tendFree(s,'home',0,p,'harvest',0,48000))
 assert.equal(s.stock[0],1)
 assert.equal(s.miles,130,'a harvest fills the bag, only a sale pays')
 assert.equal(s.harvested,1)
 assert.deepEqual(s.plots,legacy)
 assert.deepEqual(settlement(JSON.stringify(s)).freePlots,s.freePlots)
 assert(tendFree(s,'home',0,p,'restore',0,50000))
 assert.equal(s.freePlots.length,0)
})
test('reserved sites, water, sloping and blocked footprints cannot become soil',()=>{
 const s=settlement(null)
 for(const [x,z] of plotCenters)assert(!canTill(s,'home',0,freeSpot(x,z)))
 for(const {x,z} of bedSites)assert(!canTill(s,'home',0,freeSpot(x,z)))
 for(const b of basins)assert(!canTill(s,b.id,0,freeSpot(b.x,b.z)))
 for(const id of ids){
  const d=harbor(id,0)
  assert(!canTill(s,id,0,freeSpot(d.x,d.end-2)))
 }
 assert(!canTill(s,'home',0,{x:300,z:300}))
 assert(!canTill(s,'home',0,find(s),()=>true))
})
test('server accepts valid private farm state while refusing malformed registries',()=>{
 const home=settlement(null),p=find(home)
 const state={version:1,role:0,home,fish:{},gifts:[],tool:'',spot:{zone:'home',seed:0,x:0,z:1.6,yaw:0}}

 assert(tendFree(home,'home',0,p,'dig',0,0))
 assert(validFreePlots(home.freePlots))
 assert(validProfile(state,0))
 const corrupt=[...home.freePlots,structuredClone(home.freePlots[0])]
 assert(!validFreePlots(corrupt))
 assert(!validProfile({...state,home:{...home,freePlots:corrupt}},0))
 assert.equal(settlement(JSON.stringify({...home,freePlots:corrupt})).freePlots,undefined)
 assert.deepEqual(settlement(JSON.stringify({...home,freePlots:corrupt})).plots,home.plots)
})
test('each above-ground expedition supports at least one valid private plot',()=>{
 const s=settlement(null)
 for(const id of ids.filter(id=>id!=='home'&&id!=='deep')){
  const p=find(s,id,0)
  assert(tendFree(s,id,0,p,'dig',0,0),id)
 }
 assert.equal(s.freePlots.length,7)
 assert(!canTill(s,'deep',0,{x:0,z:0}))
})
test('new village decoration cannot overwrite personal farmland',()=>{
 const s=settlement(null),p=find(s)
 assert(tendFree(s,'home',0,p,'dig',0,1000))
 assert.equal(buyDecor(s,0),'')
 assert.ok(changeDecor(s,0,[p.x,p.z,0]))
 assert.deepEqual(s.decor,[['bench']])
 assert(tendFree(s,'home',0,p,'restore',0,2000))
 assert.equal(changeDecor(s,0,[p.x,p.z,0]),'')
})