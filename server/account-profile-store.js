import {createHash} from 'node:crypto'
import {accountWireSlot,joinAccountProfile,splitAccountProfile} from './account-profile-fields.js'
import {permittedAccountCosmetics} from './account-profile-policy.js'
const natural=n=>Number.isSafeInteger(n)&&n>=0
const exact=(o,keys)=>o&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).length===keys.length&&keys.every(k=>Object.hasOwn(o,k))
const validRow=r=>r&&natural(r.revision)&&(r.revision===0?r.state===null:r.state&&typeof r.state==='object'&&!Array.isArray(r.state))
const result=(status,data)=>({status,data})
const canonical=v=>Array.isArray(v)?v.map(canonical):v&&typeof v==='object'?Object.fromEntries(Object.keys(v).sort().map(k=>[k,canonical(v[k])])):v
const equal=(a,b)=>JSON.stringify(canonical(a))===JSON.stringify(canonical(b))
const opId=(identity,parts)=>{
 const h=createHash('sha256').update(JSON.stringify(canonical([identity.accountId,identity.worldId,...parts]))).digest('hex')
 return h.slice(0,8)+'-'+h.slice(8,12)+'-'+h.slice(12,16)+'-'+h.slice(16,20)+'-'+h.slice(20,32)
}
const legacyMember=m=>m.role<2||m.worldId==='janghowon'
const sameIdentity=(a,m)=>a?.accountId===m.accountId&&a.worldId===m.worldId&&a.role===m.role
export function accountProfileCommand(body){
 return exact(body,['op'])&&['load','load-existing'].includes(body.op)||exact(body,['op','revision','state'])&&body.op==='save'&&natural(body.revision)&&body.revision<Number.MAX_SAFE_INTEGER
}
// DB active_session checks canonical account/world/lease for each read/commit.
// Existing browser revision is the GLOBAL asset revision. Each profile save
// advances it plus the chosen local estate revision under one SQL transaction.
export async function accountProfileTransaction(m,body,rpc,includeEstate=false){
 const slot=accountWireSlot(m?.role)
 if(slot===null||!m||typeof m.nonce!=='string'||!accountProfileCommand(body))return result(400)
 let requested
 if(body.op==='save'){
  requested=splitAccountProfile(body.state,slot)
  if(!requested||m.role!==0&&Object.hasOwn(requested.assets,'boksul'))return result(400)
 }
 for(let attempt=0;attempt<5;attempt++){
  const row=await rpc('read',{p_nonce:m.nonce})
  if(!sameIdentity(row?.identity,m)||!validRow(row?.assets)||!validRow(row?.estate))return result(403)
  const {assets,estate}=row
  if(!assets.state&&estate.state)return result(409,{code:'invalid-partition'})
  // Existing Kkuik roles must be mapped once, by an approved migration, never
  // assigned a fresh wallet or silently imported from the local browser.
  if(!assets.state&&legacyMember(m))return result(409,{code:'legacy-migration-required'})
  const combined=joinAccountProfile(assets.state,estate.state,slot)
  if(!combined||m.role!==0&&Object.hasOwn(combined,'boksul'))return result(409,{code:'invalid-partition'})
  const commit=async(next,writeAssets,writeEstate)=>{
   const a=writeAssets?assets.revision:null,e=writeEstate?estate.revision:null
   const pa=writeAssets?next.assets:null,pe=writeEstate?next.estate:null
   const saved=await rpc('commit',{p_nonce:m.nonce,p_operation:opId(m,[a,pa,e,pe]),p_asset_rev:a,p_assets:pa,
    p_estate_rev:e,p_estate:pe,p_world_rev:null,p_world:null})
   if(saved?.conflict===true)return null
   if(saved?.assetsRevision!==assets.revision+Number(writeAssets)||saved?.estateRevision!==estate.revision+Number(writeEstate))throw Error('Invalid account commit')
   return saved
  }
  if(!assets.state||!estate.state){
   if(body.op!=='load')return result(409,{code:'load-required'})
   const next=splitAccountProfile(combined,slot)
   const saved=await commit(next,!assets.state,!estate.state)
   if(!saved)continue
   return result(200,{revision:saved.assetsRevision,state:combined})
  }
  if(body.op==='load'||body.op==='load-existing')return result(200,{revision:assets.revision,state:combined,...(includeEstate?{estateRevision:estate.revision}:{})})
  // A response lost after commit can be replayed without a second write.
  if(body.revision===assets.revision-1&&equal(body.state,combined))return result(200,{revision:assets.revision})
  if(body.revision!==assets.revision)return result(409,{code:'stale-profile'})
  // Validate against the SAME current row used for CAS, not a client copy
  // or a separate earlier read. Recheck on every conflict retry.
  if(!permittedAccountCosmetics(combined,body.state))return result(403,{code:'domain-action-required'})
  // Other worlds may retain a planted orchard/cooldown. Do not delete the
  // associated global inventory object on a save in this world.
  if(['forage','insects','orchard','mine'].some(k=>Object.hasOwn(assets.state.home,k)&&!Object.hasOwn(requested.assets.home,k)))
   return result(409,{code:'preserve-global-inventory'})
  const saved=await commit(requested,true,true)
  if(saved)return result(200,{revision:saved.assetsRevision})
 }
 return result(409,{code:'concurrent-profile'})
}
