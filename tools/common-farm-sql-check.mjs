import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {mkdtempSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join,resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {commonFarm} from '../server/common-farm-transaction.js'
import {pack,unpack} from '../server/village-rows.js'
import {settlement} from '../src/world/land/settlement.ts'
import {tendFree} from '../src/world/farming/free-farm.ts'

// Use already installed local-only WASM via argument; never add deploy dependencies.
const module=process.argv[2]??'.local-only/db-pilot/node_modules/@electric-sql/pglite/dist/index.js'
const {PGlite}=await import(pathToFileURL(resolve(module)).href)
const directory=mkdtempSync(join(tmpdir(),'common-farm-pg-'))
let db=await PGlite.create(directory)
const fixed=process.argv[3]==='fixed',kind=fixed?'fixed':'free'
const key='a'.repeat(64),production='b'.repeat(64),bad='c'.repeat(64)
const gang='gang-park-park-min',hye='hyoseon-hyerin',sid='11111111-1111-4111-8111-000000000001'
const one=async(sql,args)=>Object.values((await db.query(sql,args)).rows[0])[0]
const identity=player=>({player,member:null})
const wire=(who,write={},k=key)=>one('select public.island_common_'+kind+'_farm_v1($1,$2,$3,$4,$5,$6,$7,$8)',
 [k,who.member?.world??'kkuik',who.player,who.member?.session??null,write.expectedField??null,write.newField??null,write.expectedProfile??null,write.newProfile??null])
const rawProfile=(slot,revision=null,state=null)=>one('select public.island_profile_v1($1,$2,$3,$4)',[key,slot,revision,state])
const garden=(player,command)=>one('select public.island_garden_v1($1,$2,$3)',[key,player,command])
const store={read:wire,write:wire}
const spot={x:-30,z:-39},bed={dug:true,crop:1,watered:100},beds=Array.from({length:4},()=>structuredClone(bed))
function fixture(slot,crop){
 const home=settlement(null);home.seeds=[3,3,3,3];home.can=true
 const personal={x:-27,z:-39};tendFree(home,'home',0,personal,'dig',0,1);tendFree(home,'home',0,personal,'plant',crop,1)
 return {version:1,role:slot,home,fish:{},gifts:[],tool:'',spot:{zone:'home',seed:0,x:0,z:1,yaw:0}}
}
const profile=async seat=>{const slot=seat%2,v=unpack(slot,await rawProfile(slot));return seat<2?v.owner:v.visitor}
let now=1
const send=(seat,cmd,s=store)=>commonFarm(identity(seat),cmd,s,now,kind)
const action=async(seat,op,revision)=>send(seat,{op,revision,profileRevision:(await profile(seat)).revision,region:'home',seed:0,spot,index:0,crop:3})
try{
 await db.exec('create role anon; create role authenticated;')
 for(const filename of ['202612200001_island_profiles.sql','202612200002_shared_garden.sql'])
  await db.exec(await readFile('supabase/migrations/'+filename,'utf8'))
 assert.equal(await one("select to_regclass('island_private.world_profiles')::text"),null)
 await db.query("insert into island_private.save_keys values ('preview',sha256(convert_to($1,'UTF8'))),('production',sha256(convert_to($2,'UTF8')))",[key,production])
 await db.exec('set role anon')
 for(const slot of [0,1]){
  const data={owner:{revision:1,state:fixture(slot,slot)},visitor:{revision:1,state:fixture(slot,slot+2)},letters:[],
   farm:slot===0?{revision:4,plots:beds,receipts:[[2,0,0],[0,1,0]]}:null}
  assert.equal((await rawProfile(slot,0,pack(slot,data,1))).revision,1)
 }
 await garden(0,{op:'seed',plots:beds})
 assert((await garden(0,{op:'harvest',index:0,crop:1,expected:bed})).changed)
 const oldGarden=await garden(0,{op:'read'})
 const oldVisitorFarm=unpack(0,await rawProfile(0)).farm
 const oldPrivate=await Promise.all([0,1,2,3].map(async i=>(await profile(i)).state.home.freePlots))
 const legacyRows=await Promise.all([0,1].map(slot=>rawProfile(slot)))
 const prodRow=await one('select public.island_profile_v1($1,0,0,$2)',[production,{version:1,role:0,tag:'production-sentinel'}])
 assert.equal(prodRow.revision,1)
 await db.exec('reset role')
 await db.exec(await readFile('supabase/migrations/'+(fixed?'202612260006_canonical_fixed_garden_preview.sql':'202612260005_common_free_farm_preview.sql'),'utf8'))
 assert.equal(await one('select count(*)::int from island_private.'+(fixed?'common_fixed_gardens':'common_free_fields')),0)
 assert.equal(await one("select to_regclass('island_private.world_profiles')::text"),null)
 await db.exec('set role anon')
 assert.deepEqual(await Promise.all([0,1].map(slot=>rawProfile(slot))),legacyRows)
 assert.deepEqual((await garden(0,{op:'read'})).receipts,oldGarden.receipts)
 assert.equal((await wire(identity(0))).field.revision,0)
 await assert.rejects(db.query('select * from island_private.'+(fixed?'common_fixed_gardens':'common_free_fields')))
 await assert.rejects(wire(identity(0),{},production))
 await assert.rejects(wire(identity(0),{},bad))
 await assert.rejects(wire(identity(4)))
 await assert.rejects(wire({player:0,member:{world:gang,session:sid}}))
 for(const world of [gang,hye]){
  await assert.rejects(wire({player:0,member:{world,session:sid}}))
  await assert.rejects(wire({player:0,member:{world,session:null}}))
 }
 await assert.rejects(wire({player:0,member:{world:'kkuik',session:sid}}))
 const dig=await Promise.all([action(0,'dig',0),action(2,'dig',0)])
 assert.equal(dig.filter(x=>x.changed).length,1)
 assert((await action(2,'plant',1)).changed)
 for(const seat of [0,1,2,3])assert.equal((await send(seat,{op:'read'})).plots[0].crop,3)
 // Force field CAS conflict with fresh physical profile revision. SQL must
 // roll back profile write even though that CAS ran first.
 const before=await rawProfile(0),fieldBefore=(await wire(identity(0))).field
 const staleField={expectedField:0,newField:{...fieldBefore.state,revision:1},expectedProfile:before.revision,newProfile:before.state}
 assert.deepEqual(await wire(identity(0),staleField),{conflict:true})
 assert.deepEqual(await rawProfile(0),before)
 assert.deepEqual((await wire(identity(0))).field,fieldBefore)
 // Force profile conflict with a valid next field revision: neither advances.
 assert.deepEqual(await wire(identity(0),{...staleField,expectedField:fieldBefore.revision,
  newField:{...fieldBefore.state,revision:fieldBefore.revision+1},expectedProfile:before.revision-1}),{conflict:true})
 assert.deepEqual((await wire(identity(0))).field,fieldBefore)
 now=1000;assert((await action(1,'water',2)).changed)
 now=151000
 const catches=await Promise.all([action(3,'harvest',3),action(0,'harvest',3)])
 assert.equal(catches.filter(x=>x.changed).length,1)
 assert.equal((await action(3,'harvest',3)).changed,false)
 assert.equal((await profile(2)).state.home.seeds[3],2)
 const states=await Promise.all([0,1,2,3].map(profile))
 assert.equal(states.reduce((n,p)=>n+(p.state.home.stock[3]??0),0),1)
 assert.deepEqual(states.map(p=>p.state.home.freePlots),oldPrivate)
 assert.deepEqual(unpack(0,await rawProfile(0)).farm,oldVisitorFarm)
 const legacy=await garden(0,{op:'read'})
 assert.deepEqual(legacy.plots,oldGarden.plots);assert.deepEqual(legacy.receipts,oldGarden.receipts)
 for(const world of [gang,hye])await assert.rejects(wire({player:0,member:{world,session:sid}}))
 await db.exec('reset role')
 await db.close();db=await PGlite.create(directory)
 await db.exec('set role anon')
 assert.deepEqual(await Promise.all([0,1,2,3].map(profile)),states)
 assert.equal((await send(3,{op:'read'})).revision,4)
 assert.deepEqual(await one('select public.island_profile_v1($1,0,null,null)',[production]),{revision:1,state:{version:1,role:0,tag:'production-sentinel'}})
 assert.equal((await action(3,'harvest',3)).changed,false)
 console.log('PASS '+kind+' real PostgreSQL WASM: four-role common CAS, both CAS rollback paths, owner/guest legacy crops and receipts, other-world/production/key/session isolation; legacy-only schema, persistence across DB reopen.')
}finally{await db.close()}
