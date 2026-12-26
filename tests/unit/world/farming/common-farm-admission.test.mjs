import test from 'node:test'
import assert from 'node:assert/strict'
import {admittedFarmMode} from '../../../../src/world/farming/common-farm-admission.ts'
import {commonFarmPreviewMode} from '../../../../server/common-farm-flags.js'
test('query alone cannot start shared-farm polling; server admits isolated preview only',()=>{
 for(const value of [undefined,null,'','1','true','production',1])assert.equal(admittedFarmMode(value,true),'')
 for(const mode of ['free','fixed']){
  assert.equal(admittedFarmMode(mode,false),'')
  assert.equal(admittedFarmMode(mode,true),mode)
 }
 for(const VERCEL_ENV of ['production','development','test',undefined])assert.equal(commonFarmPreviewMode({VERCEL_ENV,ISLAND_COMMON_FARM_PILOT:'1',ISLAND_FIXED_FARM_PILOT:'1'}),'')
 assert.equal(commonFarmPreviewMode({VERCEL_ENV:'preview',ISLAND_COMMON_FARM_PILOT:'0',ISLAND_FIXED_FARM_PILOT:'1'}),'')
 assert.equal(commonFarmPreviewMode({VERCEL_ENV:'preview',ISLAND_COMMON_FARM_PILOT:'1'}),'free')
 assert.equal(commonFarmPreviewMode({VERCEL_ENV:'preview',ISLAND_COMMON_FARM_PILOT:'1',ISLAND_FIXED_FARM_PILOT:'1'}),'fixed')
})
