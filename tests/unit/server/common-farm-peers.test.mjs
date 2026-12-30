import test from 'node:test'
import assert from 'node:assert/strict'
import {randomBytes} from 'node:crypto'
import {mkdtempSync,rmSync} from 'node:fs'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import commonHandler from '../../../api/common-farm.js'
import profileHandler from '../../../api/profile.js'
import {issueProfile} from '../../../server/profile-token.js'
import {issueVisitor} from '../../../server/guest-ticket.js'
import {issueWorldSession} from '../../../server/world-membership.js'
import {openProfile} from '../../../src/render/online/profile.ts'
import {commonFarmClient} from '../../../src/render/farming/common-farm-client.ts'
import {tendFree} from '../../../src/world/farming/free-farm.ts'
import {peerRpc} from '../../support/common-farm-peer-rpc.mjs'

test('four authenticated preview clients commit actual API writes, observe private changes, recover lost reply and preserve old crops',async t=>{
 const env={VERCEL_ENV:'preview',ISLAND_COMMON_FARM_PILOT:'1',ISLAND_FIXED_FARM_PILOT:'1',ISLAND_WORLD_PILOT:'1',ISLAND_PASS:randomBytes(24).toString('hex'),ISLAND_SAVE_PREVIEW_KEY:randomBytes(32).toString('hex'),ISLAND_GUEST_PASS:randomBytes(24).toString('hex')}
 for(const [name,value] of Object.entries(env)){
  const old=process.env[name];process.env[name]=value;t.after(()=>{if(old===undefined)delete process.env[name];else process.env[name]=old})
 }
 let now=Date.now()
 t.mock.method(Date,'now',()=>now)
 const key=env.ISLAND_SAVE_PREVIEW_KEY,tokens=[issueProfile('0'),issueProfile('1'),issueVisitor('2'),issueVisitor('3')]
 assert(tokens.every(Boolean))
 const folder=mkdtempSync(join(tmpdir(),'farm-peer-cas-')),path=join(folder,'synthetic.sqlite')
 let rpc=peerRpc(path,key),dropToken
 t.after(()=>{rpc.close();rmSync(folder,{recursive:true,force:true})})
 t.mock.method(globalThis,'fetch',async (url,opts)=>{
  if(url!=='/api/profile'&&url!=='/api/common-farm')return rpc.request(String(url),opts)
  const headers=Object.fromEntries(new Headers(opts.headers).entries()),req={method:'POST',headers,body:JSON.parse(opts.body)}
  const res={code:200,body:null,headers:{},setHeader(k,v){this.headers[k]=v},status(code){this.code=code;return this},end(body){this.body=body}}
  await (url==='/api/profile'?profileHandler:commonHandler)(req,res)
  if(url==='/api/common-farm'&&headers.authorization==='Bearer '+dropToken&&req.body.op==='harvest'&&JSON.parse(res.body).changed){
   dropToken=undefined;throw Error('synthetic lost reply after commit')
  }
  return new Response(res.body,{status:res.code,headers:res.headers})
 })
 const cache=Array.from({length:4},()=>new Map())
 async function make(seat){
  const profile=await openProfile(seat%2,async body=>{
   const res=await fetch('/api/profile',{method:'POST',headers:{Authorization:'Bearer '+tokens[seat],'Content-Type':'application/json'},body:JSON.stringify(body)})
   if(res.status===409)return {conflict:true,revision:0}
   assert.equal(res.status,200);return res.json()
  },{getItem:k=>cache[seat].get(k)??null,setItem:(k,v)=>cache[seat].set(k,v)},()=>{})
  return {profile,farm:commonFarmClient(profile,tokens[seat],()=>now,true)}
 }
 const peers=await Promise.all(tokens.map((_,i)=>make(i)))
 const refresh=()=>Promise.all(peers.map(p=>p.farm.read()))
 const privateSnapshot=()=>[0,1,2,3].map(i=>structuredClone(rpc.profile(i).state.home.freePlots))
 const original=privateSnapshot(),oldGarden=structuredClone(rpc.profile(0).state.home.plots),oldReceipt=structuredClone(rpc.profile(0).state.receipts)
 await refresh();await Promise.all(peers.map(p=>p.farm.personal.refresh()))
 for(const {farm} of peers){assert.equal(farm.snapshot().revision,0);assert.equal(farm.personal.fields().length,4)}
 for(const [i,p] of peers.entries())assert.deepEqual(p.farm.personal.fields().map(f=>f.plots),original,'all personal crop records are visible')
 const spot={x:-30,z:-39},cmd=(op,where=spot)=>({op,region:'home',seed:0,spot:where,crop:3})
 // Opposite physical archive (not the caller's owner/visitor archive).
 assert.equal(await peers[0].farm.apply(cmd('dig',{x:-21,z:-39})),false)
 assert.equal(rpc.field('free').revision,0)
 const digs=await Promise.all([peers[0].farm.apply(cmd('dig')),peers[2].farm.apply(cmd('dig'))])
 assert.equal(digs.filter(Boolean).length,1)
 assert.equal(peers[0].farm.snapshot().revision,1);assert.equal(peers[2].farm.snapshot().revision,1)
 await refresh();assert.equal(await peers[2].farm.apply(cmd('plant')),true)
 await refresh();assert(peers.every(p=>p.farm.snapshot().plots[0].crop===3))
 assert.equal(rpc.profile(2).state.home.seeds[3],2)
 assert.equal(await peers[1].farm.apply(cmd('water')),true)
 now+=151000;await refresh()
 const picked=await Promise.all([peers[3].farm.apply(cmd('harvest')),peers[0].farm.apply(cmd('harvest'))])
 assert.equal(picked.filter(Boolean).length,1)
 assert.equal(peers[3].farm.snapshot().revision,4);assert.equal(peers[0].farm.snapshot().revision,4)
 const harvested=()=>[0,1,2,3].reduce((n,i)=>n+rpc.profile(i).state.home.harvested,0)
 assert.equal(harvested(),1);assert.deepEqual(privateSnapshot(),original)
 // A separate personal write by its owner becomes visible to all four, and
 // never touches another member's independently stored overlapping crop.
 const own=peers[1].profile
 assert(tendFree(own.state.home,'home',0,{x:-21,z:-39},'water',1,now))
 own.change();await own.flush()
 await Promise.all(peers.map(p=>p.farm.personal.refresh()))
 for(const {farm} of peers){
  assert.equal(farm.personal.fields()[1].plots[0].watered,now)
  assert.equal(farm.personal.fields()[3].plots[0].watered,original[3][0].watered)
 }
 const afterPrivate=privateSnapshot()
 await refresh();assert.equal(await peers[1].farm.apply(cmd('plant')),true)
 await refresh();assert.equal(await peers[2].farm.apply(cmd('water')),true)
 now+=151000;await refresh()
 dropToken=tokens[3]
 await assert.rejects(peers[3].farm.apply(cmd('harvest')),/lost reply/)
 assert(peers[3].profile.locked());assert.equal(harvested(),2)
 rpc.close();rpc=peerRpc(path,key)
 peers[3]=await make(3);assert(!peers[3].profile.locked());await peers[3].farm.read()
 assert.equal(peers[3].farm.snapshot().plots[0].crop,-1)
 assert.equal(await peers[3].farm.apply(cmd('harvest')),false);assert.equal(harvested(),2)
 assert.equal(peers[3].profile.state.home.harvested,rpc.profile(3).state.home.harvested)
 assert.deepEqual(privateSnapshot(),afterPrivate)
 // Canonical fixed-field preview is separate from legacy owner/visitor plots.
 const fixedRead=()=>Promise.all(peers.map(p=>p.farm.fixed.read()))
 await fixedRead()
 assert.equal(await peers[0].farm.fixed.apply('dig',0,0),true)
 await fixedRead();assert.equal(await peers[2].farm.fixed.apply('plant',0,3),true)
 await fixedRead();assert.equal(await peers[1].farm.fixed.apply('water',0,3),true)
 now+=151000;await fixedRead()
 const picks=await Promise.all([peers[0].farm.fixed.apply('harvest',0,3),peers[3].farm.fixed.apply('harvest',0,3)])
 assert.equal(picks.filter(Boolean).length,1);assert.equal(harvested(),3)
 assert.deepEqual(rpc.profile(0).state.home.plots,oldGarden);assert.deepEqual(rpc.profile(0).state.receipts,oldReceipt)
 assert.deepEqual(privateSnapshot(),afterPrivate)
 const other=issueWorldSession(key,'preview','gang-park-park-min',0)
 for(const [token,status] of [['invalid',401],[other,403]])assert.equal((await fetch('/api/common-farm',{
  method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify({op:'read'})
 })).status,status)
})
