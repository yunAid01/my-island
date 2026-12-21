import {tailored} from './tailoring.ts'
import * as T from 'three'
import {group,box} from './toys.ts'
import {seats} from '../world/riding.ts'
import type {Region} from '../world/terrain.ts'

const up=new T.Vector3(0,1,0),hip=new T.Vector3(0,.4,0)
const skin=0xffd3aa
const grip=(s:number)=>new T.Vector3(s*.37,.326,.472)
const stirrup=(s:number)=>new T.Vector3(s*.42,-.244,.339)

export function harness(parent:T.Group,id:Region){
 for(const {x,y} of seats(id)){
  const saddle=group(parent,x,y,0)
  saddle.name='seat'
  saddle.rotation.y=Math.PI/2
  box(saddle,0x62392b,0,-.325,0,.85,.315,.71)
  box(saddle,0x9f5435,0,-.254,0,.89,.188,.705)
  tailored(saddle,'pouch',0x733820,0,-.04,-.353,.81,.51,.116).name='backrest'
  tailored(saddle,'pouch',0xac6439,0,-.029,-.304,.696,.404,.098)
  box(saddle,0xd69649,0,.119,-.409,.58,.025,.022)
  box(saddle,0xf7bc61,0,.327,.472,1.02,.079,.083)
  // Bridge the raised rear seat to the curved back or flat deck.
  const bottom=(id==='desert'||id==='sky'||id==='amazon'?-.085:-.155)-y
  const top=-.43
  box(saddle,0x573326,0,(bottom+top)/2,0,.74,top-bottom,.59).name='support'
  box(saddle,0xd69649,0,-.49,0,.78,.049,.62)
  for(const s of [-1,1]){
   const hand=grip(s),foot=stirrup(s)
   box(saddle,0x482e31,hand.x,.327,hand.z,.237,.096,.096).name='grip'
   box(saddle,0xf7bc61,s*.494,.327,hand.z,.041,.103,.103)
   box(saddle,0x653829,hand.x,.015,hand.z,.067,.63,.069)
   box(saddle,0x694634,foot.x,foot.y-.117,foot.z,.34,.09,.406)
   box(saddle,0xeba950,foot.x,-.292,.205,.069,.113,.51)
  }
 }
}

// Analytic two-link inverse kinematics with a preferred bend direction.
export function hinge(a:T.Vector3,b:T.Vector3,bend:T.Vector3,length:number){
 const axis=b.clone().sub(a).normalize()
 const pole=bend.clone().addScaledVector(axis,-bend.dot(axis)).normalize()
 return a.clone().lerp(b,.5).addScaledVector(pole,Math.sqrt(Math.max(0,length**2-a.distanceToSquared(b)*.25)))
}
function bone(mesh:T.Mesh,a:T.Vector3,b:T.Vector3){
 mesh.position.lerpVectors(a,b,.5)
 mesh.scale.y=a.distanceTo(b)+.094
 mesh.quaternion.setFromUnitVectors(up,b.clone().sub(a).normalize())
}
type Contact=(side:number,hand:T.Vector3,foot:T.Vector3)=>void
export function ridingLimbs(root:T.Group,park:boolean){
 const rig=group(root)
 rig.name='riding-limbs'
 rig.visible=false
 const sleeves:T.MeshStandardMaterial[]=[]
 const sides=[-1,1].map(s=>{
  const sleeve=tailored(rig,'sleeve',park?0x79b965:0x399bca,0,0,0,0.23,0.2,0.23)
  sleeve.material=sleeve.material.clone();sleeves.push(sleeve.material)
  const wrist=tailored(rig,'sleeve',skin,0,0,0,0.188,0.188,0.188)
  const hand=tailored(rig,'mitt',skin,0,0,0,0.248,0.248,0.248)
  const thigh=tailored(rig,'sleeve',0x435063,0,0,0,0.28,0.28,0.28)
  const calf=tailored(rig,'sleeve',0x435063,0,0,0,0.236,0.236,0.236)
  const boot=tailored(rig,'shoe',park?0xb93b36:0x684238,0,0,0,0.31,0.256,0.4)
  return (inv:T.Quaternion,sit:number,contact?:Contact)=>{
   const shoulder=new T.Vector3(s*.404,.789,0)
   const h=grip(s),foot=stirrup(s)
   contact?.(s,h,foot)
   h.applyQuaternion(inv).add(hip)
   h.lerp(new T.Vector3(s*.49,.49,.115),1-sit)
   const elbow=hinge(shoulder,h,new T.Vector3(s*.55,-1,0),.284)
   bone(sleeve,shoulder,elbow);bone(wrist,elbow,h);hand.position.copy(h)
   const pelvis=new T.Vector3(s*.198,.4,0)
   foot.applyQuaternion(inv).add(hip)
   foot.lerp(new T.Vector3(s*.19,.128,.05),1-sit)
   const knee=hinge(pelvis,foot,new T.Vector3(s,.21,.8),.293)
   bone(thigh,pelvis,knee);bone(calf,knee,foot)
   boot.position.copy(foot);boot.quaternion.copy(inv)
  }
 })
 return {rig,tint:(color:number)=>sleeves.forEach(m=>m.color.setHex(color)),
  pose:(inv:T.Quaternion,sit=1,contact?:Contact)=>sides.forEach(fn=>fn(inv,sit,contact))}
}

const faceForward=new T.Quaternion().setFromAxisAngle(up,Math.PI/2)
export function mountPose(actor:T.Group,vehicle:T.Group,id:Region,index:number,tilt:{pitch:number,roll:number}){
 const seat=seats(id)[index]!
 const local=new T.Quaternion().setFromEuler(new T.Euler(tilt.pitch,0,tilt.roll))
 actor.quaternion.copy(vehicle.quaternion).multiply(faceForward).multiply(local)
 actor.position.set(seat.x,seat.y,0).applyQuaternion(vehicle.quaternion).add(vehicle.position)
 actor.position.sub(hip.clone().applyQuaternion(actor.quaternion))
 return local.invert()
}
