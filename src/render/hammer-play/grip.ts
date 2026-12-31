import * as T from 'three'
import {headHalf} from './heads.ts'
import type {malletModel,pangEffects} from './models.ts'

export type Tool=ReturnType<typeof malletModel>
export type Effects=ReturnType<typeof pangEffects>
export type Parts={body:T.Group,arms:T.Group[],legs:T.Group[],tool:Tool,fx:Effects}
const down=new T.Vector3(0,-1,0),grip=new T.Vector3(),aim=new T.Vector3(),turn=new T.Euler(0,0,0,'YXZ')
export const pose=(g:T.Object3D,x:number,y:number,z:number)=>g.quaternion.setFromEuler(turn.set(x,y,z,'YXZ'))
// Both mittens close on one grip in front of the chest, wherever the body leans.
const y=1.04,z=.68
export function hold({body,arms}:Parts){
 arms.forEach((arm,i)=>{
  const s=i?1:-1
  arm.position.set(s*.3,y-.09,z-.31)
  aim.set(s*.05,y+(i?.05:-.03),z).sub(arm.position).normalize()
  arm.quaternion.setFromUnitVectors(down,aim)
 })
 body.updateMatrix()
 return grip.set(0,y,z).applyMatrix4(body.matrix)
}
// Half the head's thickness, and how high its lowest edge stays over the ground:
// just above a friend standing close, and above whoever leaps with it.
const thick=.36,over=2.37
/** Handle long enough that a head of this size passes over everybody. */
export const reachOver=(size:number,at:number,lift:number,pitch:number,tilt=0)=>
 Math.max(1.5,(over+lift-at+size*(headHalf*Math.abs(Math.sin(pitch))+thick+.08*Math.abs(tilt)))/(Math.cos(pitch)*Math.cos(tilt)))
export type Aim={yaw:number,pitch:number,tilt?:number,spin?:number,length:number,size:number,press?:number,level?:number}
export function place({tool}:Parts,at:T.Vector3,{yaw,pitch,tilt=0,spin=0,length,size,press=1,level=0}:Aim){
 tool.mallet.visible=true
 tool.mallet.position.copy(at)
 pose(tool.mallet,pitch,yaw,tilt)
 const wide=.75+.25*size,bulge=size*(1.5-.5*press)
 tool.handle.scale.set(wide,length,wide)
 tool.head.position.y=length
 // `level` stands the head upright on whatever it hits, however high the grip.
 tool.head.rotation.set(level*(Math.PI/2-pitch),spin,0)
 tool.head.scale.set(bulge,bulge,size*press)
}
