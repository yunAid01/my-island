// Canonical account/world preview profile client. Token and profile live only
// in memory. Legacy wire role in opaque state is never an identity selector.
import {validAccountTicket,type AccountEntryTicket} from '../session/account-preview-session.ts'
export type AccountProfileState=Record<string,unknown>
export type AccountProfileSnapshot={worldId:string,revision:number,state:AccountProfileState}
export type ProfileReply={kind:'loaded',profile:AccountProfileSnapshot}|{kind:'saved',profile:AccountProfileSnapshot}|
 {kind:'retry'|'conflict'|'denied'|'busy'|'invalid'|'closed'}
type Send=(url:string,init:RequestInit)=>Promise<Response>
const record=(v:unknown):v is Record<string,unknown>=>!!v&&typeof v==='object'&&!Array.isArray(v)
const revision=(v:unknown):v is number=>typeof v==='number'&&Number.isSafeInteger(v)&&v>=1
const exact=(v:unknown,keys:string[]):v is Record<string,unknown>=>record(v)&&Object.keys(v).length===keys.length&&keys.every(k=>Object.hasOwn(v,k))
const encode=(v:unknown)=>{
 try{const json=JSON.stringify(v);return typeof json==='string'&&new TextEncoder().encode(json).length<=48*1024?json:null}catch{return null}
}
const transient=(s:number)=>s===429||s===502||s===503||s===504
export function accountProfileClient(ticket:AccountEntryTicket,send:Send=fetch,clock=Date.now){
 if(!validAccountTicket(ticket,clock()))throw Error('Invalid account profile ticket')
 const worldId=ticket.worldId
 let credential:AccountEntryTicket|null={...ticket},confirmed:AccountProfileSnapshot|null=null
 let pending:{revision:number,state:AccountProfileState,body:string}|null=null,busy=false,conflict=false
 const close=()=>{credential=null;confirmed=null;pending=null;conflict=false}
 const ready=()=>!!credential&&validAccountTicket(credential,clock())
 const snapshot=()=>{if(!ready())close();return confirmed&&structuredClone(confirmed)}
 async function request(body:string){
  const t=credential
  if(!t||!ready()){close();return {kind:'closed'} as const}
  try{
   const r=await send('/api/profile',{method:'POST',headers:{Authorization:'Bearer '+t.token,'Content-Type':'application/json'},body,cache:'no-store',redirect:'error'})
   if(!ready()||credential!==t){close();return {kind:'closed'} as const}
   if(transient(r.status))return {kind:'retry'} as const
   if(r.status===409)return {kind:'conflict'} as const
   if(!r.ok){close();return {kind:'denied'} as const}
   let data:unknown
   try{data=await r.json()}catch{close();return {kind:'invalid'} as const}
   if(!ready()||credential!==t){close();return {kind:'closed'} as const}
   return {kind:'ok',data} as const
  }catch{
   if(!ready()){close();return {kind:'closed'} as const}
   return {kind:'retry'} as const
  }
 }
 async function load():Promise<ProfileReply>{
  if(busy)return {kind:'busy'}
  if(!ready()){close();return {kind:'closed'}}
  // An unresolved save may already have committed. Never discard/reload it
  // silently; retry its identical CAS request first.
  if(pending)return {kind:'retry'}
  busy=true
  try{
   const r=await request('{"op":"load"}')
   if(r.kind==='conflict'){conflict=true;return r}
   if(r.kind!=='ok')return r
   if(!exact(r.data,['worldId','revision','state'])||r.data.worldId!==worldId||!revision(r.data.revision)||!record(r.data.state)){
    close();return {kind:'invalid'}
   }
   confirmed={worldId,revision:r.data.revision,state:structuredClone(r.data.state)}
   conflict=false;return {kind:'loaded',profile:snapshot()!}
  }finally{busy=false}
 }
 async function retry():Promise<ProfileReply>{
  if(busy)return {kind:'busy'}
  if(!ready()){close();return {kind:'closed'}}
  if(!pending)return {kind:'invalid'}
  busy=true
  try{
   const write=pending,r=await request(write.body)
   if(r.kind==='conflict'){pending=null;conflict=true;return r}
   if(r.kind!=='ok')return r // Transient retains exact pending bytes and prior snapshot.
   if(!exact(r.data,['worldId','revision'])||r.data.worldId!==worldId||r.data.revision!==write.revision+1){
    close();return {kind:'invalid'}
   }
   confirmed={worldId,revision:write.revision+1,state:structuredClone(write.state)};pending=null
   return {kind:'saved',profile:snapshot()!}
  }finally{busy=false}
 }
 async function save(next:AccountProfileState):Promise<ProfileReply>{
  if(busy)return {kind:'busy'}
  if(!ready()){close();return {kind:'closed'}}
  if(pending)return {kind:'retry'}
  if(conflict)return {kind:'conflict'}
  if(!confirmed||!record(next))return {kind:'invalid'}
  const raw=encode({op:'save',revision:confirmed.revision,state:next})
  if(raw===null)return {kind:'invalid'}
  const state=JSON.parse(raw).state as AccountProfileState
  if(!record(state))return {kind:'invalid'}
  pending={revision:confirmed.revision,state,body:raw};return retry()
 }
 return {load,save,retry,snapshot,close,pending:()=>!!pending}
}
