import {startAccountPeerObservation} from '../../../src/app/session/account-peer-observation.ts'
import type {AccountEntryTicket} from '../../../src/app/session/account-preview-session.ts'
export async function open(ticket:AccountEntryTicket){
 const headers={Authorization:'Bearer '+ticket.token,'Content-Type':'application/json'}
 const request=async(op:string)=>{const r=await fetch('/pilot',{method:'POST',headers,body:JSON.stringify({op}),cache:'no-store'});if(!r.ok)throw Error('Denied');return r.json()}
 const move=async(c:object)=>{const r=await fetch('/api/movement',{method:'POST',headers,body:JSON.stringify(c),cache:'no-store'});return {status:r.status,data:await r.json()}}
 const farm=async(c:object)=>{const r=await fetch('/api/farm',{method:'POST',headers,body:JSON.stringify(c),cache:'no-store'});return {status:r.status,data:await r.json()}}
 const connection=await request('open')
 const samples:{own:unknown,peers:unknown,drawn:unknown}[]=[]
 Object.assign(window,{peerFrames:samples,farmFrame:null})
 return startAccountPeerObservation({parent:document.querySelector('main')!,ticket,connection,port:{read:()=>move({op:'start'}),send:move},renew:()=>request('renew'),release:()=>request('release'),
 farm:{read:()=>farm({op:'read'}),send:farm},observeFarm:rendered=>Object.assign(window,{farmFrame:rendered}),observe:(own,peers,drawn)=>{samples.push({own,peers,drawn});if(samples.length>150)samples.shift()}})
}
