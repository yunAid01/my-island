import {tailored} from '../wardrobe/tailoring.ts'
import {playerHand} from './player-hand.ts'
import * as T from 'three'
import {group,box,batch} from '../pets/toys.ts'
import {seats,seatPlan} from '../../world/park/riding.ts'
import type {Region} from '../../world/land/terrain.ts'

const up=new T.Vector3(0,1,0),hip=new T.Vector3(0,.4,0)
const skin=0xffd3aa
const grip=(s:number)=>new T.Vector3(s*.37,.326,.472)
const stirrup=(s:number)=>new T.Vector3(s*.42,-.244,.339)

// The pull-out deck rests on crossbeams over the original keel or chassis.
// Keep the rail gauge, drive wheels, sail and propulsion independent of its width.
function passengerDeck(parent:T.Group,id:Region){
 const deck=group(parent)
 deck.name='passenger-deck'
 const metal=id==='moon'||id==='deep',trim=id==='moon'?0x334b88:id==='deep'?0x1a938c:0x9c5432
 for(const x of [-1.35,-.53,.42,1.14])box(deck,trim,x,.177,0,.19,.31,3.27)
 for(let i=-4;i<=4;i++){
  const color=metal?(i%2?0x6494a2:0x72a5b5):(i%2?0xe8af6b:0xc9874c)
  box(deck,color,-.16,.343,i*.385,3.24,.154,.379)
 }
 for(const s of [-1,1]){
  box(deck,trim,-.16,.351,s*1.722,3.41,.226,.126)
  box(deck,0xffca62,-.16,.361,s*1.791,3.3,.047,.029)
  for(const x of [-1.704,.01,1.388]){
   box(deck,trim,x,.544,s*1.705,.092,.54,.123)
   box(deck,0xffedbd,x,.839,s*1.705,.114,.072,.144)
  }
  box(deck,0xf6b647,-.16,.757,s*1.705,3.235,.053,.068)
  if(id==='amazon'){
   box(deck,trim,-1.27,.235,s*1.838,.184,.263,.222)
   box(deck,0xf6b647,-1.27,.381,s*1.838,.218,.067,.222)
  }
 }
 batch(deck)
 return deck
}

const fitted=new WeakMap<T.Group,T.Group[]>()
export function harness(parent:T.Group,id:Region){
 const chairs:T.Group[]=[]
 fitted.set(parent,chairs)
 let deck:T.Group|undefined
 for(const {x,y} of seats(id)){
  const saddle=group(parent,x,y,0)
  saddle.name='seat'
  chairs.push(saddle)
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
   box(saddle,0x482e31,hand.x,hand.y,hand.z,.237,.096,.096).name='grip'
   box(saddle,0xf7bc61,s*.494,.327,hand.z,.041,.103,.103)
   box(saddle,0x653829,hand.x,.015,hand.z,.067,.63,.069)
   box(saddle,0x694634,foot.x,foot.y-.117,foot.z,.34,.09,.406)
   box(saddle,0xeba950,foot.x,-.292,.205,.069,.113,.51)
  }
 }
 return (count:number)=>{
  const plan=seatPlan(id,count),wide=count>2
  if(wide&&!deck)deck=passengerDeck(parent,id)
  if(deck)deck.visible=wide
  while(chairs.length<count){
   const chair=chairs[chairs.length-2]!.clone()
   parent.add(chair)
   chairs.push(chair)
  }
  chairs.forEach((chair,i)=>{
   const seat=plan[i]
   chair.visible=!!seat
   if(seat)chair.position.set(seat.x,seat.y,seat.z)
  })
  for(const part of parent.children){
   const side=Math.sign(part.position.z)
   if(part.name==='deck-wing')part.position.z=side*(wide?1.53:.63)
   if(part.name==='deck-oar'){
    part.position.z=side*(wide?1.838:.872)
    part.position.y=wide?.327:.147
   }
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
  const sleeve=tailored(rig,'sleeve',park?0x79b965:0x399bca,0,0,0,0.23,0.2,0.23);sleeve.name='riding-sleeve';sleeve.userData.side=s
  sleeve.material=sleeve.material.clone();sleeves.push(sleeve.material)
  const wrist=tailored(rig,'sleeve',skin,0,0,0,0.188,0.188,0.188)
  const hand=playerHand(rig,s,skin,0,0,0,.248,.248,.248)
  const thigh=tailored(rig,'sleeve',0x435063,0,0,0,0.28,0.28,0.28);thigh.name='riding-thigh'
  const calf=tailored(rig,'sleeve',0x435063,0,0,0,0.236,0.236,0.236);calf.name='riding-shin';thigh.userData.side=calf.userData.side=s
  const boot=tailored(rig,'shoe',park?0xb93b36:0x684238,0,0,0,0.31,0.256,0.4)
  return (inv:T.Quaternion,sit:number,contact?:Contact)=>{
   const shoulder=new T.Vector3(s*.404,.789,0)
   const h=grip(s),foot=stirrup(s)
   contact?.(s,h,foot)
   h.applyQuaternion(inv).add(hip)
   h.lerp(new T.Vector3(s*.49,.49,.115),1-sit)
   const elbow=hinge(shoulder,h,new T.Vector3(s*.55,-1,0),.284)
   bone(sleeve,shoulder,elbow);bone(wrist,elbow,h);hand.position.copy(h)
   hand.quaternion.setFromUnitVectors(up,elbow.clone().sub(h).normalize())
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
 const seat=fitted.get(vehicle)?.[index]?.position??{...seats(id)[index]!,z:0}
 const local=new T.Quaternion().setFromEuler(new T.Euler(tilt.pitch,0,tilt.roll))
 actor.quaternion.copy(vehicle.quaternion).multiply(faceForward).multiply(local)
 actor.position.set(seat.x,seat.y,seat.z).applyQuaternion(vehicle.quaternion).add(vehicle.position)
 actor.position.sub(hip.clone().applyQuaternion(actor.quaternion))
 return local.invert()
}
