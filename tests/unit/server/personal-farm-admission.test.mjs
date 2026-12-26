import test from 'node:test'
import assert from 'node:assert/strict'
import {randomBytes} from 'node:crypto'
import handler from '../../../api/personal-farm.js'
import common from '../../../api/common-farm.js'
import {issueProfile} from '../../../server/profile-token.js'
import {issueVisitor} from '../../../server/guest-ticket.js'
import {personalFarmClient} from '../../../src/render/farming/personal-farm-client.ts'
import {peerRpc} from '../../support/common-farm-peer-rpc.mjs'

test('production read-only observer is independent and disabled by default',async t=>{
 const env={VERCEL_ENV:'production',ISLAND_PERSONAL_FARM_PROJECTION:'0',ISLAND_COMMON_FARM_PILOT:'1',ISLAND_PASS:randomBytes(24).toString('hex'),ISLAND_SAVE_KEY:randomBytes(32).toString('hex'),ISLAND_GUEST_PASS:randomBytes(24).toString('hex')}
 for(const [k,v] of Object.entries(env)){const old=process.env[k];process.env[k]=v;t.after(()=>{if(old===undefined)delete process.env[k];else process.env[k]=old})}
 const tokens=[issueProfile('0'),issueProfile('1'),issueVisitor('2'),issueVisitor('3')]
 assert(tokens.every(Boolean))
 const rpc=peerRpc(':memory:',env.ISLAND_SAVE_KEY);t.after(()=>rpc.close())
 const read=[],states=[rpc.row(0),rpc.row(1)]
 async function request(target,req){
  const res={code:200,body:null,headers:{},setHeader(k,v){this.headers[k]=v},status(code){this.code=code;return this},end(body){this.body=body}}
  await target(req,res);return res
 }
 const req=(token,body={op:'personal'})=>({method:'POST',headers:{authorization:'Bearer '+token,'content-type':'application/json'},body})
 t.mock.method(globalThis,'fetch',async(url,opts)=>{
  if(url==='/api/personal-farm'){
   const res=await request(handler,{method:'POST',headers:Object.fromEntries(new Headers(opts.headers)),body:JSON.parse(opts.body)})
   return new Response(res.body,{status:res.code,headers:res.headers})
  }
  assert(String(url).endsWith('/island_profile_v1'))
  const body=JSON.parse(opts.body);assert.equal(body.expected_revision,null);assert.equal(body.new_state,null);read.push(body.player)
  return rpc.request(String(url),opts)
 })
 assert.equal((await request(handler,req(tokens[0]))).code,404)
 process.env.ISLAND_PERSONAL_FARM_PROJECTION='1'
 assert.equal((await request(common,req(tokens[0]))).code,404)
 for(const [requestData,expected] of [[req('invalid'),401],[req(tokens[0],{op:'dig'}),400],[req(tokens[0],{op:'personal',seat:1}),400],[{...req(tokens[0]),method:'GET'},405],[{...req(tokens[0]),headers:{authorization:'Bearer '+tokens[0]}},415],[req(tokens[0],'{'),400]])assert.equal((await request(handler,requestData)).code,expected)
 assert.equal(read.length,0)
 const peers=tokens.map(token=>personalFarmClient(token,'kkuik',Date.now,'/api/personal-farm'))
 assert((await Promise.all(peers.map(p=>p.refresh()))).every(Boolean))
 const fields=[0,1,2,3].map(seat=>({seat,plots:rpc.profile(seat).state.home.freePlots}))
 for(const p of peers)assert.deepEqual(p.fields(),fields)
 assert.deepEqual(read.sort(),[0,0,0,0,1,1,1,1])
 assert.deepEqual([rpc.row(0),rpc.row(1)],states)
})
