import * as T from 'three'
import {islandCalendar} from '../../../world/life-calendar.js'
import {sister,sisterAt,sisterFloor,stops} from '../../../world/residents/sister/day.ts'
import {sisterLines} from '../../../world/residents/sister/talk.ts'
import type {Walk} from '../../autowalk.ts'
import {contactShade} from '../../daylight.ts'
import {travelDialogue} from '../../travel-dialogue.ts'
import {everydayAct} from '../life/everyday-act.ts'
import {neighborModel} from '../visual/neighbor-model.ts'
import {mug} from './mug.ts'

const turnTo=(from:number,to:number)=>Math.atan2(Math.sin(to-from),Math.cos(to-from))
// Drawn like the first five, but living only by the clock. Built when somebody
// first comes near; stops to talk, then catches up on foot.
export function bigSister(scene:T.Object3D,reset:()=>void){
 const chat=travelDialogue(),told:string[]=[]
 let rig:ReturnType<typeof neighborModel>|undefined,glass:T.Group|undefined
 let last=-1,behind=0,view:{x:number,z:number}|undefined,at=sisterAt(0)
 function build(){
  rig=neighborModel(scene,sister);glass=mug(rig.rightHand);rig.root.visible=false
  contactShade(rig.root,1.37)()
 }
 function greet(face:number){
  const scene=at.kind==='walk'?'walk':stops[at.stop]!.scene,hour=islandCalendar(Date.now())?.hour??12
  const from=face+.6;view={x:Math.sin(from),z:Math.cos(from)}
  chat.start({names:[sister.name],members:[0],lines:sisterLines(scene,hour,told).map(text=>({who:0,text})),reset,leave:'그만 듣기',last:'또 만나!'})
 }
 function tick(p:T.Vector3,visible:boolean,t:number){
  const dt=t-last,smooth=last>=0&&dt>0&&dt<=.3,talking=chat.open()
  last=t
  if(talking&&!visible)chat.close()
  // While the talk lasts the walk waits, and afterwards it hurries a little.
  behind=talking&&smooth?behind+dt:smooth?Math.max(0,behind-dt*.35):talking?behind:0
  at=sisterAt(t-behind)
  const far=Math.hypot(p.x-at.x,p.z-at.z)
  if(!visible||far>46){if(rig)rig.root.visible=false;return}
  if(!rig)build()
  const {root}=rig!,near=far<2.85,face=Math.atan2(p.x-at.x,p.z-at.z),first=!root.visible,voice=chat.now()
  root.visible=true
  root.position.set(at.x,sisterFloor(at.x,at.z)??root.position.y,at.z)
  root.rotation.y+=turnTo(root.rotation.y,talking||near?face:at.yaw)*(smooth&&!first?1-Math.exp(-dt*9):1)
  const cheers=at.kind==='cheers'
  rig!.animate(t,talking?0:at.speed,near&&!talking&&!cheers,!!voice?.speaking)
  if(!talking)everydayAct(rig!,at.kind,t,5,false)
  glass!.visible=at.kind!=='walk'&&stops[at.stop]!.scene==='alley'
  if(cheers){
   // Up it goes: cheers, then a moment to enjoy it.
   const lift=Math.max(0,Math.sin(t*1.3)),arm=rig!.rightHand.parent!
   arm.rotation.set(-.3,0,-.5-.95*lift);rig!.rightHand.rotation.set(.3,0,.5+.8*lift)
   rig!.body.position.y+=.04*lift
  }
  if(!near||talking)return
  return {label:sister.name+' · 이야기 나누기',run:()=>greet(face)}
 }
 function finder(leave:()=>void,walkTo:Walk){
  const go=document.createElement('button')
  go.type='button';go.className='visitBotta visitSister'
  go.textContent=sister.name+' 만나러 가기 · '+(at.kind==='walk'?'산책 중':stops[at.stop]!.place)
  go.onclick=()=>{
   const spot={...at},face=spot.yaw
   leave();walkTo(spot.x+1.4*Math.sin(face),spot.z+1.4*Math.cos(face),()=>{})
  }
  return go
 }
 return {tick,finder,open:chat.open,shot:()=>chat.open()&&view&&rig?{point:rig.root.position,view,groupShot:false,wide:true}:undefined}
}
