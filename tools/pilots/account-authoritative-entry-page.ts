import {startAccountPreview} from '../../src/app/session/account-preview-entry.ts'
import type {AccountEntryTicket} from '../../src/app/session/account-preview-session.ts'
let running:Awaited<ReturnType<typeof startAccountPreview>>|undefined
async function open(ticket:AccountEntryTicket){
 const request=async(op:string,value?:unknown)=>{
  const response=await fetch('/pilot',{method:'POST',headers:{Authorization:'Bearer '+ticket.token,'Content-Type':'application/json'},body:JSON.stringify({op,value})})
  if(!response.ok)throw Error('Local adapter denied')
  return response.json()
 }
 running=await startAccountPreview({parent:document.querySelector('main')!,ticket,adapter:{async open(){
  const approved=await request('open')
  return {...approved,movement:{read:()=>request('movement',{op:'read'}),move:(command:unknown)=>request('movement',command)},transport:{
   publish:(packet:unknown,essential:boolean)=>request('publish',{packet,essential}),
   renew:()=>request('renew'),release:()=>request('release'),
   events:()=>request('events'),acknowledge:(event:unknown)=>request('ack',event)
  },snapshot:()=>request('snapshot')}
 }}})
 return running.ready()
}
Object.assign(window,{pilot:{open,stop:()=>running?.stop()}})
