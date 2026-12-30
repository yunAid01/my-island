import {accountBatchRenderMotion} from './account-batch-render-motion.ts'
import type {Profile} from '../../render/online/profile.ts'
import {movementSlotMs,type BatchMovementPort} from '../network/account-batched-movement.ts'
import type {PublicBody} from '../network/world-presence-client.ts'
import type {AccountEntryTicket} from './account-preview-session.ts'
import {localHunt} from './account-main-hunt.ts'
import {outbound} from '../../world/travel/travel-fares.ts'

type Motion=Awaited<ReturnType<typeof accountBatchRenderMotion>>
type Input={x:number,z:number}
export type TripPlan={route:(p:PublicBody&{region:'home'|'lava'},role:number)=>Input[],
 pass:(region:'lava',x:number,z:number)=>boolean,hp:number,slot:number}

// Interval callbacks can bunch together after a heavy WebGL frame. Pay for
// all samples in real time since the previous ACK, not in callback counts.
export function pacedPort(port:BatchMovementPort,clock=()=>performance.now(),
 sleep=(ms:number)=>new Promise<void>(done=>setTimeout(done,ms))):BatchMovementPort{
 let last=clock()
 return {...port,send:async c=>{
  const due=last+movementSlotMs*c.steps.length+10
  while(clock()<due)await sleep(Math.ceil(due-clock()))
  const reply=await port.send(c)
  last=clock()
  return reply
 }}
}

export function localVoyage(plan:TripPlan,parent:HTMLElement,ticket:AccountEntryTicket,profile:Profile,
 port:BatchMovementPort,start:Motion,money:HTMLElement,revision:()=>number|undefined,ready:()=>boolean,stop:()=>void){
 if(location.hostname!=='127.0.0.1'||document.body.dataset.localMain!=='1')throw Error('Local only')
 const data=document.body.dataset,button=document.createElement('button'),{worldId:world,role}=ticket
 let motion=start,path:Input[]=[],landing=0,working=false,phase='home'
 const mark=(s:string,label:string)=>{data.trip=phase=s;button.textContent=label}
 const balance=(n:number)=>{profile.state.home.miles=n;data.balance=String(n);money.textContent=n+' 마일'}
 const fail=()=>{data.localFailure??='trip-'+phase;stop()}
 const send=async(command:object,op='account-expedition')=>{
  if(!ready())throw Error('Closed')
  const res=await fetch('/api/world',{method:'POST',headers:{Authorization:'Bearer '+ticket.token,'Content-Type':'application/json'},
   body:JSON.stringify({op,command}),cache:'no-store',redirect:'error',signal:AbortSignal.timeout(6000)})
  if(!res.ok||!ready())throw Error('Closed')
  return res.json()
 }
 const hunt=localHunt({world,hp:plan.hp,slot:plan.slot,send,fail,
  checkpoint:async()=>{
   motion.askWork()
   const r=await motion.step(0,0)
   if(r.kind!=='confirmed'||!r.work||r.body.zone!=='lava')throw Error('Stale checkpoint')
  },
  credit:home=>{
   const h=profile.state.home
   h.gear=home.gear;h.defeated=home.defeated;balance(home.miles)
   button.hidden=false;mark('reward','공동 사냥 성공 · 도감에 기록했어요')
  }})
 button.style.cssText='position:absolute;top:80px;left:50%;transform:translateX(-50%);pointer-events:auto;white-space:nowrap;padding:7px 12px;border-radius:16px;background:#ffefcc;color:#55361e'
 mark('home','화산섬 원정 · '+outbound.lava+'마일');balance(profile.state.home.miles)
 let launch:()=>void,busy:()=>boolean
 function attach(cross:()=>void,sailing:()=>boolean,equip:()=>void){
  launch=cross;busy=sailing;parent.append(button)
  button.onclick=async()=>{
   if(!ready()||!start.settled()||busy()||phase!=='home'||!revision())return
   button.disabled=true;mark('equip','원정 준비 중')
   for(const el of parent.querySelectorAll<HTMLElement>('.field-toggle,[data-field-kit]'))el.hidden=true
   try{
    if(profile.state.tool!=='sword'){
     const r=await send({op:'supply',item:'sword',revision:revision()},'account-field')
     if(r.worldId!==world)throw Error('Wrong world')
     profile.state.tool='sword'
    }
    equip();path=plan.route({...motion.planning(),region:'home'},role)
    mark('dock','부두로 이동 중')
   }catch{fail()}
  }
 }
 async function tick(){
  if(working||!ready()||phase==='equip'||phase==='reward')return
  if(phase==='battle'){hunt.tick('lava');return}
  working=true
  try{
   if(phase==='crossing'){
    if(busy()||Date.now()<landing+100)return
    const r=await send({op:'land'})
    motion=await accountBatchRenderMotion({...pacedPort(port),read:async()=>({status:200,data:r})},undefined,undefined,
     {region:'lava',pass:(x,z)=>plan.pass('lava',x,z)})
    path=plan.route({...motion.initial,region:'lava'},role)
    mark('approach','화산섬 · 사냥터로 이동 중')
   }
   if(path.length||!motion.settled()){
    const v=path[0]??{x:0,z:0},r=await motion.step(v.x,v.z)
    if(r.kind==='blocked'||r.kind==='retry')throw Error('Blocked')
    if(r.kind==='predicted'||r.kind==='confirmed')path.shift()
   }else if(phase==='dock'){
    const r=await send({op:'board',to:'lava',sequence:motion.authority()?.nextSequence})
    if(r.mode!=='travel'||r.trip?.to!=='lava'||!Number.isSafeInteger(r.trip.readyAt))throw Error('Denied')
    landing=r.trip.readyAt;balance(profile.state.home.miles-outbound.lava)
    launch();mark('crossing','화산섬으로 항해 중')
   }else if(phase==='approach'){
    button.hidden=true;mark('battle','화산섬 · 공동 사냥');await hunt.refresh()
   }
  }catch{fail()}finally{working=false}
 }
 return {hunt,attach,tick,running:()=>phase!=='home',visual:()=>motion.visual()}
}
