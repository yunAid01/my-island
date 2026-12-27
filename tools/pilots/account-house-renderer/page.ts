import {startAccountHouseObservation} from '../../../src/app/session/account-house-observation.ts'
import type {AccountEntryTicket} from '../../../src/app/session/account-preview-session.ts'
export async function open(ticket:AccountEntryTicket){
 const headers={Authorization:'Bearer '+ticket.token,'Content-Type':'application/json'}
 const request=async(path:string,body:object)=>{const r=await fetch(path,{method:'POST',headers,body:JSON.stringify(body),cache:'no-store',redirect:'error',signal:AbortSignal.timeout(3500)});if(!r.ok)throw Error('Denied');return r.json()}
 const connection=await request('/pilot',{op:'open'}),samples:{revision:number,pieces:unknown}[]=[]
 Object.assign(window,{roomFrames:samples})
 return startAccountHouseObservation({parent:document.querySelector('main')!,ticket,connection,request:body=>request('/api/house-view',body),
 renew:()=>request('/pilot',{op:'renew'}),release:()=>request('/pilot',{op:'release'}),observe:(revision,pieces)=>{samples.push({revision,pieces});if(samples.length>30)samples.shift()}})
}
