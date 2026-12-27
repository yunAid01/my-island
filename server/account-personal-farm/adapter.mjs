import {capacities,validActor} from '../account-hunt/state.mjs'
import {validFreePlots} from '../../src/world/farming/free-farm-save.js'
const record=v=>!!v&&typeof v==='object'&&!Array.isArray(v)
const exact=(v,keys)=>record(v)&&Object.keys(v).length===keys.length&&keys.every(k=>Object.hasOwn(v,k))
const natural=n=>Number.isSafeInteger(n)&&n>=0
const fixed=p=>exact(p,['crop','watered','dug'])&&typeof p.dug==='boolean'&&
 [-1,0,1,2,3].includes(p.crop)&&(p.crop!==3||p.dug)&&(p.watered===-1||natural(p.watered))
const array=v=>Array.isArray(v)&&Object.keys(v).length===v.length
const field=(f,i)=>exact(f,['seat','fixed','plots'])&&f.seat===i&&array(f.fixed)&&[0,4,12].includes(f.fixed.length)&&
 f.fixed.every(fixed)&&validFreePlots(f.plots)
const fail=(status,error)=>({status,data:{error}})
// No hosted route or RPC allowlist change. Only a crop-only local draft
// can be used, and it derives its world from the signed active nonce.
export function accountPersonalFarmPilot({verify,rpc,clock=Date.now,env=process.env}){
 if(typeof verify!=='function'||typeof rpc!=='function')throw Error('Missing personal farm dependencies')
 return async(header,command)=>{
  if(process.env.VERCEL_ENV==='production'||env.VERCEL_ENV!=='preview'||env.ISLAND_ACCOUNT_PERSONAL_FARM_PILOT!=='1')return fail(404,'disabled')
  if(!exact(command,['op'])||command.op!=='read')return fail(400,'invalid')
  const actor=verify(header,clock())
  if(!validActor(actor)||actor.expires<=clock())return fail(401,'auth')
  try{
   const result=await rpc('personal_farm',{p_nonce:actor.nonce})
   const {identity,fields}=result??{}
   if(identity?.accountId!==actor.accountId||identity.worldId!==actor.worldId||identity.role!==actor.role)return fail(403,'lease')
   if(!exact(result,['identity','fields'])||!array(fields)||fields.length!==capacities[actor.worldId]||!fields.every(field))return fail(503,'projection')
   return {status:200,data:{worldId:actor.worldId,fields:structuredClone(fields)}}
  }catch(e){return fail(e?.kind==='denied'?401:503,'unavailable')}
 }
}
