import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {huntCatalog,huntTransaction} from '../server/hunt-preview.js'
import {pack,unpack} from '../server/village-rows.js'
import {settlement} from '../src/world/land/settlement.ts'
const {PGlite}=await import(pathToFileURL(resolve(process.argv[2]??'.local-only/db-pilot/node_modules/@electric-sql/pglite/dist/index.js')).href)
const db=await PGlite.create(),key='a'.repeat(64),production='b'.repeat(64),bad='c'.repeat(64)
const env={...process.env}
Object.assign(process.env,{VERCEL_ENV:'preview',ISLAND_HUNT_PREVIEW:'1'})
const one=async(sql,args)=>Object.values((await db.query(sql,args)).rows[0])[0]
const wire=(k,player,c)=>one('select public.island_hunt_preview_v1($1,$2,$3)',[k,player,c])
const raw=(slot,revision=null,state=null,k=key)=>one('select public.island_profile_v1($1,$2,$3,$4)',[k,slot,revision,state])
const read={op:'read'},redeem={op:'redeem'}
const target=huntCatalog.find(m=>m.hp===12)
const strike={op:'attack',region:target.region,slot:target.slot,generation:0,sequence:1}
const send=(role,command)=>huntTransaction(key,role,command,wire)
const state=()=>Promise.all([0,1].map(async slot=>unpack(slot,await raw(slot))))
const find=r=>r.data.monsters.find(m=>m.region===target.region&&m.slot===target.slot)
const fixture=slot=>{const home=settlement(null);home.gear[1]=1;home.forged=['sword'];return {version:1,role:slot,home,fish:{},gifts:[],tool:'sword',spot:{zone:target.region,seed:0,x:target.x,z:target.z,yaw:0}}}
try{
 await db.exec('create role anon; create role authenticated;')
 for(const name of ['202612200001_island_profiles.sql','202612200002_shared_garden.sql'])await db.exec(await readFile('supabase/migrations/'+name,'utf8'))
 await db.query("insert into island_private.save_keys values ('preview',sha256(convert_to($1,'UTF8'))),('production',sha256(convert_to($2,'UTF8')))",[key,production])
 await db.exec('set role anon')
 for(const slot of [0,1])assert.equal((await raw(slot,0,pack(slot,{owner:{revision:1,state:fixture(slot)},visitor:{revision:1,state:fixture(slot)},letters:[],farm:null},1))).revision,1)
 const before=await Promise.all([0,1].map(slot=>raw(slot)))
 const sentinel={version:1,role:0,tag:'production-sentinel'}
 assert.equal((await raw(0,0,sentinel,production)).revision,1)
 await db.exec('reset role')
 await db.exec(await readFile('supabase/migrations/202612260008_shared_hunt_preview.sql','utf8'))
 assert.equal(await one("select to_regclass('island_private.world_profiles')::text"),null)
 await db.exec('set role anon')
 assert.deepEqual(await Promise.all([0,1].map(slot=>raw(slot))),before)
 for(const k of [production,bad])await assert.rejects(wire(k,0,read))
 await assert.rejects(wire(key,4,read))
 await assert.rejects(db.query('select * from island_private.hunt_preview_roles'))
 const initial=await send(0,read);assert.equal(find(initial).hp,12);assert.ok(initial.data.availableAt-initial.data.now>=49000)
 assert.equal((await send(0,strike)).status,423)
 await db.exec('reset role');await db.exec('update island_private.hunt_preview_clock set available_at=1');await db.exec('set role anon')
 assert.equal((await send(0,{...strike,power:99})).status,400)
 for(let role=0;role<4;role++){
  const result=await send(role,strike)
  assert.equal(result.status,200,JSON.stringify(result))
  assert.equal(find(result).hp,12-(role+1)*3)
  assert.equal(Object.hasOwn(result.data,'profile_state'),false)
 }
 assert.deepEqual(await Promise.all([0,1].map(slot=>raw(slot))),before)
 const dead=await send(0,read);assert.equal(find(dead).hp,0);assert.ok(find(dead).deadUntil>dead.data.now)
 const pending=await Promise.all([0,1,2,3].map(async role=>(await send(role,read)).data.pending))
 assert.ok(pending.every(p=>p[0]>0))
 assert.equal((await send(0,strike)).data.replayed,true)
 assert.deepEqual((await send(0,read)).data.pending,pending[0])
 // Stale physical profile CAS and changed receipt snapshot both fail without credit.
 const original=await raw(0)
 const invalid={op:'redeem',expected_profile_revision:original.revision,new_profile_state:original.state,expected_pending:pending[0]}
 assert.deepEqual(await wire(key,0,{...invalid,expected_profile_revision:original.revision-1}),{conflict:true})
 assert.deepEqual(await wire(key,0,{...invalid,expected_pending:[0,0,0,0]}),{conflict:true})
 // SQL row-size check fails at UPDATE: transaction leaves pending intact.
 await assert.rejects(wire(key,0,{...invalid,new_profile_state:{...original.state,padding:'x'.repeat(70000)}}))
 assert.deepEqual(await raw(0),original);assert.deepEqual((await send(0,read)).data.pending,pending[0])
 for(const role of [0,2,1,3]){
  const out=await send(role,redeem);assert.equal(out.status,200);assert.equal(out.data.changed,true)
  assert.equal(out.data.home.miles,130+pending[role][0]);assert.deepEqual(out.data.pending,[0,0,0,0])
  assert.equal((await send(role,redeem)).data.changed,false)
 }
 const records=await state()
 for(const role of [0,1,2,3]){const saved=records[role%2][role<2?'owner':'visitor']
  assert.equal(saved.state.home.miles,130+pending[role][0]);assert.equal(saved.revision,2)}
 assert.deepEqual(await raw(0,null,null,production),{revision:1,state:sentinel})
 // Advance only this synthetic private fixture's timer; no hosted database.
 await db.exec('reset role')
 await db.query("update island_private.hunt_preview_monsters set dead_until=1 where region=$1 and slot=$2",[target.region,target.slot])
 await db.exec('set role anon')
 assert.equal(find(await send(0,read)).generation,1)
 assert.equal((await send(0,{...strike,sequence:2})).status,409)
 console.log('PASS local PostgreSQL WASM 001/002/008: four roles, shared damage, dedupe, private pending credit, profile CAS, rollback, legacy rows and production isolation.')
}finally{
 await db.close();for(const k of Object.keys(process.env))if(!Object.hasOwn(env,k))delete process.env[k];Object.assign(process.env,env)
}
