import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {giftPreview} from '../server/gift-preview.js'
import {pack,unpack} from '../server/village-rows.js'
import {settlement} from '../src/world/settlement.ts'
const {PGlite}=await import(pathToFileURL(resolve(process.argv[2]??'.local-only/db-pilot/node_modules/@electric-sql/pglite/dist/index.js')).href)
const db=await PGlite.create(),key='a'.repeat(64),prod='b'.repeat(64)
const one=async(sql,args)=>Object.values((await db.query(sql,args)).rows[0])[0]
const raw=(slot,rev=null,state=null,k=key)=>one('select public.island_profile_v1($1,$2,$3,$4)',[k,slot,rev,state])
const wire=(player,w={},k=key)=>one('select public.island_gift_preview_v1($1,$2,$3,$4,$5,$6)',[k,player,w.expectedGift??null,w.expectedRows??null,w.newGift??null,w.newProfile??null])
const send=(player,command)=>giftPreview({player,member:null},command,{read:()=>wire(player),write:w=>wire(player,w)})
const fixture=slot=>{const home=settlement(null);home.stock[0]=5;home.decor=[['cropbarrel',10,20,0]];return {version:1,role:slot,home,fish:{},gifts:[],tool:'',spot:{zone:'home',seed:0,x:10,z:20,yaw:0}}}
const profile=async role=>{const v=unpack(role%2,await raw(role%2));return role<2?v.owner:v.visitor}
try{
 await db.exec('create role anon; create role authenticated')
 for(const name of ['202612200001_island_profiles.sql','202612200002_shared_garden.sql'])await db.exec(await readFile('supabase/migrations/'+name,'utf8'))
 await db.query("insert into island_private.save_keys values('preview',sha256(convert_to($1,'UTF8'))),('production',sha256(convert_to($2,'UTF8')))",[key,prod])
 await db.exec('set role anon')
 for(const slot of [0,1])assert.equal((await raw(slot,0,pack(slot,{owner:{revision:1,state:fixture(slot)},visitor:{revision:1,state:fixture(slot)},letters:[],farm:null},1))).revision,1)
 const oldRows=await Promise.all([raw(0),raw(1)])
 await raw(0,0,{version:1,role:0,tag:'production-sentinel'},prod)
 const sentinel=await raw(0,null,null,prod)
 await db.exec('reset role');await db.exec(await readFile('supabase/migrations/202612260009_gift_preview.sql','utf8'));await db.exec('set role anon')
 assert.deepEqual(await Promise.all([raw(0),raw(1)]),oldRows)
 await assert.rejects(wire(0,{},prod));await assert.rejects(wire(4));await assert.rejects(db.query('select * from island_private.gift_preview'))
 const put={op:'put',id:'synthetic-gift-0001',revision:0,profileRevision:1,barrel:'0-cropbarrel',good:'crop:0',n:3}
 assert((await send(3,put)).changed);assert.equal((await profile(3)).state.home.stock[0],2)
 const take=role=>({op:'take',id:'synthetic-take-000'+role,revision:1,profileRevision:1,from:3,seq:1})
 const winners=await Promise.all([send(0,take(0)),send(2,take(2))]);assert.equal(winners.filter(v=>v.changed).length,1)
 const winner=winners[0].changed?0:2;assert((await send(winner,take(winner))).replay)
 assert.equal((await Promise.all([0,1,2,3].map(profile))).reduce((n,p)=>n+p.state.home.stock[0],0),20)
 const before=await wire(1),target=before.rows[1],w={expectedGift:before.revision,expectedRows:before.rows.map(r=>r.revision),newGift:{...before.state,extra:'x'.repeat(66000)},newProfile:target.state}
 // Late side ledger CHECK violation (after profile update) aborts both writes.
 await assert.rejects(wire(1,w));assert.deepEqual((await wire(1)).rows,before.rows);assert.deepEqual((await wire(1)).state,before.state)
 assert.deepEqual(await wire(1,{...w,expectedGift:before.revision-1,newGift:before.state}),{conflict:true})
 assert.deepEqual(await raw(0,null,null,prod),sentinel)
 console.log('PASS 001/002/009 actual local PostgreSQL: four seats, atomic CAS, one winner, replay, late rollback, legacy and production rows intact')
}finally{await db.close()}
