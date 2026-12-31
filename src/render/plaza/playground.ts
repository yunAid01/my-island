import * as T from 'three'
import {group,box,oval,batch} from '../pets/toys.ts'
import {type Play} from '../../world/fair/play.ts'
import type {HammerAct} from '../../world/monsters/toy-hammer.ts'
import {hammerRig} from '../hammer-play/part.ts'
import {restHip,restLift,type restPose} from '../people/rest-pose.ts'
import {danceStep,isDance,type DanceStep} from '../../world/quests/dance.ts'

const wood=0xa95c35,honey=0xeaa85b,cream=0xfff4ce,berry=0xf14b57,mint=0x23aa9b,gold=0xffc633
// Far enough apart for a big head between them.
const ropes=.78
export function playground(root:T.Group,body:T.Group,arms:T.Group[],legs:T.Group[],park:boolean,
 rest:ReturnType<typeof restPose>,poseFeet?:(step:DanceStep)=>void){
 const color=park?berry:mint
 const props=group(root)
 const mat=group(props),chair=group(props),swing=group(props),sled=group(props),bounce=group(props)
 const wand=group(props)
 let rig:ReturnType<NonNullable<ReturnType<typeof hammerRig>>>|undefined
 const pivot=group(swing,0,2.9,0)
 for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++){
  box(mat,i%2&&j%2?berry:i%2||j%2?0xffaaa0:cream,i*.26,.035,j*.26,.263,.05,.263)
 }
 box(mat,wood,-.57,.19,.42,.49,.26,.42)
 for(let i=0;i<3;i++)box(mat,honey,-.57,.1+i*.091,.42,.51,.052,.44)
 for(let i=-1;i<=1;i++)oval(mat,i?berry:gold,-.57+i*.12,.34,.41+i*.06,.105)
 for(let i=-1;i<=1;i+=2){
  box(mat,wood,-.57+i*.22,.4,.42,.045,.32,.06)
  for(const s of [-1,1])box(chair,wood,i*.42,.27,0,.075,.65,.075).rotation.x=s*.73
  box(chair,honey,i*.46,.68,0,.085,.075,.67)
  box(swing,wood,i*1.02,1.47,0,.13,2.94,.16)
  box(swing,honey,i*1.02,.08,0,.19,.16,1.52)
  box(pivot,cream,i*ropes,-1.2,0,.042,2.41,.042)
  oval(pivot,gold,i*ropes,0,0,.095)
  box(sled,berry,i*.39,.085,0,.082,.12,1.6)
  box(sled,berry,i*.39,.18,.79,.085,.33,.105).rotation.x=.59
  box(sled,wood,i*.39,.16,0,.075,.14,1.22)
 }
 box(mat,wood,-.57,.55,.42,.49,.06,.06)
 box(mat,mint,.58,.21,.45,.19,.32,.19)
 box(mat,cream,.58,.395,.45,.2,.06,.2)
 box(chair,color,0,.49,0,.96,.13,.79)
 box(chair,color,0,.87,-.395,.96,.85,.11).rotation.x=-.16
 for(let i=-2;i<=2;i++)box(chair,cream,i*.18,.88,-.34,.07,.77,.022).rotation.x=-.16
 box(swing,honey,0,2.91,0,2.42,.18,.22)
 box(pivot,honey,0,-2.42,0,1.72,.14,.66)
 for(let i=-2;i<=2;i++)box(sled,i%2?honey:cream,i*.184,.264,0,.172,.105,1.43)
 oval(bounce,color,0,.17,0,.91,.17,.91)
 oval(bounce,0x344565,0,.25,0,.78,.112,.78)
 box(wand,gold,0,.15,0,.042,.33,.042)
 for(let i=0;i<12;i++)oval(wand,cream,.112*Math.cos(i*.524),.405+.112*Math.sin(i*.524),0,.036)
 for(const g of [mat,chair,pivot,sled,bounce,wand])batch(g)
 const bubbles=Array.from({length:9},(_,i)=>{
  const bubble=group(props)
  const orb=oval(bubble,[0x84ebff,0xffbbde,0x95ffde][i%3]!,0,0,0,.15)
  orb.material=orb.material.clone()
  Object.assign(orb.material,{transparent:true,opacity:.47,depthWrite:false})
  oval(bubble,0xffffff,.057,.081,.101,.033)
  return bubble
 })
 props.visible=false
 const models:Partial<Record<Play,T.Group>>={picnic:mat,chair,swing,sled,bounce,bubbles:wand}
 return (game:Play|'',t:number,age:number,hit:number,seat=park?1:0,away?:number,act?:HammerAct)=>{
  props.visible=!!game||hit>0||!!act?.crush
  if(!props.visible)return
  for(const g of props.children)g.visible=false
  const model=game&&models[game]
  if(model)model.visible=true
  if(game==='chair'||game==='picnic'||game==='swing'||game==='sled'){
   const a=game==='swing'?.51*Math.sin(t*2.15):0
   pivot.rotation.x=a
   // Tops of the mat, the canvas seat, the swing's board and the sled's slats.
   const top={picnic:.06,chair:.555,swing:.55,sled:.317}[game]
   rest(t,game==='swing'?ropes:game==='picnic'?'floor':game==='sled'?'sled':'lap',top-restHip+restLift)
   if(game==='swing'){
    body.rotation.x+=a
    const rope=2.9-top+restHip-restLift
    body.position.z-=rope*Math.sin(a)
    body.position.y+=rope*(1-Math.cos(a))
   }
  }
  if(isDance(game)){
   const d=danceStep(game,t,seat)
   body.position.set(d.shift,d.bob+d.hop,0)
   body.rotation.set(.25*d.nod,d.spin+d.turn,d.lean)
   arms.forEach((arm,i)=>{
    const step=d.limbs[i]!
    arm.rotation.set(-step.reach,0,(i?1:-1)*step.open)
   })
   poseFeet?.(d)
  }
  if(game==='bounce'){
   const phase=t*3.15
   const u=Math.abs(Math.sin(phase))
   body.position.y=.09+1.44*u*u
   body.rotation.z=0
   arms.forEach((arm,i)=>arm.rotation.z=(i?1:-1)*(.4+u*1.86))
   legs.forEach((leg,i)=>leg.rotation.x=(i?1:-1)*.57*Math.sin(phase))
  }
  if(game==='hammer'||hit>0||act?.crush){
   rig??=hammerRig()?.(props,body,arms,legs)
   rig?.(game==='hammer',t,age,hit,seat,away,act)
  }
  if(game==='bubbles'){
   const arm=arms[1]!
   arm.rotation.set(-1.62,0,.18)
   arm.updateMatrix();body.updateMatrix()
   wand.position.set(0,-.291,0).applyMatrix4(arm.matrix).applyMatrix4(body.matrix)
   wand.rotation.set(0,0,.1)
   bubbles.forEach((b,i)=>{
    const u=(t*.39+i/9)%1
    b.visible=true
    b.position.set(.42+u*Math.sin(3*t+i),1.21+u*1.92,.36+u*1.5)
    b.scale.setScalar((.6+i%3*.42)*Math.sin(Math.PI*u))
   })
  }
 }
}
