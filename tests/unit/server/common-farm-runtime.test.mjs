import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {spawnSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import {farmRuntime,runtimeFile} from '../../../tools/farm-runtime.mjs'
const norm=s=>s.replaceAll('\r\n','\n')
test('deployed JS farm runtime matches the exact shared TypeScript rules',async()=>{
 assert.equal(norm(readFileSync(runtimeFile,'utf8')),norm(await farmRuntime()),'Run node tools/farm-runtime.mjs after world rule changes')
})

test('preview HTTP handler executes in Node with TS stripping disabled and verified synthetic auth',()=>{
 const program=`
 import assert from 'node:assert/strict'
 import handler from './api/common-farm.js'
 import {issueProfile} from './server/profile-token.js'
 import {issueWorldSession} from './server/world-membership.js'
 process.env.VERCEL_ENV='preview'
 process.env.ISLAND_COMMON_FARM_PILOT='1'
 process.env.ISLAND_PASS='synthetic-preview-pass-only'
 process.env.ISLAND_SAVE_PREVIEW_KEY='a'.repeat(64)
 const token=issueProfile('0')
 assert(token)
 let requests=0
 globalThis.fetch=async(url,options)=>{
  requests++
  const cmd=JSON.parse(options.body)
  assert.equal(cmd.access_key,'a'.repeat(64))
  if(url.endsWith('/island_common_free_farm_v1')||url.endsWith('/island_common_fixed_farm_v1')){
   assert.equal(cmd.expected_field,null);assert.equal(cmd.expected_profile,null)
   return Response.json({field:{revision:0,state:null},profile:{revision:0,state:null}})
  }
  if(url.endsWith('/island_garden_v1'))return Response.json({revision:0,plots:null,receipts:[0,0,0]})
  assert(url.endsWith('/island_profile_v1'));assert.equal(cmd.expected_revision,null)
  return Response.json({revision:0,state:null})
 }
 async function call(op){
  const res={setHeader(){},status(code){this.code=code;return this},end(body){this.body=body}}
  await handler({method:'POST',headers:{authorization:'Bearer '+token,'content-type':'application/json'},body:{op}},res)
  assert.equal(res.code,200)
  return JSON.parse(res.body)
 }
 const common=await call('read')
 assert.equal(common.world,'kkuik');assert.deepEqual(common.plots,[])
 const personal=await call('personal')
 assert.deepEqual(personal,{world:'kkuik',fields:[0,1,2,3].map(seat=>({seat,plots:[]}))})
 assert.equal(requests,3)
 process.env.ISLAND_WORLD_PILOT='1'
 const other=issueWorldSession('a'.repeat(64),'preview','gang-park-park-min',0)
 const denied={setHeader(){},status(code){this.code=code;return this},end(){}}
 await handler({method:'POST',headers:{authorization:'Bearer '+other,'content-type':'application/json'},body:{op:'personal'}},denied)
 assert.equal(denied.code,403);assert.equal(requests,3)
 const fixed={setHeader(){},status(code){this.code=code;return this},end(){}}
 await handler({method:'POST',headers:{authorization:'Bearer '+token,'content-type':'application/json'},body:{op:'fixed-read'}},fixed)
 assert.equal(fixed.code,404);assert.equal(requests,3)
 process.env.ISLAND_FIXED_FARM_PILOT='1'
 const canonical=await call('fixed-read')
 assert.equal(canonical.plots.length,4);assert(canonical.plots.every(p=>p.crop===-1&&!p.dug));assert.equal(requests,4)
 const status=await call('legacy-status')
 assert.deepEqual(status.remaining,[0,0]);assert.equal(status.ready,false)
 assert(status.seats.every(s=>!s.saved&&s.pending===0))
 assert.equal(requests,8)
 `
 const result=spawnSync(process.execPath,['--no-experimental-strip-types','--input-type=module','-e',program],{
  cwd:fileURLToPath(new URL('../../../',import.meta.url)),encoding:'utf8',env:{PATH:process.env.PATH,SystemRoot:process.env.SystemRoot}
 })
 assert.equal(result.status,0,result.stderr||result.error?.message)
})
