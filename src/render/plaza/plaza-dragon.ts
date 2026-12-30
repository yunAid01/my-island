import * as T from 'three'
import {finishMesh} from '../parts/finishes.ts'
import {bonnet,coatTrim,suitForms} from '../pets/fleece.ts'
import {group,shape} from '../pets/toys.ts'
import {dragonForms} from '../pets/dragon-forms.ts'
import {dragonCare} from '../../world/pets/dragon-care.ts'
import {dragonTreats} from '../pets/dragon-treats.ts'
import type {DanceStep} from '../../world/quests/dance.ts'

export type {DragonAction} from '../../world/pets/dragon-care.ts'
export type DragonMode='free'|'walk'|'fly'
const pulse=(t:number,center:number,width:number)=>Math.max(0,1-((t-center)/width)**2)**2
const {damp,smoothstep,clamp}=T.MathUtils
const {sin,cos}=Math

// The trail root stays on the ground. The hips, paws and head leave the
// shadow together when YongYong takes off.
export function plazaDragon(scene:T.Scene){
 const root=group(scene),flight=group(root),body=group(flight,0,.405),face=group(body,0,.47,.096)
 root.name='dragon'
 root.userData.petName='용용이'
 flight.name='dragon-flight'
 const {chest,ears,horns,eyes,tail,arms,paws,feet,feelers}=dragonForms(body,face,flight)
 const care=dragonCare(),treats=dragonTreats(flight,face)
 type Costume=Parameters<typeof suitForms>[0]
 function fit(style:Costume){
  const {coat,color}=suitForms(style)
  const jacket=group(body)
  const wrap=shape(jacket,coat,color,0,.013,0,.367,.318,.373)
  wrap.name='dragon-coat'
  finishMesh(wrap,'fur')
  coatTrim(jacket,style)
  if(style==='bunny'){
   const bib=shape(jacket,coat,0xfff5e3,0,-.06,.243,.202,.183,.154)
   finishMesh(bib,'fur')
  }
  const cap=group(face)
  cap.scale.set(1.03,1.015,1)
  const {ears}=bonnet(cap,style)
  // Set the long ears wide to leave room for the horns and berry clip.
  if(style==='bunny')for(const ear of ears)ear.position.set(Math.sign(ear.position.x)*.355,.348,.082)
  return {cap,jacket,ears,style}
 }
 const wardrobe:Partial<Record<Costume,ReturnType<typeof fit>>>={}
 let worn:ReturnType<typeof fit>|undefined
 function dress(look:Costume|'base'){
  const next=look==='base'?undefined:(wardrobe[look]??=fit(look))
  if(next===worn)return
  if(worn)worn.jacket.visible=worn.cap.visible=false
  worn=next
  chest.visible=!worn
  if(worn)worn.jacket.visible=worn.cap.visible=true
  ears.visible=!worn
  feelers.forEach((joint,i)=>{
   joint.position.set((i?1:-1)*(worn?.229:.273),-.087,worn?.342:.291)
   joint.scale.z=worn?-.62:1
  })
  face.position.y=worn?.536:.47
  // Bring the tips through the brim, in front of the two long ears.
  horns.scale.x=look==='bunny'?.86:1
  horns.position.set(0,worn?.128:0,worn?.123:0)
 }
 let preference:DragonMode='free'
 let run=0,rest=0,lift=0,moving=0,phase=0,yaw=0,turn=0
 function mode(next?:DragonMode){
  if(next&&next!==preference){
   preference=next
   run=0
  }
  return preference
 }
 function move(t:number,distance=0,dt=0,dance?:DanceStep){
  const speed=distance/Math.max(dt,.001)
  const angle=root.rotation.y-yaw
  yaw=root.rotation.y
  turn=damp(turn,clamp(Math.atan2(sin(angle),cos(angle))/Math.max(.001,dt),-4,4),6,dt)
  moving=damp(moving,Math.min(1,speed/.64),21,dt)
  if(speed>.36){rest=0;run=(run+dt)%8.7}
  else if((rest+=dt)>.54)run=0
  const airborne=preference==='fly'||(preference==='free'&&run>1.37&&run<6.71)
  const previous=lift
  lift=clamp(lift+dt*(airborne?1.08:-1.17),0,1)
  const flying=smoothstep(lift,0,1),climb=(flying-smoothstep(previous,0,1))/Math.max(dt,.001)
  const swell=sin(2.13*t-.8),dive=sin(1.23*t+.37)
  const pose=care.advance(dt)
  const height=flying*(1.086+.164*swell+.178*dive)+(pose?.hop??0)+.72*(dance?.hop??0)
  flight.rotation.y=dance?.spin??0
  flight.position.y=height
  const shadow=root.getObjectByName('contact-shade')
  if(shadow){
   const size=1.16/(1+.39*height)
   shadow.scale.set(size,1,size*.65)
  }
  const cycle=t%7.6,breath=sin(t*2.71)
  const quiet=(1-moving)*(1-flying)
  const lean=pulse(cycle,2.14,1.02)*quiet,paw=pulse(cycle,2.19,.64)*quiet
  const stretch=pulse(cycle,5.55,1.23)*quiet,sniff=pulse(cycle,3.35,.54)*quiet
  // Advance the contact patch by actual trail distance. While a paw
  // swings forward, its partner slides back at the exact speed of the root.
  const fast=smoothstep(speed,1.4,7)
  const support=.56-.33*fast
  phase=(phase+distance*support/.344)%1
  const beat=2*Math.PI*phase,walking=moving*(1-flying),weight=sin(beat)*walking
  const catchStep=pulse(lift,.12,.12)
  const bob=.015*breath+(.015-.026*cos(beat*2))*walking-.048*catchStep
  const bank=-.09*turn+.095*dive
  body.position.set(.019*lean-.021*weight,.405+bob+.029*stretch-.023*sniff,0)
  body.rotation.set(.073*sniff-.055*stretch+.085*walking+.41*flying-.132*climb,
   .077*weight,-.084*lean+.043*weight+bank*flying)
  face.rotation.set(-.113+.031*breath+.164*sniff-.314*flying-.095*walking,
   -.29*lean+.198*sin(t*1.37)*quiet-.067*weight+.042*turn,.12*lean+.035*sin(t*1.6)-.68*bank*flying)
  eyes.scale.y=1-.93*(pulse(cycle,.86,.095)+pulse(cycle,3.48,.092)+pulse(cycle,5.64,.19))
  tail.rotation.set(.072*breath-.19*flying+.167*sin(2.13*t-1.29)*flying,
   .248*sin(t*2.63)-.34*lean-.109*turn+.109*weight,.062*sin(t*2.9-.38))
  for(let i=0;i<2;i++){
   const side=i?1:-1,q=(phase+i*.5)%1,foot=feet[i]!,arm=arms[i]!
   const swing=Math.max(0,(q-support)/(1-support))
   const arc=16*swing*swing*(1-swing)*(1-swing)
   const stride=.5+(swing*swing*(3-2*swing)-q)/support
   foot.position.y=.103+arc*walking*(.092+.048*fast)+flying*(.101+.026*sin(3*t+i))
   foot.position.z=.026+.344*stride*walking-.183*flying
   foot.rotation.x=.67*(1-2*swing)*arc*walking+.9*flying
   arm.rotation.set(stride*walking*.99-.19-.92*(i?0:paw)+flying*(.44+.26*swell),
    side*.16*stretch,side*(.053*breath+.54*stretch+flying*(.94+.34*sin(t*4.09-.48))))
   paws[i]!.position.y=.103+.074*(i?0:paw)
   feelers[i]!.rotation.set(.042*breath+.17*flying,side*.22*flying,side*(.079*sin(t*3.87+i*.5)+.17*climb))
  }
  if(dance){
   body.position.set(.58*dance.shift,.405+.61*dance.bob,0)
   body.rotation.set(.33*flying+.3*dance.nod,dance.turn,dance.lean)
   face.rotation.set(-.11+dance.nod-.28*flying,-.41*dance.turn,-.68*dance.lean)
   tail.rotation.y+=.54*dance.turn
   dance.limbs.forEach((step,i)=>{
    arms[i]!.rotation.set(-step.reach,0,(i?1:-1)*(.16+.72*step.open+.28*flying))
    feet[i]!.position.y=.103+.6*step.lift+.1*flying
    feet[i]!.position.z=.026+.58*step.kick-.18*flying
    feet[i]!.rotation.x=-2*step.lift+.9*flying
   })
  }
  // Layer gestures over the live gait. Travel, flight mode and clothes
  // keep their original state when an interaction ends or changes.
  treats(pose)
  if(pose){
   const {nuzzle,chew,age,star,hop,crouch}=pose
   const joy=hop*4.55,wiggle=sin(age*7.8)
   body.position.y-=.042*crouch+.017*nuzzle
   body.rotation.x+=.115*crouch-.086*joy
   face.rotation.x+=.18*star+.12*chew-.12*nuzzle-.08*joy
   face.rotation.z+=(.25+.084*wiggle)*nuzzle+.12*joy
   face.rotation.y+=.19*wiggle*nuzzle
   eyes.scale.y*=1-.94*nuzzle-.78*chew
   tail.rotation.y+=.41*sin(age*12)*(nuzzle+joy)
   tail.rotation.x+=.27*joy
   for(let i=0;i<2;i++){
    const side=i?1:-1
    arms[i]!.rotation.x-=.72*star+.18*chew
    arms[i]!.rotation.z+=side*(.91*joy+.23*nuzzle)
    feet[i]!.position.y+=.048*joy
    feet[i]!.rotation.x+=.34*joy
    feelers[i]!.rotation.z+=side*(.21*nuzzle+.17*chew)
   }
  }
  if(worn){
   const rabbit=worn.style==='bunny'
   worn.ears.forEach((ear,i)=>{
    const side=i?1:-1
    const twitch=pulse(cycle,1.68+i*.31,.29)
    // Loose ears fan out as the hood springs up, then fall back at contact.
    const tilt=rabbit?(i?-.49:-.26)-3.6*(pose?.hop??0):-.13
    ear.rotation.x=(rabbit?(i?.29:-.09)-.18*sniff+.06*breath:0)-.31*flying
    ear.rotation.z=side*(tilt+.15*twitch+.074*breath+.12*stretch)
   })
  }
 }
 function idle(t:number){move(t,0,1/60)}
 idle(0)
 return {root,rig:{head:face,body,arms},idle,dress,move,mode,react:care.react,socialReady:()=>preference!=='fly'&&lift<.01&&!care.busy()}
}
