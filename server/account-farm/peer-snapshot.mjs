import {accountPeerSnapshot} from '../account-peer-snapshot.mjs'
import {projectPublicFarmField} from '../../src/world/farming/account-public-field.ts'
import {workDuration} from '../../src/world/farming/farm-motion.ts'
const exact=(v,k)=>v&&typeof v==='object'&&!Array.isArray(v)&&Object.keys(v).length===k.length&&k.every(x=>Object.hasOwn(v,x))
const positive=n=>Number.isSafeInteger(n)&&n>0
const actions=new Set(['dig','plant','water','harvest'])
export function accountFarmPeerSnapshot({verify,rpc,clock=Date.now,env=process.env}){
 // Separate local preview wrapper; existing hosted peer route is unchanged
 // and cannot call the new projection through its RPC allowlist.
 return async(header,command)=>{
  if(process.env.VERCEL_ENV==='production'||env.VERCEL_ENV!=='preview'||env.ISLAND_ACCOUNT_FARM_EVENTS_PILOT!=='1')return {status:404,data:null}
  let events,field
  const reader=accountPeerSnapshot({verify,clock,env,rpc:async(name,args)=>{
   if(name!=='peers')throw Error('Unexpected farm peer query')
   const {farmEvents,farmField,...base}=await rpc('peers_farm',args);events=farmEvents;field=farmField;return base
  }})
  const r=await reader(header,command)
  if(r.status!==200)return r
  const farmField=projectPublicFarmField(field,clock())
  if(!farmField||!Array.isArray(events)||events.length>r.data.peers.length||new Set(events.map(e=>e?.role)).size!==events.length)return {status:503,data:null}
  const projected=[]
  for(const e of events){
   const p=r.data.peers.find(p=>p.role===e?.role)
   if(!exact(e,['role','generation','revision','serial','action','crop','ageMs'])||!p||e.generation!==p.generation||e.serial!==p.serial||!positive(e.revision)||e.revision>farmField.revision||!actions.has(e.action)||
    !Number.isSafeInteger(e.ageMs)||e.ageMs<0||e.ageMs>3500||(e.action==='harvest'? !Number.isInteger(e.crop)||e.crop<0||e.crop>3:e.crop!==null))return {status:503,data:null}
   if(e.ageMs<workDuration(e.action)*1000)projected.push(e)
  }
  return {status:200,data:{...r.data,farmEvents:projected,farmField}}
 }
}
