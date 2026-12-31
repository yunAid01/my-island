import * as T from 'three'
import type {RoomPiece} from '../../world/furniture/furniture.ts'
import {wrapHeading} from '../../world/land/stride.ts'
import {snackDuration} from '../../world/plaza/snack.ts'
import {teaFlavors,teaChoice,teaOpening,teaPage,type TeaTalk,type RoomActivity} from '../../world/homes/room-activities.ts'
import {teaDialogue} from '../talk/tea-dialogue.ts'
import type {roomLayout} from './room-layout.ts'
import {box,group,batch} from '../pets/toys.ts'
import {sleepPose} from './sit-pose.ts'
import type {RoomSeat} from '../../world/homes/room-seats.ts'

function storybook(scene:T.Scene){
 const book=group(scene)
 book.name='reading-book'
 for(const side of [-1,1]){
  const leaf=group(book)
  leaf.rotation.y=side*.27
  box(leaf,0x236355,.208*side,0,0,.415,.394,.053)
  box(leaf,0xffecbf,.201*side,0,-.038,.381,.36,.058)
  box(leaf,0xf4c44a,.191*side,.079,.029,.241,.027,.011)
  for(let j=0;j<4;j++)box(leaf,0x9a6f51,.2*side,j*.061-.099,-.07,.246,.014,.009)
 }
 batch(book)
 book.visible=false
 return book
}

export function roomActivities(scene:T.Scene,hud?:HTMLElement){
 const book=storybook(scene)
 let talk:TeaTalk|undefined,label='찻잔 내려놓기'
 const dialogue=hud?teaDialogue(hud,nextTea,finish):undefined
 function restCup(){
  if(current)delete current.body.userData.teaColor
  if(current?.layout.cup)current.layout.cup.visible=true
 }
 function showTea(t:TeaTalk){
  if(!current)return
  talk=t
  label=teaPage(t).options[0]!
  if(t.stage==='sip'){
   current.time=0
  }else if(t.stage==='choose')restCup()
  dialogue?.paint(t)
 }
 function nextTea(index=0){
  if(!talk||!current)return
  const next=teaChoice(talk,index)
  if(next===talk)return
  if(next)showTea(next)
  else finish()
 }
 function begin(kind:RoomActivity,actor:T.Group,layout:ReturnType<typeof roomLayout>,piece?:RoomPiece,at?:RoomSeat){
  const body=actor.getObjectByName('portrait-body')!,head=body.getObjectByName('portrait-head')!
  const arms=body.children.filter(o=>Math.abs(o.position.x)===.377)
  const shade=actor.getObjectByName('contact-shade')
  const origin=actor.position.clone(),yaw=actor.rotation.y
  const bed=piece??layout.plan.bed,heading=piece?piece.turn*Math.PI/2:0
  const shift=piece?.index===8?.14:.04
  return {kind,at,heading,bedKey:undefined as number|undefined,customBed:piece?.index===8,actor,layout,origin,yaw,body,head,arms,shade,shaded:shade?.visible??false,
   pillow:at?new T.Vector3(at.x,at.y,at.z):new T.Vector3(bed.x+shift*Math.sin(heading),1.263,bed.z+shift*Math.cos(heading)),time:0,reclined:0,rising:false}
 }
 let current:ReturnType<typeof begin>|undefined
 function finish(){
  if(!current)return
  const {actor,origin,yaw,shade,shaded}=current
  actor.position.copy(origin);actor.rotation.y=yaw
  if(shade)shade.visible=shaded
  restCup()
  book.visible=false
  if(talk){dialogue?.hide();talk=undefined}
  current=undefined
 }
 function stop(){
  if(current?.kind==='bed')current.rising=true
  else finish()
 }
 function update(dt:number,moving:boolean){
  if(!current)return
  if(moving)stop()
  if(!current)return
  const a=current
  a.time+=dt
  if(a.kind==='bed'){
   a.reclined=T.MathUtils.clamp(a.reclined+(a.rising?-1:1)*dt/.82,0,1)
   if(a.rising&&a.reclined<=0){finish();return}
   const u=T.MathUtils.smoothstep(a.reclined,0,1)
   if(a.at){a.pillow.x=T.MathUtils.damp(a.pillow.x,a.at.x,9,dt);a.pillow.z=T.MathUtils.damp(a.pillow.z,a.at.z,9,dt)}
   a.actor.position.lerpVectors(a.origin,a.pillow,u)
   a.actor.position.y+=.558*Math.sin(Math.PI*u)
   a.actor.rotation.y=a.yaw+wrapHeading(a.heading-a.yaw)*T.MathUtils.smoothstep(u,0,.55)
   if(a.shade)a.shade.visible=false
  }else{
   a.actor.rotation.y=0
   if(a.kind==='tea'&&a.time>=snackDuration){
    if(!talk)finish()
    else if(talk.stage==='sip'){restCup();nextTea()}
    else if(talk.stage==='note')restCup()
   }
  }
 }
 // Apply after the regular avatar animation so outfits and facial frames stay live.
 function pose(){
  if(!current)return
  const {kind,body,head,arms,actor,reclined,time,layout}=current
  if(kind==='bed'){
   const u=T.MathUtils.smoothstep(reclined,.16,1)
   sleepPose({body,head,arms},u,time)
  }else if(kind==='books'){
   const u=T.MathUtils.smoothstep(time,0,.31)
   book.visible=true
   book.position.copy(actor.position)
   book.position.y+=.43+.261*u
   book.position.z+=.562
   book.rotation.set(-.73,0,.036*Math.sin(time*2))
   head.rotation.set(.067*u,.09*Math.sin(time*2.6),0)
   arms.forEach((arm,i)=>{
    arm.position.z=.099*u
    arm.rotation.set(-1.33*u,0,(i?1:-1)*.16)
   })
  }else if(layout.cup){
   if(talk&&(talk.stage==='choose'||talk.stage==='mood'||time>=snackDuration))return
   // Both the local player and remote players consume the same sip pose.
   body.userData.teaColor=teaFlavors[talk?.flavor??0]!.cup
   layout.cup.visible=false
  }
 }
 return {start(kind:RoomActivity,actor:T.Group,layout:ReturnType<typeof roomLayout>,piece?:RoomPiece,key?:number,at?:RoomSeat){
  finish();current=begin(kind,actor,layout,piece,at);current.bedKey=key
  if(kind==='tea'&&dialogue)showTea(teaOpening)
 },update,stop,finish,pose,nextTea,teaLabel:()=>label,kind:()=>current?.kind,busy:()=>!!current,seat:()=>current?.at,slide(at:RoomSeat){if(current?.at)current.at=at},
 sip:()=>current?.kind==='tea'&&current.layout.cup?.visible===false&&current.time<snackDuration?{kind:'tea' as const,age:current.time}:undefined,
 customBed:()=>!!current?.customBed&&current.reclined>.55,
 customBedKey:()=>current?.customBed&&current.reclined>.55?current.bedKey:undefined,
 sleeping:()=>current?.kind==='bed'&&current.reclined>.84}
}
