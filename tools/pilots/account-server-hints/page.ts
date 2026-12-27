import {accountRealtimeTransport} from '../../../src/app/network/account-realtime-transport.mjs'
import {checkpointHintVerifier} from '../../../src/app/network/account-checkpoint-proof.mjs'
import {accountPeerReader} from '../../../src/app/network/account-peer-reader.mjs'
import {accountHintSnapshot} from '../../../src/app/network/account-hint-snapshot.mjs'
import type {AccountEntryTicket} from '../../../src/app/session/account-preview-session.ts'
export async function open(ticket:AccountEntryTicket){
 const headers={Authorization:'Bearer '+ticket.token,'Content-Type':'application/json'}
 const request=async(path:string,body:object)=>{
  const r=await fetch(path,{method:'POST',headers,body:JSON.stringify(body),cache:'no-store',redirect:'error'})
  if(!r.ok)throw Error('Hint request denied')
  return r.json()
 }
 const session=await request('/pilot',{op:'open'})
 if(session.mode!=='checkpoint-realtime-proof'||session.lease.worldId!==ticket.worldId||session.lease.role!==ticket.role||session.lease.generation!==ticket.generation||location.hostname!=='127.0.0.1')throw Error('Hint fixture denied')
 const verify=await checkpointHintVerifier(session.publicKey,ticket.worldId),point=await request('/api/movement',{op:'start'})
 let sequence=point.nextSequence,ws:WebSocket,grant:{writeTopic:string},closed=false
 const state={ready:false,own:point,reads:0,hints:0,scheduled:0,expiresIn:0,seen:[] as unknown[],last:null as unknown}
 const reader=accountPeerReader(ticket,{lease:()=>!closed?session.lease:null,send:async(url,init)=>{state.reads++;return fetch(url,init)}})
 const observer=accountHintSnapshot({reader,active:()=>!closed&&session.lease.until>Date.now(),onSnapshot:v=>{state.last=v;state.seen.push(v)}})
 const transport=accountRealtimeTransport({worldId:ticket.worldId,role:ticket.role,generation:ticket.generation,origin:'https://mlmbhuvndgqysjeqlehm.supabase.co',
  publishableKey:'sb_publishable_localfixture01234567890123456789',openSocket:()=>ws=new WebSocket('ws://'+location.host+'/realtime/v1/websocket'),hintVerifier:verify,stableRefresh:true,readOnly:true,
  onHint:h=>{state.hints++;state.expiresIn=h.expires-Date.now();if(observer.hint(h))state.scheduled++}})
 const refresh=async()=>{grant=await request('/api/world',{op:'account-realtime'});if(!transport.install(grant))throw Error('Hint grant denied');observer.baseline()}
 const move=async()=>{
  const p=await request('/api/movement',{op:'batch',sequence,steps:[[127,0]]})
  state.own=p;sequence=p.nextSequence
  return {accepted:!Object.hasOwn(p,'checkpointHint')&&!Object.hasOwn(p,'checkpointProof'),nextSequence:sequence}
 }
 const replay=()=>ws.send(JSON.stringify({topic:'realtime:'+grant.writeTopic,event:'broadcast',payload:{type:'broadcast',event:'checkpoint-hint',payload:{payload:'fake',signature:'fake'}}}))
 const panel=document.createElement('section'),status=document.createElement('p')
 const timer=setInterval(()=>{transport.tick();state.ready=transport.ready();status.textContent='힌트 검수 · '+(state.ready?'준비':'대기')+' · 확인 읽기 '+state.reads},100)
 const stop=async()=>{closed=true;clearInterval(timer);transport.stop();observer.stop();await request('/api/world',{op:'account-release'}).catch(()=>{});panel.remove()}
 panel.append(status);document.querySelector('main')!.replaceChildren(panel)
 Object.assign(window,{hintState:state,hintRefresh:refresh,hintMove:move,hintReplay:replay,hintStop:stop})
 await refresh();return {stop}
}
