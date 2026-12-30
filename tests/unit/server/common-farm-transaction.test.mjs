import test from 'node:test'
import assert from 'node:assert/strict'
import {commonFarm,commonScope} from '../../../server/common-farm-transaction.js'
import {unpack,pack} from '../../../server/village-rows.js'
import {settlement} from '../../../src/world/land/settlement.ts'
import {tendFree} from '../../../src/world/farming/free-farm.ts'

const spot={x:-30,z:-39}
const identity=player=>({player,member:null})
function fixture(role,crop){
 const home=settlement(null)
 home.seeds=[3,3,3,3];home.can=true
 const personal={x:-27,z:-39};tendFree(home,'home',0,personal,'dig',0,1);tendFree(home,'home',0,personal,'plant',crop,1)
 return {version:1,role,home,fish:{},gifts:[],tool:'',spot:{zone:'home',seed:0,x:0,z:1,yaw:0}}
}
function mock(){
 const rows=[0,1].map(slot=>({revision:1,state:pack(slot,{
  owner:{revision:1,state:fixture(slot,slot)},visitor:{revision:1,state:fixture(slot,slot+2)},letters:[],farm:null
 },1)}))
 let field={revision:0,state:null}
 return {
  async read(id){return structuredClone({field,profile:rows[id.player%2]})},
  async write(id,cmd){
   const slot=id.player%2
   if(cmd.expectedField!==field.revision||cmd.expectedProfile!==rows[slot].revision)return {conflict:true}
   const revision=field.revision+1,profileRevision=rows[slot].revision+1
   field={revision,state:structuredClone(cmd.newField)};rows[slot]={revision:profileRevision,state:structuredClone(cmd.newProfile)}
   return {revision,profileRevision}
  },
  profile(player){const slot=player%2,v=unpack(slot,rows[slot]);return structuredClone(player<2?v.owner:v.visitor)}
 }
}
test('all four Kkuik roles share one field; CAS commits seed and crop to the actual actor profile only',async()=>{
 const storage=mock(),send=(seat,command,now=1)=>commonFarm(identity(seat),command,storage,now)
 const command=(op,revision,seat)=>({op,revision,profileRevision:storage.profile(seat).revision,region:'home',seed:0,spot,crop:3})
 const initial=[0,1,2,3].map(i=>storage.profile(i))
 assert.deepEqual([0,1,2,3].map(i=>commonScope(identity(i)).world),Array(4).fill('kkuik'))
 const digs=await Promise.all([send(0,command('dig',0,0)),send(2,command('dig',0,2))])
 assert.equal(digs.filter(r=>r.changed).length,1)
 assert((await send(2,command('plant',1,2))).changed)
 assert.equal(storage.profile(2).state.home.seeds[3],2)
 for(const seat of [0,1,2,3]){
  assert.equal((await send(seat,{op:'read'})).plots[0].crop,3)
  assert.deepEqual(storage.profile(seat).state.home.freePlots,initial[seat].state.home.freePlots)
 }
 assert((await send(1,command('water',2,1),1000)).changed)
 const stale=command('harvest',3,3)
 const picks=await Promise.all([send(3,stale,151000),send(0,command('harvest',3,0),151000)])
 assert.equal(picks.filter(r=>r.changed).length,1)
 assert.equal((await send(3,stale,151000)).changed,false)
 assert.equal([0,1,2,3].reduce((sum,i)=>sum+(storage.profile(i).state.home.stock[3]??0),0),1)
 assert.equal(storage.profile(2).state.home.seeds[3],2)
})
test('scope validates seat and isolates signed-world identities',()=>{
 assert.equal(commonScope({player:2,member:{world:'hyoseon-hyerin',role:2}}).capacity,3)
 assert.throws(()=>commonScope({player:3,member:{world:'hyoseon-hyerin',role:3}}))
 assert.throws(()=>commonScope({player:0,member:{world:'gang-park-park-min',role:1}}))
})

test('server rejects overlapping private fields and reserved terrain before authoritative CAS',async()=>{
 const storage=mock(),cmd=spot=>({op:'dig',revision:0,profileRevision:1,region:'home',seed:0,spot})
 for(const p of [{x:-27,z:-39},{x:0,z:0}]){
  const before=storage.profile(2)
  assert.equal((await commonFarm(identity(2),cmd(p),storage,1)).changed,false)
  assert.deepEqual(storage.profile(2),before)
 }
 assert.equal((await commonFarm(identity(2),{op:'read'},storage,1)).revision,0)
})
