import {randomUUID} from 'node:crypto'
import {accountWireSlot,joinAccountProfile,splitAccountProfile} from '../../../server/account-profile-fields.js'
import {decorShop,buyDecor} from '../../../src/world/plaza/village-decor.ts'

const revision=n=>Number.isSafeInteger(n)&&n>0&&n<Number.MAX_SAFE_INTEGER
const keys=['op','revision','estateRevision']
// Offline pilot only. The caller must obtain member from a verified session.
// No browser state, import, account creation, reward or shared-world writes.
export async function purchaseBench(member,command,rpc){
 const slot=accountWireSlot(member?.role)
 if(slot===null||![member.accountId,member.worldId,member.nonce].every(s=>typeof s==='string'&&s.trim()))return {status:403}
 if(!command||Object.getPrototypeOf(command)!==Object.prototype||Object.keys(command).length!==keys.length||
  !keys.every(k=>Object.hasOwn(command,k))||command.op!=='buy-bench'||!revision(command.revision)||!revision(command.estateRevision))return {status:400}
 const {nonce,accountId,worldId,role}=member,{revision:a,estateRevision:e}=command
 try{
  const row=await rpc('read',{p_nonce:nonce})
  if(row?.identity?.accountId!==accountId||row.identity.worldId!==worldId||row.identity.role!==role)return {status:403}
  if(!row.assets?.state||!row.estate?.state||row.assets.revision!==a||row.estate.revision!==e)return {status:409}
  const profile=joinAccountProfile(row.assets.state,row.estate.state,slot)
  if(!profile||role!==0&&Object.hasOwn(profile,'boksul'))return {status:409}
  if(buyDecor(profile.home,decorShop.findIndex(d=>d.kind==='bench')))return {status:409}
  const next=splitAccountProfile(profile,slot)
  if(!next)return {status:409}
  if(Buffer.byteLength(JSON.stringify({op:'save',revision:a+1,state:profile}))>48*1024)return {status:413}
  const saved=await rpc('commit',{p_nonce:nonce,p_operation:randomUUID(),p_asset_rev:a,p_assets:next.assets,
   p_estate_rev:e,p_estate:next.estate,p_world_rev:null,p_world:null})
  if(saved?.conflict===true)return {status:409}
  if(saved?.assetsRevision!==a+1||saved.estateRevision!==e+1)return {status:503}
  return {status:200,revision:a+1,estateRevision:e+1}
 }catch{return {status:503}}
}
