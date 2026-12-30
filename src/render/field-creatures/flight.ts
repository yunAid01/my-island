import type {Shape} from './profiles.ts'
import type {Sculpture} from '../monsters/monster-sculpt.ts'
import {vane} from '../monsters/monster-vane.ts'
import {ivory,ink,sides} from '../monsters/monster-species.ts'
import {hide} from '../monsters/monster-hide.ts'
import * as T from 'three'

const {sin,cos,PI}=Math
export function bird({kind:k}:Shape){
 return ['swallow','falcon','puffin','toucan','pecker','hummer','vulture','griffin'].includes(k)
}
export function beak(p:Sculpture,{kind:k,c,a,d}:Shape){
 const big=k==='toucan',hook=k==='falcon'||k==='vulture'||k==='griffin',long=k==='hummer'||k==='pecker'
 const thick=k==='puffin'||big,plume=k==='pecker',bald=k==='vulture'
 const z=big?.666:long?.621:thick||hook?.378:.302,h=big?.123:thick?.147:long?.029:.067
 const cap=bald?a:k==='griffin'?ivory:plume?a:c
 hide(p,[[-.243,0,0,0],[-.111,.189,-.173,.216],[.069,.205,-.182,.204],[.183,.142,-.138,.114],[.238,0,-.007,-.007]],cap,big||k==='puffin'||k==='griffin'?ivory:d)
 hide(p,[[.101,0,0,0],[.162,h*1.07,-h,h],[z*.81,h*.63,-h*.68,h*.67],[z,.019,hook?-.117:-.035,hook?-.073:0]],long?d:a,ink,.71,12)
 for(const s of sides){
  if(big||thick)p.stroke(big?ink:ivory,[[s*h*.41,.069,z*.73,.028],[s*h*.84,0,z*.675,.029],[s*h*.588,-.072,z*.654,.013]])
  if(hook||plume)vane(p,plume?a:d,a,[s*.037,.172,.114],[s*.203,.225,-.224],.077)
  if(!bald)vane(p,thick?ivory:d,ivory,[s*.144,-.051,.162],[s*.221,.061,-.163],.047)
 }
}

export function spread(p:Sculpture,m:Shape,s:number){
 const {kind:k,c,a,d}=m
 if(bird(m)){
  const broad=k==='vulture'||k==='falcon',dart=k==='swallow'||k==='hummer'
  const span=broad?1.18:dart?.971:k==='puffin'?.674:.819
  const n=broad?8:dart?4:6
  for(let i=0;i<n;i++){
   const f=i/n,r=span*(1-f*(dart?.68:.42)),z=.123-f*(dart?.41:.85)-(dart?.43:.08)
   vane(p,i<2?c:i%2?d:c,k==='falcon'?a:k==='pecker'||k==='puffin'?ivory:d,[0,0,-f*.265],[s*r,.276-.287*f,z],broad?.131:.102,.144,true)
   vane(p,i>2?d:c,k==='swallow'?d:a,[0,.021,.031-f*.187],[s*r*.63,.277-.149*f,z*.67],.104,.089,true)
  }
  p.stroke(c,[[0,0,.055,.069],[s*span*.392,.19,.061,.06],[s*span*.752,.271,dart?-.161:.032,.004]],d)
 }else if(k==='glider'){
  p.surface(10,12,(u,t)=>new T.Vector3(s*t*(.621-.149*sin(PI*u)),.087*t+.087*sin(u*PI),.333-.752*u),
   (u,t)=>t>.86?d:u<.17?a:ivory)
  for(const j of sides)p.stroke(c,[[0,0,.27*j,.077],[s*.467,.053,.366*j,.059],[s*.689,.091,.386*j,.023]],d)
 }else if(k==='fritillary'||k==='firefly'||k==='locust'){
  const wide=k==='fritillary'
  for(const j of sides){
   const r=wide?j>0?1:.818:k==='firefly'?.603:.816
   p.surface(14,16,(u,t)=>{
    const v=(u-.5)*sin(PI*t)**.68*(wide?.641:.287)
    return new T.Vector3(s*(r*t+v*.251*j),t*(wide?j*.393:.144)+v*.84+.088*sin(t*PI),j*.312*t+v*.743-.236*t)
   },(u,t)=>{
    if(t>.9||u<.09||u>.91)return d
    if(wide&&Math.hypot(u-.5,t-.62)<.159)return ivory
    return t<.38?c:wide?j>0?a:0x7da3da:j>0?a:ivory
   })
  }
 }else if(k==='jelly'||k==='squid'){
  for(let i=0;i<5;i++){
   const t=(i+.5)*PI/5,r=k==='jelly'?.31:.185
   const x=r*sin(t)*s,z=r*cos(t)
   p.stroke(i%2?a:c,[[x,0,z,.046],[x*1.32,-.251,z,.039],[x*.57,-.457-i*.037,z-.087,.025],[x*1.47,-.647-i*.043,z+.058,.003]],ivory)
  }
 }else if(k==='orbit'){
  const r=s>0?.668:.482
  for(let j=0;j<10;j++){
   const at=(t:number):[number,number,number,number]=>[r*cos(t),s*r*.52*sin(t),r*.82*sin(t),.026]
   p.stroke(a,[at(j*PI/5),at((j+.5)*PI/5),at((j+1)*PI/5)])
  }
  p.part('crystal',s>0?0x64f6ff:a,s*r,0,0,.074,.158,.084)
 }else{
  for(let i=0;i<5;i++)vane(p,i%2?a:c,ivory,[0,0,0],[s*(.493-.06*i),.092-.062*i,.062-.164*i],.081,.081,true)
 }
}
