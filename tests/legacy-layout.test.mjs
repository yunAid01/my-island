import {canTill,tendFree} from '../src/world/farming/free-farm.ts'
import {changeDecor} from '../src/world/plaza/village-decor.ts'
import test from 'node:test'
import assert from 'node:assert/strict'
import {legacyLayoutEnabled,legacyLayoutClear,legacyLayoutReady} from '../server/legacy-layout.js'
import {selectGuestStorage,storageKey} from '../src/render/online/island-storage.ts'
import {hillHamletMode} from '../src/world/residents/club/hill-hamlet.ts'
import {westStationLayout} from '../src/world/city/city.ts'
import {clearTownGround} from '../src/world/plaza/new-town.ts'
import {mapGuides} from '../src/render/isle-map/guide-data.ts'
import {hillHamletHomes} from '../src/world/residents/club/hill-hamlet.ts'
import {settlement} from '../src/world/land/settlement.ts'

test('verified legacy layout preserves all four storage namespaces and excludes other worlds',()=>{
 try{
  for(let role=0;role<4;role++){
   selectGuestStorage(role,'kkuik')
   const original=storageKey('save')
   selectGuestStorage(role,'kkuik','legacy-4')
   assert.equal(storageKey('save'),original)
   assert.equal(hillHamletMode(),4);assert.equal(westStationLayout(),true)
   for(const h of hillHamletHomes)assert.deepEqual(mapGuides('home',0).find(g=>g.key===h.id)?.goal,h.door)
  }
  selectGuestStorage(0,'gang-park-park-min','legacy-4')
  assert.equal(hillHamletMode(),0);assert.equal(westStationLayout(),false)
  selectGuestStorage(4,'kkuik','legacy-4')
  assert.equal(hillHamletMode(),0)
 }finally{selectGuestStorage(-1)}
})
test('legacy station rejects unsavable decor before placement without moving existing items',()=>{
 const home=settlement(null)
 home.decor=[['fishtub'],['fishtub',-27,-42,0]]
 const before=structuredClone(home)
 try{
  selectGuestStorage(0,'kkuik','legacy-4')
  assert.equal(legacyLayoutClear({...home,decor:[['fishtub',-57,-100,0]]}),false)
  assert.ok(changeDecor(home,0,[-57,-100,0]))
  assert.deepEqual(home,before)
  assert.equal(changeDecor(home,0,[-30,-42,0]),'')
  assert.ok(legacyLayoutClear(home))
 }finally{selectGuestStorage(-1)}
})
test('a cached tillable cell cannot create an unsavable field when joining the four-player layout',()=>{
 const home=settlement(null),p={x:-57,z:-102}
 const before=structuredClone(home)
 try{
  selectGuestStorage(-1)
  assert.ok(canTill(home,'home',0,p))
  selectGuestStorage(3,'kkuik','legacy-4')
  assert.equal(legacyLayoutClear({...home,freePlots:[{...p,region:'home',seed:0}]}),false)
  assert.equal(canTill(home,'home',0,p),false)
  assert.ok(!tendFree(home,'home',0,p,'dig',0,1000))
  assert.deepEqual(home,before)
  selectGuestStorage(-1)
  assert.ok(canTill(home,'home',0,p))
 }finally{selectGuestStorage(-1)}
})
test('four logical records are checked without a write; invalid or occupied footprints refuse activation',async()=>{
 const empty={revision:0,state:null}
 const saved=home=>({revision:1,state:{home}})
 const home=settlement(null)
 const records=[{owner:saved(home),visitor:empty},{owner:empty,visitor:saved(structuredClone(home))}]
 const before=structuredClone(records),calls=[]
 const read=async(key,slot,callback)=>{
  calls.push(slot);const result=callback(records[slot]);assert.equal(result.write,undefined);return result.result
 }
 assert.equal(legacyLayoutEnabled({VERCEL_ENV:'production'}),true)
 assert.equal(legacyLayoutEnabled({VERCEL_ENV:'preview'}),false)
 assert.equal(legacyLayoutEnabled({VERCEL_ENV:'preview',ISLAND_LEGACY_LAYOUT_PREVIEW:'1'}),true)
 assert.equal(legacyLayoutEnabled({VERCEL_ENV:'preview',ISLAND_SAVE_PREVIEW_KEY:'a'.repeat(64)}),true)
 assert.equal(legacyLayoutEnabled({VERCEL_ENV:'preview',ISLAND_SAVE_PREVIEW_KEY:'a'.repeat(64),ISLAND_COMMON_FARM_PILOT:'1'}),false)
 assert.equal(await legacyLayoutReady('fixture',read),true)
 assert.deepEqual(calls.sort(),[0,1]);assert.deepEqual(records,before)
 records[1].visitor.state.home.freePlots=[{region:'home',seed:0,x:32,z:-136,crop:1,watered:1234,dug:true}]
 assert.equal(legacyLayoutClear(records[1].visitor.state.home),false)
 assert.equal(await legacyLayoutReady('fixture',read),false)
 const occupied=structuredClone(records[1].visitor.state.home)
 try{
  selectGuestStorage(2,'kkuik','legacy-4')
  assert.equal(clearTownGround(records[1].visitor.state.home),0)
  assert.deepEqual(records[1].visitor.state.home,occupied)
 }finally{selectGuestStorage(-1)}
 records[1].visitor=saved({...home,decor:[['fishtub',-50,-103,0]]})
 assert.equal(await legacyLayoutReady('fixture',read),false)
 assert.equal(await legacyLayoutReady('fixture',async()=>{throw Error()}),false)
})

test('planted and decorated nonoverlapping land survives two layout startups unchanged',()=>{
 const saved=settlement(null)
 saved.can=true;saved.seeds=[3,0,0,0]
 for(const [op,now] of [['dig',1000],['plant',1000],['water',2000]])
  assert.ok(tendFree(saved,'home',0,{x:-30,z:-42},op,0,now))
 saved.decor=[['fishtub',-27,-42,0]]
 const before=structuredClone(saved)
 try{
  for(let i=0;i<2;i++){
   selectGuestStorage(i,'kkuik','legacy-4')
   assert.equal(clearTownGround(saved),0)
   assert.deepEqual(saved,before)
  }
 }finally{selectGuestStorage(-1)}
})
