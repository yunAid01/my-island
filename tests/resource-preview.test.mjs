import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {resourceTransaction,previewCatalogue,resourceCommand} from '../server/resource-preview.js'
import {issueProfile} from '../server/profile-token.js'
import {issueVisitor} from '../server/guest-ticket.js'
import handler from '../api/resources.js'
import {actualCatalog} from '../tools/pilots/shared-resources/actual-catalog.mjs'
import {openProfile} from '../src/render/online/profile.ts'
import {resourceSync,resourceSender} from '../src/render/online/resource-sync.ts'
import {readSpot} from '../src/world/talk/resume.ts'
import {fixture,key,start} from './helpers/resource-preview-fixture.mjs'

const tree=[...previewCatalogue.sites.values()].find(x=>x.region==='home'&&x.kind==='tree')
const flower=[...previewCatalogue.sites.values()].find(x=>x.region==='home'&&x.kind==='flower')
const read={op:'read'},take=(s,generation=0)=>({op:'take',id:s.id,generation})
test('frozen JS catalogue is identical to the real seeded game catalogue; request surface is strict',()=>{
 const actual=actualCatalog()
 assert.equal(actual.fingerprint,previewCatalogue.fingerprint)
 assert.deepEqual([...actual.entries],[...previewCatalogue.sites])
 assert.ok(resourceCommand(take(tree)));assert.ok(!resourceCommand({...take(tree),player:1}))
 assert.ok(!resourceCommand({...take(tree),home:{wood:100}}))
})
test('four authenticated archive roles share one ledger, preserve private records, atomically credit only winner',async t=>{
 const f=fixture(t),run=(role,c)=>resourceTransaction(key,role,c,f.rpc)
 const initial=await run(0,read);assert.equal(initial.status,200)
 assert.equal(initial.data.availableAt,start+3600000)
 assert.equal((await run(0,take(tree))).status,423)
 f.advance(start+3600000)
 f.conflict()
 const before=f.row(0),winner=await run(0,take(tree))
 assert.equal(winner.status,200);assert.equal(winner.data.receipt.wood,3)
 assert.equal(winner.data.home.wood,before.owner.state.home.wood+3)
 assert.equal(f.row(0).visitor.state.home.wood,before.visitor.state.home.wood)
 assert.deepEqual(winner.data.home.cut,before.owner.state.home.cut)
 for(const role of [1,2,3]){
  assert.equal((await run(role,take(tree))).status,409)
  const result=await run(role,read)
  assert.equal(result.data.resources[tree.id].generation,1);assert.equal(result.data.receipt.wood,0)
  assert.equal('profile_state'in result.data,false)
 }
 f.advance(start+7200000)
 assert.equal((await run(2,take(tree))).status,409)
 const guest=await run(2,take(tree,1));assert.equal(guest.data.receipt.wood,3)
 assert.equal(f.row(0).owner.state.home.wood,3)
 assert.equal(f.row(0).visitor.state.home.wood,3)
 f.move(3,flower)
 assert.equal((await run(3,take(flower))).data.receipt.flower,1)
 assert.equal((await run(3,take(flower))).status,409)
})
test('HTTP confines claims to signed legacy preview roles, fails closed without feature flag or in production',async t=>{
 const f=fixture(t)
 const original=globalThis.fetch;t.after(()=>{globalThis.fetch=original})
 globalThis.fetch=async(_url,options)=>{const body=JSON.parse(options.body);const {access_key,player,...command}=body;return {ok:true,json:async()=>f.rpc(access_key,player,command)}}
 const send=async(header,command)=>{
  const res={headers:{},setHeader(k,v){this.headers[k]=v},status(n){this.code=n;return this},end(body){this.body=body;return this}}
  await handler({method:'POST',headers:{authorization:header,'content-type':'application/json'},body:command},res)
  return res
 }
 assert.equal((await send('Bearer invalid',read)).code,401)
 const owner='Bearer '+issueProfile('0'),guest='Bearer '+issueVisitor('3')
 assert.equal((await send(owner,read)).code,200)
 assert.equal((await send(guest,{...read,player:0})).code,400)
 f.advance(start+3600000)
 assert.equal((await send(guest,take(tree))).code,200)
 assert.equal(f.row(1).visitor.state.home.wood,3);assert.equal(f.row(1).owner.state.home.wood,0)
 process.env.ISLAND_RESOURCE_PREVIEW='0';assert.equal((await send(owner,read)).code,503)
 process.env.ISLAND_RESOURCE_PREVIEW='1';process.env.VERCEL_ENV='production';assert.equal((await send(owner,read)).code,503)
})
test('migration is additive, scope-restricted and locks both compare-and-swap revisions before writing',()=>{
 const sql=readFileSync(new URL('../supabase/migrations/202612260007_resource_preview.sql',import.meta.url),'utf8')
 assert.match(sql,/check \(scope = 'preview'\)/)
 assert.match(sql,/env is distinct from 'preview'/)
 assert.match(sql,/resource_preview\s+where scope=env for update/)
 assert.match(sql,/profiles\s+where scope=env and role_id=target_slot for update/)
 assert.match(sql,/profile_rev is distinct from expected_profile_revision/)
 assert.match(sql,/resource_rev is distinct from expected_resource_revision/)
 assert.match(sql,/update island_private\.profiles[\s\S]+update island_private\.resource_preview/)
 assert.match(sql,/revoke all on island_private\.resource_preview/)
})

