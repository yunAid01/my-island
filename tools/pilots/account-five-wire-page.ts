// Five actual browser JS runtimes, network only: no WebGL render.
// Uses the same real session, movement and presence modules as the private scene.
import {openAccountPreviewSession,type AccountEntryTicket} from '../../src/app/session/account-preview-session.ts'
import {authoritativeMovement} from '../../src/app/network/account-authoritative-movement.ts'
import {previewPresence} from '../../src/app/network/world-presence-client.ts'
import {accountBrowserAdapter} from './account-authoritative-browser-adapter.ts'
let stop:()=>Promise<void>=async()=>{}
async function open(ticket:AccountEntryTicket){
 const session=await openAccountPreviewSession(ticket,accountBrowserAdapter(ticket))
 const client=previewPresence(session.lease,session.transport)
 if(!session.movement)throw Error('Authority required')
 const movement=await authoritativeMovement(session.movement)
 let local=movement.initial,closed=false,polling=false
 const panel=document.createElement('section'),status=document.createElement('p'),wave=document.createElement('button'),exit=document.createElement('button')
 const held=new Set<string>()
 panel.className='account-preview-runtime';status.setAttribute('role','status')
 wave.textContent='인사';exit.textContent='나가기';panel.append(status,wave,exit)
 const key=(e:KeyboardEvent)=>held.add(e.code),up=(e:KeyboardEvent)=>held.delete(e.code)
 const fail=(reason:string)=>{status.dataset.failure=reason;void stop()}
 let waveTimer:ReturnType<typeof setTimeout>|undefined
 const poll=setInterval(async()=>{
  if(closed||polling)return
  polling=true
  try{await client.flush();const snap=await session.snapshot()
   if(!snap||!client.ingest(snap)||!await client.receive(()=>true))return fail('snapshot')
   status.textContent='서버 이동 검수 · '+(1+client.others().length)+' / '+session.lease.capacity+'명 표시'
  }catch{return fail('poll')}finally{polling=false}
 },600)
 const renew=setInterval(async()=>{if(!closed&&!await client.renew())fail('renew')},8000)
 const walk=setInterval(async()=>{
  if(closed)return
  const x=Number(held.has('ArrowRight'))-Number(held.has('ArrowLeft')),z=Number(held.has('ArrowDown'))-Number(held.has('ArrowUp'))
  const result=await movement.step(x,z)
  if(result.kind==='blocked')return fail('movement')
  if(result.kind==='confirmed'){local={...result.body,wave:local.wave};if(!client.update(local))fail('update')}
 },250)
 stop=async()=>{
  if(closed)return;closed=true;clearInterval(poll);clearInterval(renew);clearInterval(walk);clearTimeout(waveTimer)
  document.removeEventListener('keydown',key);document.removeEventListener('keyup',up);panel.remove()
  await client.stop()
 }
 wave.onclick=()=>{local={...local,wave:true};client.update(local);clearTimeout(waveTimer);waveTimer=setTimeout(()=>{local={...local,wave:false};client.update(local)},900)}
 exit.onclick=()=>void stop();document.addEventListener('keydown',key);document.addEventListener('keyup',up)
 document.querySelector('main')!.replaceChildren(panel)
 const initial=await session.snapshot()
 if(!initial||!client.ingest(initial)||!client.update(local)){await stop();return false}
 return client.ready()
}
Object.assign(window,{pilot:{open,stop:()=>stop()}})
