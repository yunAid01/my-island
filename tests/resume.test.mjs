import test from 'node:test'
import assert from 'node:assert/strict'
import {ids} from '../src/world/land/terrain.ts'
import {landing,span} from '../src/world/travel/journey.ts'
import {readSpot} from '../src/world/talk/resume.ts'

const home={zone:'home',seed:0,x:-.86,z:1.6,yaw:0}

test('resume accepts both home starts and discards any stored elevation or extra fields',()=>{
 for(const x of [-.86,.86]){
  const spot={...home,x}
  assert.deepEqual(readSpot({...spot,y:100,role:1}),spot)
 }
})

test('both dock positions are safe on each island, including the final variant',()=>{
 for(const zone of ids)for(const seed of zone==='home'?[0]:[0,42,99]){
  for(const {x,z} of landing(zone,seed)){
   const spot={zone,seed,x,z,yaw:Math.PI}
   assert.deepEqual(readSpot(spot),spot)
  }
 }
})

test('invalid saves, special scenes, ocean, buildings and volcanic craters are not resumable',()=>{
 for(const v of [null,false,'',[],{},home.x])assert.equal(readSpot(v),null)
 for(const change of [
  {zone:'room'},{zone:'travel'},{zone:'unknown'},{zone:'__proto__'},
  {seed:1},{zone:'ice',seed:-1},{zone:'deep',seed:100},{zone:'moon',seed:.5},
  {x:'0'},{x:NaN},{z:Infinity},{yaw:-Infinity},{yaw:1e20},{x:220},{z:-220},
  {x:200,z:200},{x:147,z:93.6},{zone:'lava',x:0,z:-2*span}
 ])assert.equal(readSpot({...home,...change}),null)
})

test('untagged old landscapes use the new port once, then resume the exact saved spot',async()=>{
 const {resumeOnMap,routeVersion}=await import('../src/world/talk/resume.ts')
 for(const zone of ids.slice(1)){
  const [a,b]=landing(zone,0)
  const old={zone,seed:0,x:b.x,z:b.z,yaw:.7}
  assert.equal(resumeOnMap(old,0).x,a.x)
  const now=readSpot({...old,route:routeVersion})
  assert.equal(now.route,2)
  assert.deepEqual(resumeOnMap(now,0),now)
  assert.equal(resumeOnMap({...old,route:1},0).x,a.x)
 }
 assert.deepEqual(readSpot({...home,route:2}),home)
})
