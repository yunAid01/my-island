import {startAccountPeerObservation} from '../../../src/app/session/account-peer-observation.ts'
import type {AccountEntryTicket} from '../../../src/app/session/account-preview-session.ts'
export async function open(ticket:AccountEntryTicket){
 const headers={Authorization:'Bearer '+ticket.token,'Content-Type':'application/json'}
 const request=async(path:string,op:string)=>{const r=await fetch(path,{method:'POST',headers,body:JSON.stringify({op}),cache:'no-store',redirect:'error'});if(!r.ok)throw Error('Denied');return r.json()}
 const move=async(c:object)=>{const r=await fetch('/api/movement',{method:'POST',headers,body:JSON.stringify(c),cache:'no-store'});return {status:r.status,data:await r.json()}}
 const connection=await request('/pilot','open')
 if(location.hostname!=='127.0.0.1'||!connection.hintConnection)throw Error('Fixture only')
 const samples:{own:unknown,peers:unknown,drawn:unknown}[]=[]
 Object.assign(window,{peerFrames:samples,hintBudget:null})
 return startAccountPeerObservation({parent:document.querySelector('main')!,ticket,connection,port:{read:()=>move({op:'start'}),send:move},renew:()=>request('/pilot','renew'),release:()=>request('/pilot','release'),
  hintPort:{grant:()=>request('/api/world','account-realtime'),openSocket:()=>new WebSocket('ws://'+location.host+'/realtime/v1/websocket'),observeBudget:used=>Object.assign(window,{hintBudget:used}),observeFailure:reason=>Object.assign(window,{hintFailure:reason})},
  observe:(own,peers,drawn)=>{samples.push({own,peers,drawn});if(samples.length>180)samples.shift()}})
}
