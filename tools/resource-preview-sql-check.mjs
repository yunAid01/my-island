import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {resourceTransaction,previewCatalogue} from '../server/resource-preview.js'
import {pack,unpack} from '../server/village-rows.js'
import {settlement} from '../src/world/land/settlement.ts'
// Existing local-only PostgreSQL WASM; do not install a hosted/runtime dependency.
const module=process.argv[2]??'.local-only/db-pilot/node_modules/@electric-sql/pglite/dist/index.js'
const {PGlite}=await import(pathToFileURL(resolve(module)).href)
const db=await PGlite.create()
const key='a'.repeat(64),production='b'.repeat(64),bad='c'.repeat(64)
const env={...process.env}
Object.assign(process.env,{VERCEL_ENV:'preview',ISLAND_RESOURCE_PREVIEW:'1'})
const one=async(sql,args)=>Object.values((await db.query(sql,args)).rows[0])[0]
const wire=(id,player,c)=>one('select public.island_resource_preview_v1($1,$2,$3,$4,$5,$6,$7)',[
 id,player,c.operation,c.expected_resource_revision??null,c.expected_profile_revision??null,c.new_resources??null,c.new_profile_state??null])
const raw=(slot,revision=null,state=null,k=key)=>one('select public.island_profile_v1($1,$2,$3,$4)',[k,slot,revision,state])
const garden=(player,command)=>one('select public.island_garden_v1($1,$2,$3)',[key,player,command])
const tree=[...previewCatalogue.sites.values()].find(x=>x.region==='home'&&x.kind==='tree')
const take={op:'take',id:tree.id,generation:0},read={op:'read'}
function fixture(slot){
 const home=settlement(null);home.axe=true;home.cut[0]=Date.now()+1800000;home.forage={flower:2,mushroom:1,picked:{7:Date.now()+900000},timber:Array(8).fill(0)}
 return {version:1,role:slot,home,fish:{},gifts:[],tool:'axe',spot:{zone:'home',seed:0,x:tree.x,z:tree.z+1.7,yaw:0}}
}
const records=async()=>Promise.all([0,1].map(async slot=>unpack(slot,await raw(slot))))
const send=(role,cmd)=>resourceTransaction(key,role,cmd,wire)
try{
 await db.exec('create role anon; create role authenticated;')
 for(const name of ['202612200001_island_profiles.sql','202612200002_shared_garden.sql'])await db.exec(await readFile('supabase/migrations/'+name,'utf8'))
 await db.query("insert into island_private.save_keys values ('preview',sha256(convert_to($1,'UTF8'))),('production',sha256(convert_to($2,'UTF8')))",[key,production])
 await db.exec('set role anon')
 const bed={dug:true,crop:1,watered:100},beds=Array.from({length:4},()=>structuredClone(bed))
 for(const slot of [0,1])assert.equal((await raw(slot,0,pack(slot,{owner:{revision:1,state:fixture(slot)},visitor:{revision:1,state:fixture(slot)},letters:[],
  farm:slot===0?{revision:4,plots:beds,receipts:[[2,0,0],[0,1,0]]}:null},1))).revision,1)
 await garden(0,{op:'seed',plots:beds});assert((await garden(0,{op:'harvest',index:0,crop:1,expected:bed})).changed)
 const oldGarden=await garden(0,{op:'read'}),oldRows=await Promise.all([0,1].map(slot=>raw(slot))),oldPrivate=await records()
 const sentinel={version:1,role:0,tag:'production-sentinel'}
 assert.equal((await raw(0,0,sentinel,production)).revision,1)
 await db.exec('reset role')
 await db.exec(await readFile('supabase/migrations/202612260007_resource_preview.sql','utf8'))
 assert.equal(await one("select to_regclass('island_private.world_profiles')::text"),null)
 await db.exec('set role anon')
 assert.deepEqual(await Promise.all([0,1].map(slot=>raw(slot))),oldRows)
 await assert.rejects(wire(production,0,{operation:'read'}))
 await assert.rejects(wire(bad,0,{operation:'read'}))
 await assert.rejects(wire(key,4,{operation:'read'}))
 await assert.rejects(db.query('select * from island_private.resource_preview'))
 const first=await send(0,read)
 assert.equal(first.status,200);assert.ok(first.data.availableAt-first.data.now>3590000)
 assert.equal((await send(0,take)).status,423)
 // Local database administrator advances the fixture cutoff instead of waiting
 // an hour; the actual SQL initialization above proved the server-clock quarantine.
 await db.exec('reset role')
 await db.exec("update island_private.resource_preview set state=jsonb_set(state,'{availableAt}','0'::jsonb)")
 await db.exec('set role anon')
 const results=await Promise.all([0,1,2,3].map(role=>send(role,take)))
 assert.equal(results.filter(r=>r.status===200&&r.data.changed).length,1)
 const after=await records()
 assert.equal(after.flatMap(r=>[r.owner,r.visitor]).reduce((sum,r)=>sum+r.state.home.wood,0),3)
 assert.equal(after.flatMap(r=>[r.owner,r.visitor]).reduce((sum,r)=>sum+r.state.home.miles,0),4*130+30)
 assert.deepEqual(after.map(r=>r.farm),oldPrivate.map(r=>r.farm))
 for(const [i,r] of after.entries())for(const slot of ['owner','visitor']){
  assert.deepEqual(r[slot].state.home.cut,oldPrivate[i][slot].state.home.cut)
  assert.deepEqual(r[slot].state.home.forage.picked,oldPrivate[i][slot].state.home.forage.picked)
 }
 const field=await wire(key,0,{operation:'read'}),before=await raw(0),next=structuredClone(field.resource_state)
 next.world.revision++
 const command={operation:'claim',expected_resource_revision:field.resource_revision,expected_profile_revision:before.revision,new_resources:next,new_profile_state:before.state}
 // Each stale CAS fails before either write.
 assert.deepEqual(await wire(key,0,{...command,expected_resource_revision:0+field.resource_revision-1}),{conflict:true})
 assert.deepEqual(await wire(key,0,{...command,expected_profile_revision:before.revision-1}),{conflict:true})
 assert.deepEqual(await raw(0),before)
 // A late SQL CHECK violation occurs after profile UPDATE. The entire function
 // transaction must roll back, retaining both original physical revisions.
 await assert.rejects(wire(key,0,{...command,new_resources:{...next,padding:'x'.repeat(100000)}}))
 assert.deepEqual(await raw(0),before)
 const afterFailure=await wire(key,0,{operation:'read'})
 assert.equal(afterFailure.resource_revision,field.resource_revision);assert.deepEqual(afterFailure.resource_state,field.resource_state)
 assert.equal((await send(3,take)).status,409)
 assert.deepEqual((await garden(0,{op:'read'})).receipts,oldGarden.receipts)
 assert.deepEqual(await raw(0,null,null,production),{revision:1,state:sentinel})
 console.log('PASS actual PostgreSQL WASM: 001/002/007 only, 4 authenticated roles, both CAS conflicts, constraint rollback after profile UPDATE, quarantine, legacy profile/garden/production isolation.')
}finally{
 await db.close();for(const k of Object.keys(process.env))if(!Object.hasOwn(env,k))delete process.env[k];Object.assign(process.env,env)
}
