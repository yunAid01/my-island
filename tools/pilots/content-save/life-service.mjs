import {randomUUID} from 'node:crypto'
import {splitAccountProfile,joinAccountProfile} from '../../../server/account-profile-fields.js'
import {growthStage,species} from '../../../src/world/construction/garden.ts'
import {applyLife} from './life-rules.mjs'
const exact=(o,keys)=>o&&Object.getPrototypeOf(o)===Object.prototype&&Object.keys(o).length===keys.length&&keys.every(k=>Object.hasOwn(o,k))
const rev=n=>Number.isSafeInteger(n)&&n>0&&n<Number.MAX_SAFE_INTEGER
const validLife=(s,world)=>exact(s,['version','job','garden'])&&s.version===1&&
 (s.job===null||exact(s.job,['from','finishedAt'])&&Number.isInteger(s.job.from)&&s.job.from>=0&&s.job.from<3&&rev(s.job.finishedAt))&&
 s.garden?.worldId===world&&s.garden.members?.length===1&&s.garden.members[0]==='owner'&&rev(s.garden.revision+1)&&
 [s.garden.inventory,s.garden.specimens].every(list=>Array.isArray(list)&&list.length<=48&&list.every(v=>
 v?.owner==='owner'&&Object.hasOwn(species,v.species)&&typeof v.id==='string'&&v.id.length>0&&v.id.length<=128))&&
 s.garden.inventory.every(v=>['seed','sapling'].includes(v.source))&&s.garden.specimens.length<=12&&
 s.garden.specimens.every(v=>v.zone==='personal'&&rev(v.plantedAt)&&rev(v.sproutAt)&&rev(v.matureAt)&&
  v.plantedAt<=v.sproutAt&&v.sproutAt<=v.matureAt)&&
 new Set([...s.garden.inventory,...s.garden.specimens].map(v=>v.id)).size===s.garden.inventory.length+s.garden.specimens.length
// Fail closed for missing personal records. No migration, fallback or world creation.
export function lifeService(rpc,clock=Date.now){
 async function run(m,body){
  if(!m||![0,1].includes(m.role)||![m.accountId,m.nonce,m.worldId].every(x=>typeof x==='string'&&x.trim()))return {status:403}
  const reading=body?.op==='life-read'
  if(reading?!exact(body,['op']):!exact(body,['op','revision','estateRevision','action'])||body.op!=='life'||
   !rev(body.revision)||!rev(body.estateRevision)||!Array.isArray(body.action))return {status:400}
  const {identity,assets,estate}=await rpc('read',{p_nonce:m.nonce})
  if(identity?.accountId!==m.accountId||identity.worldId!==m.worldId||identity.role!==m.role)return {status:403}
  if(!assets?.state||!estate?.state||!rev(assets.revision)||!rev(estate.revision))return {status:409}
  const life=structuredClone(estate.privateLife),base=estate.state
  const state=joinAccountProfile(assets.state,base,m.role),now=clock()
  if(!rev(now)||!validLife(life,m.worldId)||!state||m.role!==0&&Object.hasOwn(state,'boksul'))return {status:409}
  const version={revision:assets.revision,estateRevision:estate.revision}
  if(reading){
   const seed=v=>({id:v.id,name:species[v.species].name})
   const plants=life.garden.specimens.map(v=>({...seed(v),stage:growthStage(v,now),watered:v.wateredAt!==undefined}))
   return {status:200,data:{...version,state,job:life.job,seat:m.role,seeds:life.garden.inventory.map(seed),plants}}
  }
  if(body.revision!==assets.revision||body.estateRevision!==estate.revision||
     !applyLife(state,life,m.role,body.action,now))return {status:409}
  const parts=splitAccountProfile(state,m.role)
  if(!parts||!validLife(life,m.worldId))return {status:409}
  if(Buffer.byteLength(JSON.stringify(life))>16384)return {status:413}
  if(Buffer.byteLength(JSON.stringify({op:'save',revision:assets.revision+1,state}))>49152||
   Buffer.byteLength(JSON.stringify(parts.estate))>49152)return {status:413}
  const saved=await rpc('commit',{p_nonce:m.nonce,p_operation:randomUUID(),p_asset_rev:assets.revision,p_assets:parts.assets,
   p_estate_rev:estate.revision,p_estate:parts.estate,p_life:life,p_world_rev:null,p_world:null})
  if(saved?.conflict)return {status:409}
  if(saved?.assetsRevision!==assets.revision+1||saved.estateRevision!==estate.revision+1)return {status:503}
  return {status:200,data:{revision:saved.assetsRevision,estateRevision:saved.estateRevision}}
 }
 return {run}
}
