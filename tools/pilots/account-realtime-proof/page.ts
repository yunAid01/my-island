import {accountRealtimeTransport} from '../../../src/app/network/account-realtime-transport.mjs'
import {checkpointProofVerifier} from '../../../src/app/network/account-checkpoint-proof.mjs'
import type {AccountEntryTicket} from '../../../src/app/session/account-preview-session.ts'
export async function open(ticket:AccountEntryTicket){
 const headers={Authorization:'Bearer '+ticket.token,'Content-Type':'application/json'}
 const request=async(path:string,body:object)=>{
  const r=await fetch(path,{method:'POST',headers,body:JSON.stringify(body),cache:'no-store',redirect:'error'})
  if(!r.ok)throw Error('Proof request denied')
  return r.json()
 }
 const session=await request('/pilot',{op:'open'})
 if(session.mode!=='checkpoint-realtime-proof'||session.lease.worldId!==ticket.worldId||session.lease.role!==ticket.role||session.lease.generation!==ticket.generation)throw Error('Proof session denied')
 const verify=await checkpointProofVerifier(session.publicKey,ticket.worldId),point=await request('/api/movement',{op:'start'})
 let sequence=point.nextSequence,ws:WebSocket,grant:{writeTopic:string},lastProof:unknown=null
 const seen:unknown[]=[],state={ready:false,own:point,seen,attempts:0,accepted:0}
 // The socket override is allowed only in this loopback-only private fixture.
 if(location.hostname!=='127.0.0.1')throw Error('Loopback only')
 const transport=accountRealtimeTransport({worldId:ticket.worldId,role:ticket.role,generation:ticket.generation,origin:'https://mlmbhuvndgqysjeqlehm.supabase.co',
  publishableKey:'sb_publishable_localfixture01234567890123456789',openSocket:()=>ws=new WebSocket('ws://'+location.host+'/realtime/v1/websocket'),checkpointVerifier:verify,stableRefresh:true,onPose:(p:unknown)=>seen.push(p)})
 const panel=document.createElement('section'),status=document.createElement('p')
 const refresh=async()=>{grant=await request('/api/world',{op:'account-realtime'});if(!transport.install(grant))throw Error('Grant denied')}
 const move=async()=>{
  state.attempts++
  const p=await request('/api/movement',{op:'batch',sequence,steps:[[127,0]]})
  state.own=p;sequence=p.nextSequence;lastProof=p.checkpointProof
  if(await transport.publishCheckpoint(lastProof))state.accepted++
 }
 const replay=()=>transport.publishCheckpoint(lastProof)
 const rawReplay=()=>ws.send(JSON.stringify({topic:'realtime:'+grant.writeTopic,event:'broadcast',payload:{type:'broadcast',event:'checkpoint',payload:lastProof}}))
 const forged=()=>{if(!lastProof)return;const p=lastProof as {payload:string,signature:string};ws.send(JSON.stringify({topic:'realtime:'+grant.writeTopic,event:'broadcast',payload:{type:'broadcast',event:'checkpoint',payload:{payload:p.payload,signature:'A'.repeat(86)}}}))}
 const rawPose=()=>ws.send(JSON.stringify({topic:'realtime:'+grant.writeTopic,event:'broadcast',payload:{type:'broadcast',event:'pose',payload:{serial:999,body:{zone:'home',seed:0,x:80,y:0,z:80,yaw:0,wave:false,action:'',age:0}}}}))
 const timer=setInterval(()=>{transport.tick();state.ready=transport.ready();status.textContent='검수 연결 · '+(state.ready?'준비':'대기')+' · 승인된 동작 '+seen.length},100)
 const stop=async()=>{clearInterval(timer);transport.stop();await request('/api/world',{op:'account-release'}).catch(()=>{});panel.remove()}
 for(const [name,fn] of [['새 연결',refresh],['한 걸음',move],['나가기',stop]] as const){const b=document.createElement('button');b.textContent=name;b.onclick=()=>void fn();panel.append(b)}
 panel.append(status);document.querySelector('main')!.replaceChildren(panel)
 // Read-only test observations and explicit attack controls; loopback only.
 Object.assign(window,{proofState:state,proofRefresh:refresh,proofMove:move,proofReplay:replay,proofRawReplay:rawReplay,proofForge:forged,proofRawPose:rawPose,proofStop:stop})
 await refresh();return {stop}
}
