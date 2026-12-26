import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {resourceTransaction,previewCatalogue,resourceCommand} from '../server/resource-preview.js'
import {pack,unpack} from '../server/village-rows.js'
import {issueProfile} from '../server/profile-token.js'
import {issueVisitor} from '../server/guest-ticket.js'
import handler from '../api/resources.js'
import {actualCatalog} from '../tools/pilots/shared-resources/actual-catalog.mjs'
import {settlement} from '../src/world/settlement.ts'

const key='1'.repeat(64),start=1700000000000
const tree=[...previewCatalogue.sites.values()].find(x=>x.region==='home'&&x.kind==='tree')
const flower=[...previewCatalogue.sites.values()].find(x=>x.region==='home'&&x.kind==='flower')
const read={op:'read'},take=(s,generation=0)=>({op:'take',id:s.id,generation})
function profile(slot){
 const home=settlement(null);home.axe=true;home.cut[0]=start+3600000
 return {version:1,role:slot,home,fish:{},gifts:[],tool:'axe',spot:{zone:'home',seed:0,x:tree.x,z:tree.z+1.7,yaw:0}}
}
function fixture(t){
 const env={...process.env}
 t.after(()=>{for(const k of Object.keys(process.env))if(!Object.hasOwn(env,k))delete process.env[k];Object.assign(process.env,env)})
 Object.assign(process.env,{VERCEL_ENV:'preview',ISLAND_RESOURCE_PREVIEW:'1',ISLAND_PASS:'local-only-test-pass-123',ISLAND_SAVE_KEY:'2'.repeat(64),ISLAND_SAVE_PREVIEW_KEY:key})
 const rows=[0,1].map(slot=>({revision:2,state:pack(slot,{owner:{revision:1,state:profile(slot)},visitor:{revision:1,state:profile(slot)},letters:[],farm:null},2)}))
 let resource=null,revision=0,now=start,forceConflict=false
 // In-memory atomic RPC model for runtime contract tests; not PostgreSQL.
 function rpc(_key,player,c){
  assert.equal(_key,key);const slot=player%2,row=rows[slot]
  if(c.operation==='read')return {now,resource_revision:revision,resource_state:structuredClone(resource),profile_revision:row.revision,profile_state:structuredClone(row.state)}
  if(c.expected_resource_revision!==revision)return {conflict:true}
  if(c.operation==='init'){resource={...c.new_resources,availableAt:now+3600000};revision++;return {ok:true}}
  if(forceConflict){forceConflict=false;row.revision++;return {conflict:true}}
  if(c.expected_profile_revision!==row.revision)return {conflict:true}
  rows[slot]={revision:row.revision+1,state:structuredClone(c.new_profile_state)}
  resource=structuredClone(c.new_resources);revision++
  return {ok:true}
 }
 return {rpc,advance:n=>{now=n},conflict:()=>{forceConflict=true},row:i=>unpack(i,rows[i]),move(player,s){
  const slot=player%2,row=rows[slot],data=unpack(slot,row),record=player<2?data.owner:data.visitor
  record.state.spot={zone:s.region,seed:s.seed,x:s.x,z:s.z+1.7,yaw:0}
  record.revision++;rows[slot]={revision:row.revision+1,state:pack(slot,data,row.revision+1)}
 }}
}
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
