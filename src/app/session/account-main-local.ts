// Loopback control module. Not imported by either deployed entry.
import {prepareConnection} from './account-scene-preview.ts'
import type {AccountEntryTicket} from './account-preview-session.ts'
import type {SelfDisplay} from './account-peer-observation.ts'
import {accountPeerReader} from '../network/account-peer-reader.mjs'
import {accountBatchRenderMotion} from './account-batch-render-motion.ts'
import {hintRenderNetwork} from './account-hint-render-network.ts'
import {accountFarmRenderControls} from './account-farm-render-controls.ts'
import {openProfile,type Transport} from '../../render/online/profile.ts'
import {mirrorWindmill,startupLease,type MainPort} from './account-main-port.ts'
import type {PublicPeer} from '../network/world-presence-client.ts'
import {localLookReader} from '../network/account-main-looks.ts'
import {accountHomeVisits} from './account-home-visits.ts'
import {localVoyage,pacedPort,type TripPlan} from './account-main-voyage.ts'
declare const LOCAL_VISITS:boolean

type Existing=Awaited<ReturnType<Transport>>&{worldId:string,privateLifePilot?:boolean}
type Start=(session:MainPort)=>Promise<()=>void>
export async function localMain(parent:HTMLElement,ticket:AccountEntryTicket,release:()=>Promise<void>,
 display:SelfDisplay,row:Existing,start:Start,plan?:TripPlan){
 if(location.hostname!=='127.0.0.1'||document.body.dataset.localMain!=='1'||typeof start!=='function'||
  row.worldId!==ticket.worldId||row.state?.role!==ticket.role%2||row.state.home.miles!==display.miles)throw Error('Closed')
 const {connection,renew,port,hintPort,farm}=await prepareConnection(parent,ticket,release,display)
 if(!connection.localField||!farm?.supply||!connection.hintConnection.serverMediated)throw Error('Unavailable')
 document.body.dataset.localStep='load'
 const profile=await openProfile(ticket.role%2,async c=>{
  if(c.op!=='load')throw Error('Unsupported save')
  return row
 },{getItem:()=>null,setItem:()=>{}},()=>{},true)
 if(!profile.ready()||profile.revision()!==row.revision)throw Error('Invalid profile')
 let lease=connection.lease,closed=false,until=0,peers:PublicPeer[]=[],axes={x:0,z:0}
 const {worldId,role,capacity}=lease
 const ready=()=>!closed&&!document.hidden&&lease.until>Date.now()
 const {send,pose}=localLookReader()
 const reader=accountPeerReader(ticket,{lease:()=>ready()?lease:null,send})
 const movement=await accountBatchRenderMotion(plan?pacedPort(port):port)
 const exit=document.createElement('button'),money=document.createElement('output')
 exit.textContent='월드 나가기';exit.style.cssText='position:absolute;right:10px;top:164px;padding:7px;border-radius:14px'
 money.setAttribute('aria-label','내 마일');money.style.cssText='position:absolute;right:10px;top:126px;background:#fff9e6;border-radius:10px;padding:6px'
 parent.style.cssText='position:fixed;inset:0;z-index:9999;pointer-events:none'
 parent.append(exit,money)
 const field=await accountFarmRenderControls(farm,worldId,parent,movement.askWork,movement.settled,role%2?{x:0,z:1.34}:{x:-1.34,z:0})
 for(const el of parent.querySelectorAll<HTMLElement>('button,section'))el.style.pointerEvents='auto'
 parent.querySelector<HTMLElement>('.field-toggle')!.style.top='124px'
 parent.querySelector<HTMLElement>('[data-field-kit]')!.style.cssText='top:162px;left:10px;max-height:calc(100dvh - 198px)'
 field.confirmed(movement.initial)
 let timer:ReturnType<typeof setInterval>|undefined,dispose:(()=>void)|undefined,home:ReturnType<typeof accountHomeVisits>|undefined
 const hidden=()=>{if(document.hidden)stop()}
 function stop(){
  if(closed)return
  closed=true;clearInterval(timer);document.removeEventListener('visibilitychange',hidden)
  peers=[];home?.stop();field.close();reader.stop();hints?.stop();dispose?.()
  void release()
 }
 if(plan)Object.assign(connection.hintConnection.limits,{reads:120,grants:16,renewals:10,received:100})
 const trip=plan?localVoyage(plan,parent,ticket,profile,port,movement,money,()=>field.locked()?undefined:field.view()?.assetRevision,ready,stop):undefined
 const hints=await hintRenderNetwork({ticket,connection:connection.hintConnection,port:{...hintPort,
  observeFailure:code=>{document.body.dataset.localFailure=code}},reader:{...reader,refreshExpired:true},
  lease:()=>lease,active:ready,renew:async()=>{const v=await renew();if(v.until<=Date.now()||closed)return false;lease=v;return true},
  onSnapshot:s=>{peers=s?.peers??[];until=s?.until??0},onFailure:stop})
 // A prior, validated position can remain an idle visual between baselines.
 // It cannot authorize any action, interaction, pose or publication.
 const current=()=>ready()&&until+18000>Date.now()&&until<=lease.until?peers:[]
 const get=(i:number)=>{const p=current().find(v=>v.role===i);return p?pose(p):null}
 // Suppress all legacy pose, visitor mail, chat and save transmissions.
 const live:MainPort['live']={get,partner:()=>get(role^1),others:()=>current().map(pose),stop,
  listen:()=>{},visits:()=>{},visit:()=>false,chat:()=>false,ready,bedsHint:()=>0,farmHints:()=>[],update:()=>{}}
 const drawn:MainPort['drawn']=(actors,badge)=>{
  const found=current().filter(p=>{
   const a=actors[p.role]?.root,b=p.body
   return a?.visible&&Math.hypot(a.position.x-b.x,a.position.y-b.y,a.position.z-b.z)<.08
  })
  badge.dataset.drawn=String(found.length+Number(!!actors[role]?.root.visible))
  const moved=found.find(p=>p.serial>1)
  if(moved)badge.dataset.moved=String(moved.role)
  else delete badge.dataset.moved
 }
 const input=(x:number,z:number)=>{
  if(trip?.running())return trip.visual()
  axes={x,z}
  const v=field.view(),home=profile.state.home
  if(v)mirrorWindmill(home,v,worldId)
  return movement.visual()
 }
 const join:MainPort['join']=async(room,actor,cross,busy,equip)=>{
  document.body.dataset.localStep='join'
  lease=await renew()
  if(!ready())throw Error('Lease expired')
  if(!await hints.start())throw Error('Join failed')
  document.body.dataset.localStep='ready'
  trip?.attach(cross,busy,equip)
  if(typeof LOCAL_VISITS!=='undefined'&&LOCAL_VISITS)home=accountHomeVisits(parent,ticket,capacity,room,actor,()=>ready()&&movement.settled()&&!field.locked())
  timer=setInterval(async()=>{
   if(!ready()){stop();return}
   await hints.tick()
   if(!ready())return
   if(trip?.running()){await trip.tick();return}
   if(room.inside()){axes={x:0,z:0};return}
   const {x,z}=field.axes(axes,movement.planning())
   const r=await movement.step(x,z)
   if(closed)return
   if(r.kind==='blocked'){stop();return}
   if(r.kind==='confirmed')field.confirmed(r.body,r.work)
   field.poll()
  },250)
 }
 try{
  exit.onclick=stop;document.addEventListener('visibilitychange',hidden)
  document.body.dataset.localStep='init'
  const look={avatar:display.avatar,hair:display.hair}
  const check=startupLease(()=>lease.until,ready,async()=>{lease=await renew()})
  const prepare:MainPort['prepare']=phase=>{document.body.dataset.localStep=phase;return check()}
  const privateRequest:MainPort['privateRequest']=async(channel,body)=>{
   if(!ready()||location.hostname!=='127.0.0.1')throw Error('Closed')
   const result=await fetch(channel==='profile'?'/api/profile':'/api/private-photos',{
    method:'POST',cache:'no-store',redirect:'error',credentials:'omit',
    headers:{'Content-Type':'application/json',Authorization:'Bearer '+ticket.token},body:JSON.stringify(body)})
   if(!result.ok)throw Error('Private request refused')
   return result.json()
  }
  dispose=await start({privateRequest:row.privateLifePilot===true?privateRequest:undefined,live,role,capacity,worldId,profile,look,input,drawn,join,prepare,hunt:trip?.hunt})
  if(closed){dispose();throw Error('Expired')}
  return {stop}
 }catch(e){
  document.body.dataset.localFailure??='startup'
  stop();throw e
 }
}
