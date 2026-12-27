import * as T from 'three'
import {casting,type Sculpture} from './monster-sculpt.ts'
import {type Species,sides,stone,dragon,hare,ivory} from './monster-species.ts'
import {frames,hoof,quadruped,plated} from './monster-frame.ts'

function sole(p:Sculpture,[b,c,a,d]:Species){
 if(hoof(b)){
  for(const s of sides)p.part('claw',d,s*.041,.09,.022,.046,.09,.127,0,0,s*.075)
 }else if(stone(b)||b==='grove'){
  p.part('claw',d,0,.112,0,.176,.112,.198)
  for(const j of [-1,0,1])p.part('rock',c,.098*j,.088,.14,.069,.081,.087)
 }else if(b==='frog'){
  for(const j of [-1,0,1]){
   p.stroke(a,[[0,.078,0,.041],[.054*j,.033,.129,.025],[.109*j,.03,.25-.05*Math.abs(j),.024]])
   p.part('bead',a,.109*j,.028,.25-.05*Math.abs(j),.042,.028,.044)
  }
 }else{
  const r=quadruped(b)?.087:dragon(b)?.13:.115
  const length=hare(b)?.24:r*1.32
  p.part('claw',dragon(b)?d:c,0,r*.79,.024,r,r*.79,length)
  for(const j of [-1,0,1])p.part('claw',ivory,j*r*.57,r*.47,length,r*.39,r*.45,r*.6)
 }
}

// Shank is built in units of hip-to-ankle distance. The knee breaks
// forward on a hind limb, backward on a forelimb.
function shank(p:Sculpture,[b,c,a,d]:Species,front:boolean){
 const big=stone(b)||b==='grove',frog=b==='frog'
 const r=big?.16:b==='bison'?.14:hoof(b)?.09:front?.079:.118
 const bend=front?-.071:frog?.26:.107
 if(big){
  p.part('rock',c,0,-.27,0,r,.39,r)
  p.part('rock',d,0,-.74,0,r*.86,.41,r*.87)
  p.part('rock',a,0,-.56,.08,r*.81,.072,.073)
 }else{
  const knee=frog&&!front?.18:.068
  p.stroke(c,[[0,.08,0,r*.69],[0,-.21,bend*.52,r*1.21],[0,-.47,bend,r*.88],
   [0,-.71,-knee,r*.58],[0,-1,0,r*.58]],hoof(b)?d:frog?a:c,9)
 }
}

function joint(parent:T.Group,key:string,label:string,make:(p:Sculpture)=>void){
 const m=casting(parent,key,label,make)
 m.geometry.computeBoundingBox()
 return {m,base:-m.geometry.boundingBox!.min.y}
}

// Alternating tripods. Each pointed foot is on the same plane at rest.
function beetle(model:T.Group,[b,c,a,d]:Species){
 const legs=sides.flatMap(s=>[-1,0,1].map(j=>{
  const x=s*.27,z=.32*j-.06
  const {m,base}=joint(model,b,'leg-'+s+'-'+j,p=>{
   p.stroke(d,[[0,0,0,.071],[.23*s,.05,j*.057,.056],[.4*s,.14,j*.17,.049],
    [.47*s,-.08,j*.254,.04],[.51*s,-.34,j*.313,.016],[.564*s,-.369,j*.41,.002]],a)
   p.part('shield',c,.41*s,.055,j*.19,.061,.169,.069,.33*s,-j*.27)
  })
  m.name='monster-tarsus'
  return {m,base,x,z,sign:j?s:-s}
 }))
 return (shift:number,push:number)=>{
  for(const {m,base,x,z,sign} of legs)m.position.set(x,base+.086*Math.max(0,sign*shift),z+.09*push*sign)
 }
}

export function stride(model:T.Group,body:T.Group,entry:Species){
 const b=entry[0],spread=frames[b][4]
 if(plated(b))return beetle(model,entry)
 if(b==='whale'){
  // A curling bow wave carries the whale across land. Its keel stays level
  // while the pectorals and flukes articulate independently above it.
  const {m,base}=joint(model,b,'wake',p=>{
   for(const s of sides){
    p.stroke(0x3b93bc,[[0,.064,-.536,.027],[.133*s,.128,-.23,.119],[s*.207,.111,.149,.111],
     [.286*s,.169,.406,.116],[.384*s,.224,.511,.055],[s*.381,.29,.466,.002]],0xe5ffff,9)
    p.stroke(0x70d8d9,[[0,.106,.39,.092],[s*.261,.129,.281,.111],[s*.433,.1,-.06,.073],[s*.548,.21,-.219,.002]],ivory)
   }
  })
  return (_shift:number,push:number)=>{m.position.y=base;m.scale.z=1+.069*push}
 }
 const four=quadruped(b),hop=b==='frog'||hare(b)
 const legs=sides.flatMap(s=>(four?[false,true]:[false]).map(front=>{
  const stance=front&&b==='frog'?.296:spread
  const z=four?(front?.305:b==='frog'?-.185:-.394):dragon(b)?-.12:0
  const {m:paw,base}=joint(model,b,'paw',p=>sole(p,entry))
  paw.name=front?'monster-forefoot':'monster-paw'
  const leg=casting(model,b,front?'hand-'+(s>0?'r':'l'):'shin',p=>shank(p,entry,front),.87)
  const socket=new T.Vector3(s*stance*.91,-.028,z)
  return {leg,paw,base,socket,z,s,stance,sign:front?-s:s}
 }))
 const pos=new T.Vector3()
 return (shift:number,push:number)=>{
  for(const {leg,paw,base,socket,z,s,stance,sign} of legs){
   const step=Math.max(0,sign*shift)
   paw.position.set(s*stance,base+(hop?.135:.086)*step*step,z+(four?.142:.177)*sign*push)
   pos.copy(socket).applyQuaternion(body.quaternion).add(body.position)
   leg.position.copy(pos)
   const ankle=stone(b)||b==='grove'?.168:b==='frog'?.068:hoof(b)?.126:.094
   const dx=paw.position.x-pos.x,dy=pos.y-paw.position.y-ankle,dz=paw.position.z-pos.z
   leg.rotation.set(-Math.atan2(dz,dy),0,Math.atan2(dx,Math.hypot(dy,dz)))
   leg.scale.y=Math.hypot(dx,dy,dz)
  }
 }
}
