import type {AccountEntryTicket,AccountPreviewAdapter} from '../../src/app/session/account-preview-session.ts'
// Shared loopback-only adapter for renderer and network browser QA.
// Never placed in the public loader or connected to a hosted database.
export function accountBrowserAdapter(ticket:AccountEntryTicket):AccountPreviewAdapter{
 const request=async(op:string,value?:unknown)=>{
  const response=await fetch('/pilot',{method:'POST',headers:{Authorization:'Bearer '+ticket.token,'Content-Type':'application/json'},body:JSON.stringify({op,value})})
  if(!response.ok)throw Error('Local adapter denied')
  return response.json()
 }
 return {async open(){
  const approved=await request('open')
  return {...approved,movement:{read:()=>request('movement',{op:'read'}),move:(command:unknown)=>request('movement',command)},transport:{
   publish:(packet:unknown,essential:boolean)=>request('publish',{packet,essential}),
   renew:()=>request('renew'),release:()=>request('release'),
   events:()=>request('events'),acknowledge:(event:unknown)=>request('ack',event)
  },snapshot:()=>request('snapshot')}
 }}
}
