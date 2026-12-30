import test from 'node:test'
import assert from 'node:assert/strict'
import {whaleCatalog,chooseWhale,recordWhale,validWhaleSightings} from '../src/world/nature/whale-sightings.js'
import {whaleSightingSite} from '../src/world/nature/whale-site.ts'
import {settlement} from '../src/world/land/settlement.ts'
import {validProfile} from '../server/profile-state.js'
import {harbor} from '../src/world/harbor/harbor.ts'
const profile=home=>({version:1,role:0,home,fish:{},gifts:[],tool:'',spot:{zone:'home',seed:0,x:0,z:1,yaw:0}})
test('each island has precisely one context-specific whale observation, not a pond or generic catch',()=>{
 assert.equal(new Set(whaleCatalog.map(x=>x.region)).size,9)
 for(const s of whaleCatalog){
  assert.equal(chooseWhale(s.region,s.water,0),s);assert.equal(chooseWhale(s.region,s.water,s.odds),undefined)
  assert.equal(chooseWhale(s.region,'pool',0),undefined);assert.equal(chooseWhale(s.region,s.water,-1),undefined);assert.equal(chooseWhale(s.region,s.water,NaN),undefined)
 }
})
test('legacy save and only valid, unique whale sightings survive reload and strict server validation',()=>{
 const home=settlement(null),before=structuredClone(home);assert.ok(validProfile(profile(home),0));assert.equal(home.whaleSightings,undefined)
 for(const s of whaleCatalog){assert.ok(recordWhale(home,s.key));assert.equal(recordWhale(home,s.key),false)}
 assert.equal(recordWhale(home,'__proto__'),false);assert.equal(home.whaleSightings.length,9)
 const loaded=settlement(JSON.stringify(home));assert.ok(validProfile(profile(loaded),0));assert.deepEqual(loaded.whaleSightings,home.whaleSightings)
 const {whaleSightings,...other}=loaded;assert.deepEqual(other,before)
 for(const bad of [{},null,['__proto__'],['humpback','humpback'],['unknown'],Array(2)]){
  assert.equal(validWhaleSightings(bad),false);assert.equal(validProfile(profile({...before,whaleSightings:bad}),0),false)
  assert.equal(settlement(JSON.stringify({...before,whaleSightings:bad})).whaleSightings,undefined)
 }
})
test('home sighting reachable from end of harbor aims off land, deep sighting has finite positions',()=>{
 const p=harbor('home',0),s=whaleSightingSite(whaleCatalog[0],0,p.x,p.end-.8,0);assert.ok(s);assert.ok(s.z>p.end+2)
 assert.equal(whaleSightingSite(whaleCatalog[0],0,0,0,0),undefined)
 assert.ok(Object.values(whaleSightingSite(whaleCatalog.find(s=>s.region==='deep'),0,0,0,0)).every(Number.isFinite))
})
