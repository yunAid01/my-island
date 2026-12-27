import test from 'node:test'
import assert from 'node:assert/strict'
import {randomUUID} from 'node:crypto'
import {initialAccountProfile,splitAccountProfile} from '../server/account-profile-fields.js'
import {accountProfileTransaction} from '../server/account-profile-store.js'
function fixture(){
 const m={accountId:randomUUID(),worldId:'dkrc',role:4,nonce:randomUUID()}
 const current=initialAccountProfile(0);current.wardrobe={owned:[0,1],wearing:0}
 const {assets,estate}=splitAccountProfile(current,0)
 const row={identity:{accountId:m.accountId,worldId:m.worldId,role:m.role},assets:{revision:1,state:assets},estate:{revision:1,state:estate}}
 let writes=0,race=false
 const rpc=async(op,p)=>{
  if(op==='read')return structuredClone(row)
  assert.equal(op,'commit')
  if(race){race=false;row.assets.revision++;row.assets.state.home.miles+=20;return {conflict:true}}
  writes++;assert.equal(p.p_asset_rev,row.assets.revision);assert.equal(p.p_estate_rev,row.estate.revision)
  row.assets={revision:row.assets.revision+1,state:p.p_assets};row.estate={revision:row.estate.revision+1,state:p.p_estate}
  return {assetsRevision:row.assets.revision,estateRevision:row.estate.revision}
 }
 const send=(state,revision=1)=>accountProfileTransaction(m,{op:'save',revision,state},rpc)
 return {current,row,send,writes:()=>writes,inject:()=>race=true}
}
test('account preview save rejects forged money, planted crop and unowned wardrobe; allows only owned cosmetic CAS',async()=>{
 const f=fixture()
 for(const mutate of [s=>s.home.miles+=1,s=>s.home.plots[0]={dug:true,crop:1,watered:1},
  s=>{s.wardrobe.owned.push(2);s.wardrobe.wearing=2}]){
  const s=structuredClone(f.current);mutate(s)
  assert.equal((await f.send(s)).status,403)
 }
 assert.equal(f.writes(),0)
 const s=structuredClone(f.current);s.wardrobe.wearing=1;s.looks[0]=2
 assert.equal((await f.send(s)).data.revision,2);assert.equal((await f.send(s)).data.revision,2)
 assert.equal(f.writes(),1)
 assert.equal(f.row.assets.state.home.miles,130)
})
test('reward committed concurrently cannot be overwritten by a formerly legal wardrobe save',async()=>{
 const f=fixture(),s=structuredClone(f.current);s.wardrobe.wearing=1;f.inject()
 assert.equal((await f.send(s)).status,409)
 assert.equal(f.writes(),0);assert.equal(f.row.assets.state.home.miles,150)
 assert.equal(f.row.assets.state.wardrobe.wearing,0)
})
