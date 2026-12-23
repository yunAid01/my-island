import * as T from 'three'
import {snackDuration} from '../world/snack.ts'
import {teaFlavors,teaChoice,teaOpening,teaPage,type TeaTalk,type RoomActivity} from '../world/room-activities.ts'
import {teaDialogue} from './tea-dialogue.ts'
import {type roomLayout,teaCup} from './room-layout.ts'
import {box,group,batch} from './toys.ts'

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
 const book=storybook(scene),cups=teaFlavors.map(blend=>teaCup(scene,blend.cup))
 cups.forEach((m,i)=>{m.name=i?'tea-sip-'+i:'tea-sip';m.visible=false})
 let cup=cups[0]!,talk:TeaTalk|undefined,label='찻잔 내려놓기'
 const dialogue=hud?teaDialogue(hud,nextTea,finish):undefined
 function restCup(){
  cup.visible=false
  if(current?.layout.cup)current.layout.cup.visible=true
 }
 function showTea(t:TeaTalk){
  if(!current)return
  talk=t
  label=teaPage(t).options[0]!
  if(t.stage==='sip'){
   cup=cups[t.flavor]!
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
 function begin(kind:RoomActivity,actor:T.Group,layout:ReturnType<typeof roomLayout>){
  const body=actor.getObjectByName('portrait-body')!,head=body.getObjectByName('portrait-head')!
  const arms=body.children.filter(o=>Math.abs(o.position.x)===.377)
  const shade=actor.getObjectByName('contact-shade')
  const origin=actor.position.clone(),yaw=actor.rotation.y
  const bed=layout.plan.bed
  const teaStart=layout.cup?.getWorldPosition(new T.Vector3())
  return {kind,actor,layout,origin,yaw,body,head,arms,shade,shaded:shade?.visible??false,teaStart,
   pillow:new T.Vector3(bed.x,1.263,bed.z+.04),time:0,reclined:0,rising:false}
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
   a.actor.position.lerpVectors(a.origin,a.pillow,u)
   a.actor.position.y+=.558*Math.sin(Math.PI*u)
   a.actor.rotation.y=a.yaw*(1-T.MathUtils.smoothstep(u,0,.55))
   if(a.shade)a.shade.visible=false
  }else{
   a.actor.rotation.y=0
   if(a.kind==='tea'&&a.time>=snackDuration){
    if(!talk)finish()
    else if(talk.stage==='sip'){restCup();nextTea()}
    else if(talk.stage==='note'&&cup.visible)restCup()
   }
  }
 }
 // Apply after the regular avatar animation so outfits and facial frames stay live.
 function pose(){
  if(!current)return
  const {kind,body,head,arms,actor,reclined,time,layout,teaStart}=current
  if(kind==='bed'){
   const u=T.MathUtils.smoothstep(reclined,.16,1)
   body.rotation.set(-1.303*u,0,0)
   body.position.y=u*.014*Math.sin(time*2.68)
   head.rotation.set(-.161+.387*u,.082*Math.sin(time),0)
   arms.forEach((arm,i)=>arm.rotation.set(-.34*u,0,(i?1:-1)*(.3+.81*Math.sin(u*Math.PI))))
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
  }else if(teaStart&&layout.cup){
   if(talk&&(talk.stage==='choose'||talk.stage==='mood'||time>=snackDuration))return
   const reach=T.MathUtils.smoothstep(time,0,.51)*(1-T.MathUtils.smoothstep(time,2.83,3.3))
   const sip=T.MathUtils.smoothstep(time,.6,1.48)*(1-T.MathUtils.smoothstep(time,2.14,2.79))
   layout.cup.visible=false
   cup.visible=true
   cup.position.copy(actor.position)
   cup.position.x+=.197-.08*sip
   cup.position.y+=.51+.388*sip
   cup.position.z+=.508+.293*sip
   cup.position.lerp(teaStart,1-reach)
   cup.rotation.x=-.46*sip
   head.rotation.x=-.054-.094*sip
   arms.forEach((arm,i)=>{
    if(i)arm.position.z=reach*(.132+.348*sip)
    arm.rotation.set(i?-reach*(1.4+.971*sip):-.33,0,i?-.231*reach:-.26)
   })
  }
 }
 return {start(kind:RoomActivity,actor:T.Group,layout:ReturnType<typeof roomLayout>){
  finish();current=begin(kind,actor,layout)
  if(kind==='tea'&&dialogue)showTea(teaOpening)
 },update,stop,finish,pose,nextTea,teaLabel:()=>label,kind:()=>current?.kind,busy:()=>!!current,
 sip:()=>current?.kind==='tea'&&cup.visible&&current.time<snackDuration?{kind:'tea' as const,age:current.time}:undefined,
 sleeping:()=>current?.kind==='bed'&&current.reclined>.84}
}
