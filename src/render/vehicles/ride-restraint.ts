import * as T from 'three'
import {group,oval,shape} from '../pets/toys.ts'

// Restraints are built in the rider's own units (pelvis y .4, shoulders .79,
// facing +Z) and parented to the seat at the rider's scale, so one rig fits
// every ride. Each hinges on a pivot behind the rider and swings down.
const tube=new T.CylinderGeometry(1,1,1,10)
const steel=0xc9d0d4,pad=0x2c3a48,lock=0xf2c33a,strap=0xd8473f
function rod(g:T.Object3D,c:number,a:T.Vector3,b:T.Vector3,r:number){
 const m=shape(g,tube,c,0,0,0,r,a.distanceTo(b),r)
 m.position.lerpVectors(a,b,.5)
 m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),b.clone().sub(a).normalize())
 return m
}
const v=(x:number,y:number,z:number)=>new T.Vector3(x,y,z)
export type RestraintStyle='harness'|'lap'|'belt'
export function restraint(seat:T.Object3D,style:RestraintStyle,scale:number){
 const root=group(seat)
 root.name='ride-restraint'
 root.scale.setScalar(scale)
 let pivot:T.Group,open:number
 if(style==='harness'){
  // Over-the-shoulder bar: side arms hinge beside the shoulders, padded
  // uprights come down in front of the chest and lock below it.
  pivot=group(root,0,.95,-.15);open=-1.7
  for(const s of [-1,1]){
   rod(pivot,steel,v(s*.55,0,0),v(s*.55,0,.62),.04)
   oval(pivot,steel,s*.55,0,0,.07)
   rod(pivot,steel,v(s*.55,0,.62),v(s*.3,0,.64),.04)
   rod(pivot,pad,v(s*.3,0,.64),v(s*.28,-.42,.58),.085)
  }
  rod(pivot,steel,v(-.3,-.44,.58),v(.3,-.44,.58),.045)
  oval(pivot,lock,0,-.46,.62,.09,.07,.06)
 }else if(style==='lap'){
  // A padded lap bar on two side arms hinged beside the hips.
  pivot=group(root,0,.42,-.05);open=-1.4
  for(const s of [-1,1]){rod(pivot,steel,v(s*.56,0,0),v(s*.56,.14,.6),.035);oval(pivot,steel,s*.56,0,0,.06)}
  rod(pivot,pad,v(-.56,.14,.6),v(.56,.14,.6),.075)
  oval(pivot,lock,0,.14,.68,.08,.06,.05)
 }else{
  // A waist belt: two straps that swing in from the sides and buckle.
  pivot=group(root,0,.5,0);open=0
  for(const s of [-1,1]){
   const side=group(pivot,s*.5,0,0);side.name='belt-side'
   rod(side,strap,v(0,0,0),v(-s*.47,0,.42),.04)
   side.userData.side=s
  }
  oval(pivot,steel,0,0,.43,.09,.07,.04)
 }
 const sides=pivot.children.filter(o=>o.name==='belt-side')
 const buckle=style==='belt'?pivot.children.at(-1):undefined
 return {
  root,
  close(k:number){
   if(style==='belt'){
    for(const s of sides)s.rotation.y=(1-k)*1.3*(s.userData.side as number)
    if(buckle)buckle.visible=k>.95
   }else pivot.rotation.x=(1-k)*open
  },
  remove(){root.removeFromParent()}
 }
}
