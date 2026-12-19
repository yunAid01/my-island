import * as T from 'three'
import {group,box,oval} from './toys.ts'
import type {Region} from '../world/terrain.ts'

export function ride(scene:T.Scene,id:Region){
 const root=group(scene),wings=[group(root),group(root)]
 const gold=0xffbd46,wood=0x9a4f32
 if(id==='sky'||id==='amazon'){
  if(id==='sky'){
   oval(root,wood,0,-.43,0,2.04,.74,1.05)
   oval(root,gold,0,-.24,0,2.05,.53,1.06)
   box(root,wood,-1.45,1,0,.12,3.65,.12)
   for(let i=0;i<7;i++)
    box(root,i%2?0xfff8de:0xf66451,-1.48+.3*Math.sin(i*.52),1.91-i*.27,0,.11,.29,1.5)
   box(root,0xff5a50,-1.77,2.84,0,.73,.34,.08)
  }else for(let i=-2;i<=2;i++)oval(root,wood,0,-.16,i*.4,1.94,.26,.24)
  box(root,0xcf8953,0,0,0,3.45,.16,1.78)
 }else if(id==='deep'){
  oval(root,0x087ea5,0,-.4,0,2,.85,1.12)
  for(let i=-1;i<=1;i++){
   oval(root,gold,i*.84,-.38,1,.34,.34,.12)
   oval(root,0x99eaff,i*.84,-.38,1.08,.25,.25,.09)
  }
  box(root,0xffbd46,-1.94,-.25,0,.38,1.42,.24)
 }else if(id==='desert'){
  box(root,0xb34169,0,0,0,3.9,.12,2)
  for(const side of [-1,1]){
   box(root,gold,side*1.64,.08,0,.18,.05,2)
   for(let j=-4;j<=4;j++)oval(root,gold,side*2,0,j*.21,.25,.055,.05)
  }
 }else{
  const c=id==='ice'?0x49c4ed:id==='lava'?0xe65d38:0xbc7040
  oval(root,c,0,-.43,0,1.81,.83,.94)
  oval(root,c,1.67,.27,0,.82,.8,.78)
  oval(root,0xffdd9f,2.19,.08,0,.53,.31,.53)
  for(const side of [-1,1]){
   oval(root,0x352536,2,.47,side*.66,.11,.15,.1)
   oval(root,id==='squirrel'?c:gold,1.43,.97,side*.42,.21,.48,.19).rotation.z=.41
  }
  oval(root,c,-1.82,id==='squirrel'?.48:-.27,0,1.08,id==='squirrel'?.74:.28,.42).rotation.z=-.72
 }
 if(id!=='desert'&&id!=='deep'&&id!=='amazon'){
  wings.forEach((wing,i)=>{
   const s=i===0?-1:1
   wing.position.set(0,-.21,.63*s)
   for(let j=0;j<6;j++)
    oval(wing,id==='lava'?0xff9f43:id==='squirrel'?0xffc488:0xfffced,.62-j*.32,0,s*(1.18-.1*j),.28,.125,1.3-.097*j)
  })
 }
 return {root,flap(t:number){
  wings.forEach((wing,i)=>wing.rotation.x=(i?1:-1)*(.48*Math.sin(t*8)-.21))
  root.rotation.z=.065*Math.sin(t*4)
 }}
}
