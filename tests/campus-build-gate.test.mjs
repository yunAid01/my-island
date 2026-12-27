import test from 'node:test'
import assert from 'node:assert/strict'
import {buildIsland,packIsland} from '../tools/island-pack.mjs'
import {bundleSizes,bundleStatus} from '../tools/bundle-budget.mjs'
const campusMarker=files=>files.some(f=>/stationDestinations|campusVisit|죽전캠퍼스/.test(f.text))
test('default and hosted builds omit campus prototype; explicit local build retains it',async()=>{
 const keys=['VERCEL','VERCEL_ENV','ISLAND_CAMPUS_LOCAL_PILOT'],old=Object.fromEntries(keys.map(k=>[k,process.env[k]]))
 try{
  for(const k of keys)delete process.env[k]
  const normal=await buildIsland()
  assert.equal(campusMarker(normal),false)
  assert.notEqual(bundleStatus(bundleSizes(Buffer.from(packIsland(normal.filter(f=>f.part==='core'))))),'fail')
  process.env.ISLAND_CAMPUS_LOCAL_PILOT='1'
  const local=await buildIsland();assert.equal(campusMarker(local),true)
  for(const mode of ['preview','production']){
   process.env.VERCEL='1';process.env.VERCEL_ENV=mode
   const hosted=await buildIsland()
   assert.equal(campusMarker(hosted),false)
   assert.equal(packIsland(hosted),packIsland(normal))
  }
 }finally{for(const k of keys){if(old[k]===undefined)delete process.env[k];else process.env[k]=old[k]}}
})
