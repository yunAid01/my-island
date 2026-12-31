import {islandNow} from '../../../island-time.ts'
import * as T from 'three'
import {islandCalendar} from '../../../world/quests/life-calendar.js'
import {ground} from '../../../world/travel/journey.ts'
import type {Walk} from '../../hud/autowalk.ts'
import {contactShade} from '../../sky/daylight.ts'
import {travelDialogue} from '../../travel/travel-dialogue.ts'
import type {neighborModel} from '../visual/neighbor-model.ts'
import {residentGreeting,mysteryActions} from '../dialogue/living-controls.ts'
import {type ResidentId} from '../../../world/residents/dialogue/living-cast.ts'
import {everydayAct} from './everyday-act.ts'
import type {GroupRunPhase} from '../../../world/residents/club/group-run.ts'
import {purse,type Slow} from '../../../world/slow-work.ts'
import {aside} from '../../../world/residents/life/aside.ts'
import {residentCanRest} from '../../../world/residents/life/resident-rail.ts'

type Rig=ReturnType<typeof neighborModel>
type Now={x:number,z:number,yaw:number,stop:number,kind:string,speed:number,groupRun?:GroupRunPhase}
type Life={sharedClock?:boolean,id?:ResidentId,actor?:()=>number|undefined,world?:()=>string|undefined,name:string,at:(seconds:number)=>Now,prepare:(seconds:number,ahead?:number)=>Slow<unknown>,place:(stop:number)=>string,
 lines:(now:Now,hour:number)=>readonly string[],act:(rig:Rig,now:Now,t:number,near:boolean,talking:boolean)=>void}
// Finding a way over the whole island takes long. All of them together get a
// few milliseconds a frame: more to appear at all, less for the walk after this.
const spend=purse(),first=6,later=2
const turnTo=(from:number,to:number)=>Math.atan2(Math.sin(to-from),Math.cos(to-from))
// Somebody drawn like the first five, but living only by the clock. Built when
// a player first comes near; stops to talk, then catches up on foot.
export function clockResident(scene:T.Object3D,reset:()=>void,make:(scene:T.Object3D)=>Rig,life:Life){
 const chat=travelDialogue()
 const giveWay=aside()
 let social:{x:number,z:number,speaking:boolean}|undefined
 let rig:Rig|undefined,mine=false,last=-1,behind=0,view:{x:number,z:number}|undefined,ready=false,work:Slow<unknown>|undefined,check=0
 let at:Now={x:0,z:0,yaw:0,stop:0,kind:'walk',speed:0}
 function model(){
  if(!rig){rig=make(scene);rig.root.visible=false;contactShade(rig.root,1.37)()}
  return rig
 }
 function greet(face:number){
  const from=face+.6;view={x:Math.sin(from),z:Math.cos(from)};mine=true
  const lines=life.lines(at,islandCalendar(islandNow())?.hour??12),prefix=life.id&&residentGreeting(life.id,life.place(at.stop),at.kind,life.world?.())
  chat.start({names:[life.name],members:[0],lines:(prefix?[prefix,...lines]:lines).map(text=>({who:0,text})),actions:life.id?mysteryActions(life.id,life.actor?.(),life.world?.()):undefined,reset,leave:'그만 듣기',last:'또 만나!'})
 }
 const open=()=>mine&&chat.open()
 // True once the walk of this hour is known; the next one follows quietly.
 function planned(t:number){
  if(!work&&(!ready||Math.abs(t-check)>15)){work=life.prepare(t,ready?1:0);check=t}
  if(work&&spend(work,t,ready?later:first)){work=undefined;ready=true}
  return ready
 }
 function tick(p:T.Vector3,visible:boolean,t:number,size=1){
  if(!planned(t))return
  const dt=t-last,smooth=last>=0&&dt>0&&dt<=.3;let talking=open()
  last=t
  if(talking&&(!visible||size<1))chat.close()
  // While the talk lasts the walk waits, and afterwards it hurries a little.
  behind=talking&&smooth?behind+dt:smooth?Math.max(0,behind-dt*.35):talking?behind:0
  at=life.at(life.sharedClock?t:t-behind)
  if(visible)at=giveWay(at,t,talking)
  const teamBusy=!!at.groupRun&&at.groupRun!=='pause'
  if(life.sharedClock&&talking&&(teamBusy||at.speed>.05)){chat.close();talking=false}
  const far=Math.hypot(p.x-at.x,p.z-at.z)
  if(!visible||far>46||!size){if(rig)rig.root.visible=false;return}
  const r=model(),{root}=r,near=far<2.85||size<1,face=Math.atan2(p.x-at.x,p.z-at.z),first=!root.visible,voice=talking?chat.now():undefined
  root.visible=true;root.scale.setScalar(size)
  root.position.set(at.x,ground('home',0,at.x,at.z)??root.position.y,at.z)
  const chatting=social&&!talking&&!teamBusy&&at.speed<=.05&&at.kind!=='nap'?social:undefined
  root.rotation.y+=turnTo(root.rotation.y,chatting?Math.atan2(chatting.x-at.x,chatting.z-at.z):talking||near&&at.speed<.05?face:at.yaw)*(smooth&&!first?1-Math.exp(-dt*9):1)
  r.animate(t,talking?0:at.speed,near&&at.speed<.05&&!talking&&!chatting&&at.kind!=='cheers'&&at.kind!=='nap',!!voice?.speaking||!!chatting?.speaking,undefined,!talking&&at.kind==='run')
  if(!talking)everydayAct(r,chatting?chatting.speaking?'talk':'hear':at.kind,t,5,false)
  life.act(r,at,t,near,talking)
  if(!near||talking||size<1||teamBusy||life.sharedClock&&at.speed>.05||!residentCanRest(at.x,at.z))return
  return {far,label:life.name+' · 이야기 나누기',run:()=>greet(face)}
 }
 function finder(leave:()=>void,walkTo:Walk){
  const go=document.createElement('button')
  go.type='button';go.className='visitBotta visitSister'
  go.disabled=!ready||!!at.groupRun&&at.groupRun!=='pause';go.textContent=life.name+' 만나러 가기 · '+(!ready?'이동 중':go.disabled?'단체 러닝 중':at.speed?'이동 중':life.place(at.stop))
  go.onclick=()=>{const {x,z,yaw}=at;leave();walkTo(x+1.4*Math.sin(yaw),z+1.4*Math.cos(yaw),()=>{})}
  return go
 }
 const sample=()=>rig?.root.visible&&rig.root.scale.x>=1&&!open()?{rig,x:at.x,z:at.z,speed:at.speed,kind:at.kind,groupRun:at.groupRun}:undefined
 return {tick,finder,open,model,sample,social:(next?:typeof social)=>{social=next},shot:()=>open()&&view&&rig?{point:rig.root.position,view,groupShot:false,wide:true}:undefined}
}
