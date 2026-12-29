import {T,group,strut,solid,finishRig,warm,ink,wood,brass,type PreviewRig} from './preview-geometry.ts'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {shape} from '../toys.ts'
import type {PreviewVehicle} from '../../world/garage-preview/catalog.ts'
const sides=[-1,1] as const
const ball=new T.SphereGeometry(1,16,10),block=new RoundedBoxGeometry(1,1,1,1,.13)
const oval=(p:T.Object3D,c:number,x:number,y:number,z:number,w:number,h=w,d=w)=>shape(p,ball,c,x,y,z,w,h,d)
const box=(p:T.Object3D,c:number,x:number,y:number,z:number,w:number,h:number,d:number)=>shape(p,block,c,x,y,z,w,h,d)
/** Standing plush bear, nose +Z. Rider's feet are supported by a real back frame. */
export function giantTeddy(v:PreviewVehicle,realRider=false):PreviewRig&{seat:number,seatZ:number}{
 const root=new T.Group();root.name=v.id
 const body=group(root,0,1.10,0),head=group(body,0,.99,.075)
 solid(body,'upright-plush-torso',p=>{
  oval(p,v.color,0,.22,0,.59,.76,.43)
  oval(p,0xe7c29b,0,.16,.34,.39,.51,.13)
  for(let i=0;i<6;i++)box(p,0xb6815e,0,-.21+i*.095,.458,.055,.022,.023)
  oval(p,0xb98258,0,-.30,-.38,.18,.16,.13)
  box(p,0x5591a2,0,.72,.02,.84,.15,.67)
  oval(p,brass,0,.72,.39,.085,.082,.04)
 })
 solid(head,'round-plush-bear-head',p=>{
  oval(p,v.color,0,.03,0,.55,.48,.42)
  for(const s of sides){
   oval(p,v.color,s*.41,.34,-.025,.19,.20,.16)
   oval(p,0xa57257,s*.41,.35,.10,.122,.13,.067)
   oval(p,ink,s*.21,.06,.394,.064,.077,.045)
   oval(p,warm,s*.19,.084,.428,.018,.021,.012)
   oval(p,0xd89d88,s*.31,-.105,.363,.082,.045,.025)
  }
  oval(p,0xf1d2aa,0,-.16,.34,.26,.18,.18)
  oval(p,ink,0,-.085,.495,.096,.059,.046)
  strut(p,0x915f52,[0,-.13,.511],[0,-.205,.507],.012)
  for(const s of sides)strut(p,0x915f52,[0,-.205,.506],[s*.077,-.18,.48],.013)
 })
 const arms=sides.map(s=>{
  const a=group(body,s*.49,.47,0);a.rotation.z=s*.14
  solid(a,'hanging-plush-arm',p=>{
   oval(p,v.color,0,-.20,0,.19,.34,.20)
   oval(p,v.color,s*.028,-.46,.06,.19,.19,.21)
   oval(p,0xe4b68e,s*.025,-.49,.21,.12,.10,.064)
  });return a
 })
 const legs=sides.map(s=>{
  const g=group(root,s*.25,.70)
  solid(g,'upright-leg',p=>{
   oval(p,v.color,0,-.22,0,.22,.33,.24)
   oval(p,v.color,0,-.49,.05,.21,.19,.25)
   box(p,0xe2b98f,0,-.615,.14,.40,.17,.56)
   for(let i=-1;i<=1;i++)box(p,0xb6815e,i*.092,-.54,.37,.045,.022,.063)
  });return g
 })
 // Low-profile shoulder jige. Cushion is behind the head but at shoulder height.
 // Upper seat is fixed to rails and lower harness, legs straddle the shoulders.
 const rig=group(body,0,0,-.31)
 solid(rig,'jige-harness-and-frame',p=>{
  for(const s of sides){
   strut(p,wood,[s*.29,-.26,-.14],[s*.23,1.14,-.25],.055)
   strut(p,wood,[s*.29,-.26,-.14],[s*.28,.88,-.59],.052)
   strut(p,wood,[s*.28,.88,-.59],[s*.23,1.14,-.25],.047)
   strut(p,0x4e7878,[s*.29,-.22,-.03],[s*.36,.15,.63],.044)
   strut(p,0x4e7878,[s*.36,.15,.63],[s*.26,.69,.48],.044)
   strut(p,0x4e7878,[s*.26,.69,.48],[s*.23,1.14,-.25],.044)
   strut(p,wood,[s*.28,.88,-.59],[s*.28,.88,-.22],.045)
   strut(p,wood,[s*.29,.52,-.24],[s*.53,.36,.25],.045)
   box(p,wood,s*.54,.30,.26,.20,.09,.25)
   box(p,0x6a99a6,s*.54,.356,.26,.19,.045,.24)
  }
  box(p,wood,0,.88,realRider?-.59:-.41,.65,.10,.49)
  box(p,0x6a99a6,0,.96,realRider?-.59:-.41,.58,.08,.43)
  if(realRider)for(const s of sides){
   // Real avatar mittens and boots contact supported rails, no decorative rider.
   strut(p,wood,[s*.23,1.14,-.25],[s*.30,1.34,-.49],.045)
   box(p,0x4e7878,s*.30,1.34,-.49,.17,.07,.10)
   strut(p,wood,[s*.29,.52,-.24],[s*.36,.79,-.47],.042)
   box(p,wood,s*.36,.79,-.47,.21,.065,.21)
   box(p,0x6a99a6,s*.36,.829,-.47,.19,.023,.20)
  }
  box(p,wood,0,.43,-.22,.61,.09,.12)
  box(p,brass,0,.15,.64,.13,.105,.044)
 })
 if(!realRider)solid(rig,'seated-original-islander',p=>{
  // Compact islander seated just above the plush bear's shoulders, facing +Z.
  box(p,0x577c99,0,1.20,-.44,.38,.42,.31)
  for(const s of sides){
   strut(p,0x486479,[s*.13,1.03,-.42],[s*.51,.75,-.12],.082)
   strut(p,0x486479,[s*.51,.75,-.12],[s*.54,.41,.23],.075)
   box(p,warm,s*.54,.40,.26,.16,.10,.24)
   strut(p,0x577c99,[s*.18,1.32,-.43],[s*.29,1.08,-.20],.065)
   strut(p,0xd5a17a,[s*.29,1.08,-.20],[s*.26,1.15,-.15],.053)
   oval(p,0xf0bf94,s*.26,1.15,-.15,.061,.061,.061)
  }
  box(p,0xf1c5a0,0,1.455,-.43,.13,.15,.13)
  oval(p,0xf1c5a0,0,1.70,-.43,.24,.26,.21)
  oval(p,0x8e6046,0,1.85,-.47,.244,.14,.19)
  for(const s of sides){
   oval(p,ink,s*.086,1.73,-.238,.028,.037,.021)
   oval(p,0xe09982,s*.135,1.65,-.249,.042,.024,.011)
  }
  oval(p,0xefbe72,0,1.94,-.42,.24,.089,.22)
  oval(p,0xefbe72,0,1.912,-.22,.205,.027,.16)
 })
 let phase=0
 const moving=finishRig(root,(t,d,steer,active)=>{
  phase+=d*7;const stride=active?Math.min(1,d*32):0
  body.position.y=1.10+.018*stride*Math.sin(phase*2)
  head.rotation.y=steer*.10+.035*Math.sin(t*.9)
  for(let i=0;i<2;i++){
   const a=phase+i*Math.PI,leg=legs[i]!,arm=arms[i]!
   // Foot stays level; stance foot remains in contact while the other is lifted.
   leg.position.z=stride*.22*Math.sin(a)
   leg.position.y=.70+stride*.12*Math.max(0,Math.cos(a))
   arm.rotation.x=-stride*.35*Math.sin(a)
  }
 })
 return {...moving,get seat(){return body.position.y+1.14},seatZ:realRider?-.90:-.84}
}