import {accountRealtimeTransport} from '../network/account-realtime-transport.mjs'
import {checkpointHintVerifier} from '../network/account-checkpoint-proof.mjs'
import {accountHintSnapshot} from '../network/account-hint-snapshot.mjs'
import {hintBudget,type HintLimits} from '../network/account-hint-budget.ts'
import type {AccountEntryTicket} from './account-preview-session.ts'
import type {Lease,PublicPeer} from '../network/world-presence-client.ts'
type Snapshot=Lease&{peers:PublicPeer[]}
export type HintConnection={publicKey:JsonWebKey,publishableKey:string,limits:HintLimits,serverMediated?:true}
export type HintPort={grant:()=>Promise<unknown>,openSocket?:(url:string)=>WebSocket,observeBudget?:(used:HintLimits)=>void,observeFailure?:(reason:string)=>void}
type Reader={read(reserveFresh?:()=>boolean):Promise<Snapshot|null>,stop():void,refreshExpired?:true}
type Options={ticket:AccountEntryTicket,connection:HintConnection,port:HintPort,reader:Reader,lease:()=>Lease,renew:()=>Promise<boolean>,active:()=>boolean,onSnapshot:(s:Snapshot|null)=>void,onFailure:()=>void}
const record=(v:unknown):v is Record<string,unknown>=>!!v&&typeof v==='object'&&!Array.isArray(v)
// Explicit hint-only renderer variant. No PublicTransport, no broadcast
// coordinates or synthetic provider ACK. Socket state is not game authority.
export async function hintRenderNetwork({ticket,connection,port,reader,lease,renew,active,onSnapshot,onFailure}:Options){
 const budget=hintBudget(connection.limits),verify=await checkpointHintVerifier(connection.publicKey,ticket.worldId)
 let closed=false,busy=false,grantUntil=0,lastGrant=-Infinity,nextTry=0,everReady=false,firstSnapshot=false
 let resolveInitial:((ok:boolean)=>void)|undefined
 const use=(key:keyof HintLimits,n=1)=>{const ok=budget.spend(key,n);port.observeBudget?.(budget.used());return ok}
 const reserveFresh=reader.refreshExpired?()=>!closed&&active()&&use('reads'):undefined
 const observer=accountHintSnapshot({reader:{read:()=>use('reads')?reader.read(reserveFresh):Promise.resolve(null),stop:reader.stop},
  active:()=>!closed&&active(),onSnapshot:s=>{if(closed)return;onSnapshot(s);if(s){firstSnapshot=true;resolveInitial?.(true)}else fail('snapshot')}})
 const transport=accountRealtimeTransport({worldId:ticket.worldId,role:ticket.role,generation:ticket.generation,origin:'https://mlmbhuvndgqysjeqlehm.supabase.co',
  publishableKey:connection.publishableKey,openSocket:port.openSocket,hintVerifier:verify,stableRefresh:true,readOnly:connection.serverMediated===true,onHint:h=>{
   if(!closed&&active()&&use('received'))observer.hint(h)
   else fail('received-quota')
  }})
 const stop=()=>{if(closed)return;closed=true;resolveInitial?.(false);transport.stop();observer.stop()}
 function fail(reason='network'){if(closed)return;port.observeFailure?.(reason);stop();onSnapshot(null);onFailure()}
 async function refresh(reconnect=false){
  if(closed||busy||!active())return false
  if(reconnect&&!use('reconnects')){fail('reconnect-quota');return false}
  if(!use('grants')){fail('grant-quota');return false}
  busy=true;lastGrant=Date.now()
  try{
   if(lease().until-lastGrant<25000){
    if(!use('renewals')||!await renew()||!active())throw Error('Lease unavailable')
   }
   const g=await port.grant()
   if(closed||!active()||!record(g)||g.worldId!==ticket.worldId||g.role!==ticket.role||g.generation!==ticket.generation||g.gameReady!==false||
    typeof g.expires!=='number'||!Number.isSafeInteger(g.expires)||g.expires>Date.now()+20000||g.expires>lease().until||!transport.install(g))throw Error('Grant denied')
   grantUntil=g.expires;nextTry=Date.now()+1500;observer.baseline();return true
  }catch{fail('grant');return false}finally{busy=false}
 }
 async function tick(){
  if(closed||busy)return
  if(!active()||lease().until<=Date.now()){fail('lease');return}
  transport.tick();if(transport.ready())everReady=true
  const now=Date.now()
  if(!transport.connected()){
   if(connection.serverMediated){fail('disconnected');return}
   if(now>=nextTry)await refresh(true)
  }else if(!transport.ready()&&now-lastGrant>4000){fail('join-timeout')}
  else if(grantUntil-now<=5000)await refresh()
 }
 async function publish(hint:unknown){
  if(connection.serverMediated===true||!hint||closed||!active()||!transport.ready())return false
  // Count max fanout even if a send subsequently fails; do not add quota on
  // retries, or pretend the provider reports billing. Own movement ACK is
  // already committed; this optional announcement is never a save ACK.
  if(!use('messages',lease().capacity)){fail('message-quota');return false}
  return transport.publishHint(hint)
 }
 async function start(){
  let timer:ReturnType<typeof setTimeout>|undefined
  const deadline=Date.now()+5000
  const initial=new Promise<boolean>(resolve=>{resolveInitial=resolve;timer=setTimeout(()=>resolve(false),5000)})
  try{
   if(!await refresh()||!await initial||!firstSnapshot){fail('initial-snapshot');return false}
   // A database baseline is not a provider join ACK. In read-only mode
   // every subscribed channel must confirm before accepting movement.
   if(connection.serverMediated){
    while(!closed&&active()&&transport.connected()&&!transport.ready()&&Date.now()<deadline)
     await new Promise(resolve=>setTimeout(resolve,50))
    if(closed||!active()||!transport.ready()){fail('join-timeout');return false}
    everReady=true
   }
   return true
  }finally{clearTimeout(timer);resolveInitial=undefined}
 }
 return {start,tick,publish,stop,ready:()=>!closed&&everReady&&transport.ready(),used:budget.used}
}
