import {startAccountPeerObservation} from '../../../src/app/session/account-peer-observation.ts'
import type {AccountEntryTicket} from '../../../src/app/session/account-preview-session.ts'

export async function open(ticket:AccountEntryTicket,release:()=>Promise<void>){
 if(location.hostname!=='127.0.0.1')throw Error('Local only')
 const headers={Authorization:'Bearer '+ticket.token,'Content-Type':'application/json'}
 const post=(path:string,body:object)=>fetch(path,{method:'POST',headers,body:JSON.stringify(body),cache:'no-store',redirect:'error'})
 const renew=async()=>{
  const r=await post('/api/world',{op:'account-renew'}),v=await r.json()
  if(!r.ok||!v.ok||v.gameReady!==false||v.expires!==ticket.expires)throw Error('Closed')
  return {worldId:v.worldId,role:v.role,generation:v.generation,until:v.until,capacity:({dkrc:5,janghowon:4,healing:4,boksul:2}[ticket.worldId]??0)}
 }
 const move=async(c:object)=>{const r=await post('/api/movement',c);return {status:r.status,data:await r.json()}}
 let frames=0
 const lease=await renew()
 return startAccountPeerObservation({parent:document.querySelector('main')!,ticket,renew,release,
  connection:{peerObservation:true,mode:'batched-account-preview',lease,budgetVerified:true},
  port:{read:()=>move({op:'start'}),send:move},
  observe:(own,peers,drawn)=>{Object.assign(window,{observation:{frames:++frames,own,peers,drawn}})}})
}
