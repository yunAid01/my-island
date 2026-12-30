import {startAccountPeerObservation,type SelfDisplay} from './account-peer-observation.ts'
import {validAvatar} from '../../world/wardrobe/avatar.ts'
import {validHair} from '../../world/wardrobe/hair.ts'
import {validOutfit} from '../../world/wardrobe/player-clothes.ts'
import {accountSceneCapacity,validAccountTicket,type AccountEntryTicket} from './account-preview-session.ts'
import type {BatchCommand} from '../network/account-batched-movement.ts'
import type {FarmPort} from '../network/account-farm-preview.ts'

// Private ESM entry. Only the server can publish. Movement ACKs are checked
// by batchedMovement; socket hints can only schedule an authenticated read.
export async function openScene(parent:HTMLElement,ticket:AccountEntryTicket,release:()=>Promise<void>,display:SelfDisplay){
 return startAccountPeerObservation(await prepareConnection(parent,ticket,release,display))
}
export async function prepareConnection(parent:HTMLElement,ticket:AccountEntryTicket,release:()=>Promise<void>,display:SelfDisplay){
 if(!validAccountTicket(ticket,Date.now())||typeof release!=='function')throw Error('Closed')
 if(!display||!Number.isSafeInteger(display.miles)||display.miles<0||
   display.avatar!==undefined&&!validAvatar(display.avatar)||display.hair!==undefined&&!validHair(display.hair)||
   display.wearing!==undefined&&!validOutfit(display.wearing)||display.hat!==undefined&&!validOutfit(display.hat))throw Error('Invalid appearance')
 const headers={Authorization:'Bearer '+ticket.token,'Content-Type':'application/json'}
 const post=async(body:object)=>{
  const r=await fetch('/api/world',{method:'POST',headers,body:JSON.stringify(body),cache:'no-store',redirect:'error',signal:AbortSignal.timeout(5000)})
  if(!r.ok){
   const v=r.status===409?await r.json().catch(()=>null):null
   throw Object.assign(Error('Closed'),{status:r.status,retryAfter:v?.retryAfter})
  }
  return r.json()
 }
 const renew=async()=>{
  const v=await post({op:'account-renew'})
  if(v.ok!==true||v.gameReady!==false||v.expires!==ticket.expires||v.worldId!==ticket.worldId||v.role!==ticket.role||v.generation!==ticket.generation)throw Error('Closed')
  return {worldId:v.worldId,role:v.role,generation:v.generation,until:v.until,capacity:accountSceneCapacity(ticket.worldId)}
 }
 const lease=await renew()
 const {scene,...point}=await post({op:'account-scene-move',command:{op:'start'}})
 if(!scene||scene.publicKey?.d!==undefined||!scene.publishableKey)throw Error('No capability')
 const limits={reads:5,grants:2,renewals:2,messages:1,received:8,reconnects:1}
 // Local synthetic field only. The hosted preview keeps the movement-only
 // contract and its original private channel limits.
 let farm:FarmPort|undefined
 if(scene.field==='local-shared-v1'&&location.hostname==='127.0.0.1'){
  const field=async(command:object)=>{
   const r=await fetch('/api/world',{method:'POST',headers,body:JSON.stringify({op:'account-field',command}),
    cache:'no-store',redirect:'error',signal:AbortSignal.timeout(4500)})
   return {status:r.status,data:await r.json()}
  }
  farm={read:()=>field({op:'read'}),send:field,supply:field}
  Object.assign(limits,{reads:20,grants:6,renewals:4,reconnects:3})
 }
 const send=async(command:BatchCommand)=>{
  try{
   const data=await post({op:'account-scene-move',command})
   if('checkpointHint' in data||'checkpointProof' in data)throw Error('Unexpected proof')
   return {status:200,data}
  }catch{
   // End this bounded rehearsal on ambiguity. No automatic retry or false ACK.
   return {status:409,data:null}
  }
 }
 return {parent,ticket,renew,release,display,farm,
  connection:{peerObservation:true,mode:'batched-account-preview',lease,budgetVerified:true,...(farm?{localField:true as const,farmAvailable:true as const}:{}),
   hintConnection:{publicKey:scene.publicKey,publishableKey:scene.publishableKey,limits,serverMediated:true}},
  port:{read:async()=>({status:200,data:point}),send},
  hintPort:{grant:()=>post({op:'account-realtime'})}} as const
}
