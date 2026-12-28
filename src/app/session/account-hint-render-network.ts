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
const pause=(ms:number)=>new Promise(resolve=>setTimeout(resolve,ms))
// Only a missing reply, a server fault or an explicit quarantine may be asked
// again. Refused, invalid or expired sessions have no delay and stay closed.
function retryDelay(e:unknown){
 const {status,retryAfter}=(e??{}) as {status?:number,retryAfter?:unknown}
 if(status===409&&typeof retryAfter==='number'&&Number.isInteger(retryAfter)&&retryAfter>0&&retryAfter<=22)return retryAfter*1000
 return status===undefined||status>=500?1000:0
}
const refused=(message:string)=>Object.assign(Error(message),{status:403})
const record=(v:unknown):v is Record<string,unknown>=>!!v&&typeof v==='object'&&!Array.isArray(v)
// Explicit hint-only renderer variant. No PublicTransport, no broadcast
// coordinates or synthetic provider ACK. Socket state is not game authority.
export async function hintRenderNetwork({ticket,connection,port,reader,lease,renew,active,onSnapshot,onFailure}:Options){
 const budget=hintBudget(connection.limits),verify=await checkpointHintVerifier(connection.publicKey,ticket.worldId)
 let closed=false,busy=false,grantUntil=0,lastGrant=-Infinity,nextTry=0,everReady=false,firstSnapshot=false,installed=0,misses=0,joining=false
 const mediated=connection.serverMediated===true
 let resolveInitial:((ok:boolean)=>void)|undefined
 const use=(key:keyof HintLimits,n=1)=>{const ok=budget.spend(key,n);port.observeBudget?.(budget.used());return ok}
 const reserveFresh=reader.refreshExpired?()=>!closed&&active()&&use('reads'):undefined
 const observer=accountHintSnapshot({reader:{read:()=>use('reads')?reader.read(reserveFresh):Promise.resolve(null),stop:reader.stop},
  active:()=>!closed&&active(),retries:mediated?2:0,onSnapshot:s=>{if(closed)return;onSnapshot(s);if(s){firstSnapshot=true;resolveInitial?.(true)}else fail('snapshot')}})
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
    if(!use('renewals')||!await renew()||!active())throw refused('Lease unavailable')
   }
   const g=await port.grant()
   if(closed||!active()||!record(g)||g.worldId!==ticket.worldId||g.role!==ticket.role||g.generation!==ticket.generation||g.gameReady!==false||
    typeof g.expires!=='number'||!Number.isSafeInteger(g.expires)||g.expires>Date.now()+20000||g.expires>lease().until||!transport.install(g))throw refused('Grant denied')
   grantUntil=g.expires;installed=Date.now();nextTry=installed+1500;misses=0
   // Hints sent before a new subscription joins are lost, so its baseline waits.
   joining=mediated&&!transport.ready()
   if(!joining)observer.baseline()
   return true
  }catch(e){
   const delay=mediated&&!closed&&active()?retryDelay(e):0
   if(!delay||++misses>2)fail('grant')
   else nextTry=Date.now()+delay
   return false
  }finally{busy=false}
 }
 function joined(){
  if(!transport.ready())return
  everReady=true
  if(joining){joining=false;observer.baseline()}
 }
 async function tick(){
  if(closed||busy)return
  if(!active()||lease().until<=Date.now()){fail('lease');return}
  transport.tick();joined()
  const now=Date.now()
  if(!transport.connected()){
   if(now>=nextTry)await refresh(true)
  }else if(!transport.ready()&&now-installed>4000){if(mediated)await refresh(true);else fail('join-timeout')}
  else if(grantUntil-now<=5000&&now>=nextTry)await refresh()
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
  const initial=new Promise<boolean>(resolve=>{resolveInitial=resolve})
  try{
   // A quick re-entry waits here until the previous session's grant lapses.
   while(!await refresh()){
    while(!closed&&active()&&Date.now()<nextTry)await pause(50)
    if(closed||!active()){fail('initial-snapshot');return false}
   }
   const deadline=Date.now()+5000
   timer=setTimeout(()=>resolveInitial?.(false),5000)
   // A database baseline is not a provider join ACK. In read-only mode
   // every subscribed channel must confirm before accepting movement.
   if(mediated){
    while(!closed&&active()&&!transport.ready()&&Date.now()<deadline){
     await pause(50)
     if(!transport.connected()&&Date.now()>=nextTry)await refresh(true)
    }
    if(closed||!active()||!transport.ready()){fail('join-timeout');return false}
    joined()
   }
   if(!await initial||!firstSnapshot){fail('initial-snapshot');return false}
   return true
  }finally{clearTimeout(timer);resolveInitial=undefined}
 }
 return {start,tick,publish,stop,ready:()=>!closed&&everReady&&transport.ready(),used:budget.used}
}
