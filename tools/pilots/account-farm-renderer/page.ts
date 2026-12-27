import {startAccountPreview} from '../../../src/app/session/account-preview-entry.ts'
import type {AccountEntryTicket,AccountPreviewAdapter} from '../../../src/app/session/account-preview-session.ts'
export async function open(ticket:AccountEntryTicket){
 const headers={Authorization:'Bearer '+ticket.token,'Content-Type':'application/json'}
 const request=async(op:string,value?:unknown)=>{
  const r=await fetch('/pilot',{method:'POST',headers,body:JSON.stringify(value===undefined?{op}:{op,value}),cache:'no-store'})
  if(!r.ok)throw Error('Private preview denied')
  return r.json()
 }
 const move=async(c:object)=>{
  const r=await fetch('/api/movement',{method:'POST',headers,body:JSON.stringify(c),cache:'no-store'})
  return {status:r.status,data:await r.json()}
 }
 const farm=async(c:object)=>{const r=await fetch('/api/farm',{method:'POST',headers,body:JSON.stringify(c),cache:'no-store'});return {status:r.status,data:await r.json()}}
 const adapter:AccountPreviewAdapter={open:async()=>{
  const approved=await request('open')
  if(approved.farmAvailable!==true)throw Error('Farm unavailable')
  return {...approved,farm:{read:()=>farm({op:'read'}),send:farm},batchMovement:{read:()=>move({op:'start'}),send:move},transport:{
   publish:(packet:unknown,essential:boolean)=>request('publish',{packet,essential}),renew:()=>request('renew'),release:async()=>{await request('release')},
   events:()=>request('events'),acknowledge:()=>request('ack')},snapshot:()=>request('snapshot')}
 }}
 // Bounded read-only diagnostic, no credentials or access to another player.
 const frames:{drawn:{x:number,z:number},confirmed:{x:number,z:number}}[]=[]
 Object.assign(window,{batchFrames:frames,farmMeshes:[]})
 return startAccountPreview({parent:document.querySelector('main')!,ticket,adapter,observeField:names=>Object.assign(window,{farmMeshes:names}),observeFrame:(drawn,confirmed)=>{
  frames.push({drawn,confirmed});if(frames.length>180)frames.shift()
 }})
}
