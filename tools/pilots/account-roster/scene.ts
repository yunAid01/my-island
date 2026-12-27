import {startAccountPreview} from '../../../src/app/session/account-preview-entry.ts'
import type {AccountEntryTicket,AccountPreviewAdapter} from '../../../src/app/session/account-preview-session.ts'
export async function open(ticket:AccountEntryTicket){
 const request=async(op:string)=>{
  const r=await fetch('/pilot',{method:'POST',headers:{Authorization:'Bearer '+ticket.token,'Content-Type':'application/json'},body:JSON.stringify({op}),cache:'no-store'})
  if(!r.ok)throw Error('Private preview denied')
  return r.json()
 }
 const adapter:AccountPreviewAdapter={open:async()=>{
  const approved=await request('open')
  return {...approved,transport:{publish:()=>request('publish'),renew:()=>request('renew'),release:async()=>{await request('release')},
   events:()=>request('events'),acknowledge:()=>request('ack')},snapshot:()=>request('snapshot'),rosterSnapshot:()=>request('roster')}
 }}
 return startAccountPreview({parent:document.querySelector('main')!,ticket,adapter,observeRoster(names,lots,group){
  Object.assign(window,{rosterView:{names,lots,group}})
 }})
}
