import {validAccountTicket} from '../session/account-preview-session.ts'
import {accountRealtimeTransport} from './account-realtime-transport.mjs'
const capacities=Object.freeze({dkrc:5,janghowon:4,healing:4,boksul:2})
const origin='https://mlmbhuvndgqysjeqlehm.supabase.co'
const record=v=>v&&typeof v==='object'&&!Array.isArray(v)
const exact=(v,keys)=>record(v)&&Object.keys(v).length===keys.length&&keys.every(k=>Object.hasOwn(v,k))

// This is deliberately NOT AccountPreviewAdapter. Phoenix broadcast has no
// authenticated full snapshot or durable ACK contract. Observer exposes only
// verified incoming topic poses, and no publish/update/gameplay surface.
export async function openAccountProviderObserver(ticket,{publishableKey,onPose,send=fetch,openSocket,clock=Date.now}={}){
 if(!validAccountTicket(ticket,clock())||typeof onPose!=='function')throw Error('Invalid account observer ticket')
 const scope={worldId:ticket.worldId,role:ticket.role,generation:ticket.generation,expires:ticket.expires}
 let credential={...ticket},closed=false,lease,grantExpiry=0,busy=false,lastRefresh=-Infinity
 const alive=()=>!closed&&credential&&validAccountTicket(credential,clock())
 const request=async(url,op)=>{
  if(!alive())throw Error('Observer session expired')
  const r=await send(url,{method:'POST',headers:{Authorization:'Bearer '+credential.token,'Content-Type':'application/json'},body:JSON.stringify({op}),redirect:'error',cache:'no-store'})
  if(!alive()||!r.ok)throw Error('Account observer denied')
  return r.json()
 }
 const same=r=>r?.worldId===scope.worldId&&r.role===scope.role&&r.generation===scope.generation
 const transport=accountRealtimeTransport({worldId:scope.worldId,role:scope.role,generation:scope.generation,origin,publishableKey,openSocket,clock,readOnly:true,onPose:p=>{
  // Only actual current provider packets, no fabricated peer positions.
  if(alive()&&lease?.until>clock()&&grantExpiry>clock())onPose(p)
 }})
 const stop=async()=>{
  if(closed)return
  const token=credential?.token;closed=true;credential=null;lease=undefined;transport.stop()
  if(token)try{await send('/api/world',{method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:'{"op":"account-release"}',redirect:'error',cache:'no-store'})}catch{}
 }
 async function refresh(){
  if(!alive()){await stop();return false}
  if(busy||clock()-lastRefresh<8000)return false
  busy=true;lastRefresh=clock()
  try{
   const r=await request('/api/world','account-renew')
   if(!same(r)||r.ok!==true||r.gameReady!==false||r.expires!==scope.expires||!Number.isSafeInteger(r.until)||r.until<=clock()||r.until>Math.min(scope.expires,clock()+45000))throw Error('Invalid lease')
   lease={worldId:r.worldId,role:r.role,generation:r.generation,until:r.until,capacity:capacities[r.worldId]}
   const g=await request('/api/world','account-realtime')
   if(!same(g)||g.ok!==true||g.gameReady!==false||g.expires>lease.until||!transport.install(g))throw Error('Invalid realtime grant')
   grantExpiry=g.expires;return true
  }catch{await stop();return false}finally{busy=false}
 }
 try{
  const p=await request('/api/profile','load-existing')
  if(!exact(p,['worldId','revision','state'])||p.worldId!==scope.worldId||!Number.isSafeInteger(p.revision)||p.revision<1||!record(p.state))throw Error('Invalid account profile')
  // Do not retain or expose the profile values in an observation-only module.
  if(!await refresh())throw Error('Account observer unavailable')
  return {kind:'provider-observer-not-game-ready',ready:()=>!!(alive()&&lease?.until>clock()&&grantExpiry>clock()&&transport.ready()),
   lease:()=>lease?{...lease}:null,refresh,async tick(){if(!alive()||!(lease?.until>clock())||grantExpiry<=clock()){await stop();return false}transport.tick();if(!transport.connected()){await stop();return false}return transport.ready()},stop}
 }catch(error){await stop();throw error}
}