test('actual HTTP wire + four profile clients converge on one award, disappearance, reconnect and regrowth',async t=>{
 const f=fixture(t),original=globalThis.fetch;t.after(()=>{globalThis.fetch=original})
 globalThis.fetch=async(_url,options)=>{const {access_key,player,...command}=JSON.parse(options.body);return {ok:true,json:async()=>f.rpc(access_key,player,command)}}
 const request=async(url,options)=>{
  assert.equal(url,'/api/resources')
  const res={status(n){this.code=n;return this},setHeader(){},end(body){this.body=body;return this}}
  await handler({method:options.method,headers:{authorization:options.headers.Authorization,'content-type':options.headers['Content-Type']},body:options.body},res)
  return {ok:res.code===200,status:res.code,json:async()=>JSON.parse(res.body)}
 }
 const storage=()=>({getItem:()=>null,setItem(){}})
 const connect=async player=>{
  const profile=await openProfile(player%2,f.transport(player),storage(),()=>{})
  const token=player<2?issueProfile(String(player)):issueVisitor(String(player))
  const client=resourceSync(profile,resourceSender(token,request),f.now)
  await client.refresh();return {profile,client}
 }
 const peers=await Promise.all([0,1,2,3].map(connect))
 f.advance(start+3600000);await Promise.all(peers.map(p=>p.client.refresh()))
 const pos=s=>({x:s.x,z:s.z+1.7,yaw:0})
 const site=kind=>[...previewCatalogue.sites.values()].find(s=>s.region==='home'&&s.kind===kind&&readSpot({zone:'home',seed:0,...pos(s)}))
 const tree=site('tree'),flower=site('flower'),mushroom=site('mushroom')
 for(const s of [tree,flower,mushroom]){
  const before=peers.reduce((n,p)=>n+(s.kind==='tree'?p.profile.state.home.wood:p.profile.state.home.forage?.[s.kind]??0),0)
  assert.ok(peers.every(p=>p.client.can('home',0,s.kind,s.slot)))
  const won=await Promise.all(peers.map(p=>p.client.claim('home',0,s.kind,s.slot,pos(s))))
  assert.equal(won.filter(Boolean).length,1)
  // Every participant has the canonical cooldown immediately, even losers of a stale CAS.
  assert.ok(peers.every(p=>!p.client.can('home',0,s.kind,s.slot)))
  const until=f.now()+(s.kind==='tree'?3600000:900000)
  for(const {client} of peers){
   assert.equal(client.until('home',0,s.kind,s.slot),until)
   assert.equal(s.kind==='tree'?client.cuts('home',0,s.slot+1)[s.slot]:client.forage(undefined).picked[s.slot],until)
  }
  const after=peers.reduce((n,p)=>n+(s.kind==='tree'?p.profile.state.home.wood:p.profile.state.home.forage?.[s.kind]??0),0)
  assert.equal(after-before,s.kind==='tree'?3:1)
  const rejoin=await connect(won.indexOf(true));assert.equal(rejoin.client.until('home',0,s.kind,s.slot),until)
  assert.deepEqual(rejoin.profile.state.home,peers[won.indexOf(true)].profile.state.home)
  f.advance(until);await Promise.all(peers.map(p=>p.client.refresh()))
  assert.ok(peers.every(p=>p.client.can('home',0,s.kind,s.slot)))
  assert.ok(peers.every(p=>p.client.until('home',0,s.kind,s.slot)===0))
 }
})
