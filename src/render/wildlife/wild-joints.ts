import * as T from 'three'
import type {WildlifePart} from './wildlife.ts'
import {resting} from './wildlife-reaction.ts'

export type Part=(joint:T.Object3D,cut:WildlifePart,color:number,x:number,y:number,z:number,w:number,h:number,d:number,roll?:number)=>void
export const dark=0x372739,cream=0xffecd0
export const pulse=(t:number,at:number,r:number)=>Math.max(0,1-((t-at)/r)**2)**2
export const sides=[-1,1]
export function pivot(parent:T.Object3D,x=0,y=0,z=0){
 const joint=new T.Object3D()
 joint.position.set(x,y,z)
 parent.add(joint)
 return joint
}

export type Pose=(t:number,reaction?:typeof resting,hop?:number)=>void

export function gaze(part:Part,head:T.Object3D,y:number,z:number,dx=.15){
 const lids=pivot(head,0,y,z)
 for(const side of sides){
  part(lids,'bead',dark,side*dx,0,0,.056,.074,.041)
  part(lids,'bead',0xfffcf4,side*dx-.012,.026,.038,.016,.021,.009)
 }
 return (t:number)=>{lids.scale.y=1-.94*pulse(t%4.2,1.78,.092)}
}

// Pose the same tapered mesh between two landmarks. Reuse all scratch
// vectors so a moving herd does not allocate on every animation frame.
const up=new T.Vector3(0,1,0)
function bone(root:T.Object3D,part:Part,color:number,width:number,name:string){
 const joint=pivot(root),axis=new T.Vector3()
 joint.name=name
 part(joint,'shin',color,0,0,0,width,1,width)
 return (from:T.Vector3,to:T.Vector3)=>{
  joint.position.lerpVectors(from,to,.5)
  axis.subVectors(to,from)
  joint.scale.y=.5*axis.length()+width*.42
  joint.quaternion.setFromUnitVectors(up,axis.normalize())
 }
}
export function plantedLeg(root:T.Object3D,part:Part,tint:number,side:number,rear:boolean,low:boolean){
 const foot=new T.Vector3(side*(low?.404:.214),low?.057:.086,rear?-.254:.285)
 const hip=new T.Vector3(),knee=new T.Vector3(),ankle=foot.clone()
 const width=low?.066:.079
 const upper=bone(root,part,tint,width*1.4,'upper-leg'),lower=bone(root,part,tint,width,'lower-leg')
 ankle.z-=.035
 part(root,'paw',low?tint:cream,foot.x,foot.y,foot.z,low?.087:.106,foot.y,low?.136:.151)
 return (height:number)=>{
  const bend=(rear?1:-1)*(1-height)
  hip.set(side*(low?.212:.219),(low?.302:rear?.483:.448)*height,rear?-.294:.217)
  knee.set(side*(low?.446:.241),(low?.172:.248)*height,(rear?-.179:.147)+bend*.44)
  upper(knee,hip);lower(ankle,knee)
 }
}
