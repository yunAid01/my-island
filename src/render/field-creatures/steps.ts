import type * as T from 'three'
import {casting} from '../monsters/monster-sculpt.ts'
import {sides,ivory} from '../monsters/monster-species.ts'
import type {Shape} from './profiles.ts'
import {vane} from '../monsters/monster-vane.ts'

export function steps(root:T.Group,m:Shape){
 const {kind:k,c,d,a,w,len,y:h}=m
 if(k==='cobra'){
  const base=casting(root,k,'coil',p=>{
   for(const j of [0,1])p.stroke(j?c:d,Array.from({length:18},(_,i)=>{
    const t=i*.383+j*1.14,r=.378-j*.093
    return [r*Math.cos(t),.121+.161*j,r*Math.sin(t),.121-.023*j]
   }),a,10)
  })
  base.geometry.computeBoundingBox()
  base.position.y=-base.geometry.boundingBox!.min.y
  return (t:number)=>{base.rotation.y=.12*Math.sin(t)}
 }
 const shell=k==='crab'||k==='hermit'||k==='mantis'||k==='crawler'
 const flipper=k==='walrus',hoof=k==='kirin',biped=k==='morel'||k==='lunar'
 const count=k==='crawler'?5:biped?1:shell&&k!=='mantis'?3:2
 const size=k==='sabre'||k==='boar'||k==='griffin'?.101:biped?.105:hoof?.061:.078
 const legs=sides.flatMap(s=>Array.from({length:count},(_,j)=>{
  const t=count===1?0:j/(count-1)*2-1,x=w*.654*s,z=t*len*(count>2?.743:.502)
  const sign=j%2?-s:s
  const foot=casting(root,k,'step-'+s+'-'+j,p=>{
   if(shell){
    const r=k==='crawler'?.226:.34
    p.stroke(d,[[0,h,0,.054],[s*r*.681,h+.031,t*.072,.052],[s*r,h+.121,t*.167,.049],
     [s*(r+.071),.102,t*.214,.027],[s*(r+.169),0,t*.246,.002]],a,7)
    p.part('plume',c,s*r,h*.837,t*.154,.066,h*.51,.048,s*.36,t*-.161)
   }else if(flipper){
    for(let i=0;i<4;i++)vane(p,c,a,[0,h,0],[s*(.382-.026*i),0,.147-.105*i],.081,-.027,true)
   }else{
    const r=size,bend=t<0?.121:-.046,short=h<.4,rock=k==='lunar'
    const toe=short?.074:.103,offset=short?s*.163:0
    p.stroke(c,[[0,h+.044,0,r],[s*r*.197,h*.751,bend*.37,r*1.16],[offset+s*.056,h*.559,bend,r*.839],
     [offset,.117,-.021,r*.643],[offset,toe,.051,r*.6]],rock?a:d,8)
    p.part(rock?'rock':'claw',d,offset,toe,.039,r*1.23,toe,.142)
    if(!hoof)for(const i of [-1,0,1])p.part('bead',k==='griffin'?ivory:a,offset+r*i*.571,.039,.146,r*.346,.037,.067)
   }
  },.81)
  foot.geometry.computeBoundingBox()
  return {foot,x,z,sign,base:-foot.geometry.boundingBox!.min.y}
 }))
 return (t:number)=>{
  for(const {foot,x,z,sign,base} of legs){
   const lift=Math.max(0,Math.sin(t)*sign)
   foot.position.set(x,base+lift*(shell?.061:.084),z+Math.cos(t)*sign*(shell?.066:.106))
   foot.scale.y=1-lift*.071/h
  }
 }
}
