import type {Tool} from '../world/equipment.ts'
import {carriedTools} from './carried-tools.ts'
import {playground} from './playground.ts'
import {labor} from './labor.ts'
import {satchel} from './satchel.ts'
import {syncOutfit} from './outfit.ts'
import {face} from './expression.ts'
import {tailored} from './tailoring.ts'
import {ridingLimbs} from './rider.ts'
import * as T from 'three'
import {group,box,batch} from './toys.ts'

const skin=0xffe4bd,ivory=0xfff6d8
function wardrobe(body:T.Group,park:boolean,cloth:number){
 const shirt=group(body)
 tailored(shirt,'shirt',cloth,0,.61,0,.855,.612,.663)
 tailored(shirt,'brim',ivory,0,.865,0,.56,.122,.52)
 tailored(shirt,'brim',park?0x68ae55:0x259cad,0,.349,0,.85,.079,.645)
 satchel(shirt,park)
 batch(shirt)
 return shirt
}

export function friend(scene:T.Scene,park:boolean){
 const root=group(scene),body=group(root),head=group(body,0,1.39,0)
 head.name='portrait-head';body.name='portrait-body'
 const hair=park?0x3b302c:0x241f29,cloth=park?0xb3e579:0x55cede
 const express=face(head,park),shirt=wardrobe(body,park,cloth)
 const cap=tailored(head,park?'bangs':'part',hair,0,0,0,1,1,1)
 cap.material=new T.MeshStandardMaterial({color:hair,roughness:.63})
 const knot=group(head,.546,-.13,-.484)
 if(park){
  tailored(knot,'pouch',0xd15540,.018,0,0,0.276,0.274,0.228)
  tailored(knot,'pouch',hair,.108,-.028,-.116,.355,.345,.328).rotation.z=.54
 }
 const sleeves:T.MeshStandardMaterial[]=[]
 const legs:T.Group[]=[],arms:T.Group[]=[]
 for(const s of [-1,1]){
  tailored(head,'ear',skin,s*.724,-.061,0,0.268,0.336,0.226)
  tailored(head,'ear',0xf6b78e,s*.775,-.059,.086,0.11,0.152,0.046)
  const arm=group(body,s*.377,.81,0)
  const sleeve=tailored(arm,'shirt',cloth,0,-.098,0,.269,.32,.291)
  sleeve.material=sleeve.material.clone();sleeves.push(sleeve.material)
  tailored(arm,'brim',ivory,0,-.211,0,.272,.063,.29)
  tailored(arm,'mitt',skin,0,-.291,0,0.224,0.256,0.23)
  tailored(arm,'mitt',skin,-s*.083,-.267,.068,0.116,0.138,0.128)
  const leg=group(body,s*.18,.4,0)
  tailored(leg,'shirt',0x344666,0,-.111,0,.298,.289,.312)
  tailored(leg,'shoe',park?0xc44839:0x73432d,0,-.269,.05,.316,.226,.445)
  tailored(leg,'brim',ivory,0,-.367,.052,.323,.066,.451)
  for(let j=0;j<2;j++)box(leg,ivory,0,-.206-j*.026,.139+j*.051,.143,.02,.038)
  batch(leg);batch(arm)
  arms.push(arm);legs.push(leg)
 }
 function dress(t:number,wave:boolean){
  express(t,wave)
  shirt.visible=!syncOutfit(head)
  const dye=shirt.visible?cloth:head.userData.sleeve
  sleeves.forEach(m=>m.color.setHex(dye))
  seated.tint(dye)
  knot.rotation.x=.13*Math.sin(t*3.2)+.21*Math.sin(phase)
 }
 let phase=0
 const seated=ridingLimbs(root,park)
 const held=carriedTools(arms[0]!)
 const play=playground(root,body,arms,legs,park),work=labor(root,body,head,arms,legs)
 return {root,play(...args:Parameters<typeof play>){
  if(args[0]||args[3]>0)held.hide()
  play(...args)
 },work(action:string,t:number){
  if(action)held.hide()
  work(action,t)
 },cheer(t:number,lift:number,pose:number){
  if(pose<=0)return
  held.hide()
  dress(t,true)
  body.position.y+=lift
  head.rotation.z=.13*pose*Math.sin(t*5)
  head.rotation.x+=.18*pose
  legs.forEach((leg,i)=>{
   leg.rotation.x=lift*(i?.58:-.85)
   arms[i]!.rotation.x=-1.77*pose
   arms[i]!.rotation.z=(i?1:-1)*(.25+pose*.29)
  })
 },ridePose(t:number,inverse:T.Quaternion,sit=1){
  held.hide()
  seated.rig.visible=true
  body.position.y=0;body.rotation.y=0;head.position.y=1.39
  head.rotation.set(-.105+.025*Math.sin(2*t),.12*Math.sin(t*1.31),.024*Math.sin(t*1.8))
  dress(t,false)
  arms.forEach(o=>o.visible=false);legs.forEach(o=>o.visible=false)
  seated.pose(inverse,sit)
 },animate(t:number,walk:number,wave:boolean,distance=0,tool:Tool=''){
  seated.rig.visible=false;head.rotation.y=0
  arms.forEach(o=>o.visible=true);legs.forEach(o=>o.visible=true)
  phase=(phase+distance*Math.PI/0.87)%(Math.PI*2)
  const swing=Math.sin(phase)*walk
  body.position.y=-.046*swing*swing
  body.rotation.y=-.09*swing
  head.position.y=1.39+.012*Math.sin(t*3)
  head.rotation.x=-.22+.035*Math.sin(3*t)
  head.rotation.z=wave?.13*Math.sin(t*7):swing*.045
  dress(t,wave)
  legs.forEach((leg,i)=>{
   const s=i?1:-1
   leg.position.y=.4+.085*Math.max(0,s*Math.cos(phase))*walk
   leg.rotation.x=-s*swing*.59
   arms[i]!.rotation.x=s*swing*.52
   arms[i]!.rotation.z=wave&&i?2.09+.31*Math.sin(t*16):s*.255
  })
  held.update(tool,t,swing)
 }}
}
