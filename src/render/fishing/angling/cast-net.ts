import * as T from 'three'
import {group} from '../../pets/toys.ts'
import {netParts,netSizes,type NetKind} from '../gear/net-models.ts'
import {netAim} from './net-aim.ts'
import type {castAction} from './cast-action.ts'

type Sample=ReturnType<ReturnType<typeof castAction>>

function swungNet(root:T.Group,kind:NetKind,name:string){
 const {length,radius}=netSizes[kind],{pole,rim,bag,size,tint}=netParts(kind)
 const handle=group(root),hoop=group(handle)
 handle.name=name+'-handle'
 hoop.name=name+'-rim'
 handle.visible=false
 handle.add(pole)
 bag.name=name+'-lace'
 bag.matrixAutoUpdate=false
 hoop.scale.setScalar(size)
 hoop.add(rim,bag)
 const origin=new T.Vector3(),level=new T.Quaternion(),angles=new T.Euler()
 function swing(a:Sample,t:number,water:number,distance:number){
  const {dip,sweep,hand}=a,{reach,tilt,pitch,yaw}=netAim(a,kind,water,distance)
  handle.position.copy(hand)
  handle.rotation.set(pitch,yaw,0,'YXZ')
  pole.position.z=reach-length
  angles.set(tilt,yaw,.14-.28*sweep)
  hoop.quaternion.copy(handle.quaternion).invert().multiply(level.setFromEuler(angles))
  hoop.position.set(0,0,radius).applyQuaternion(hoop.quaternion)
  hoop.position.z+=reach-radius
  // Shear from Y only. Every knot along the rim (Y=0) remains attached,
  // and each player can deform their bag without mutating shared geometry.
  const lag=.454*sweep-.107*Math.sin(21*t)*(1-dip)
  bag.matrix.set(1,lag,0,0, 0,1-.667*dip,0,0, 0,.32*dip,1,0, 0,0,0,1)
  bag.matrixWorldNeedsUpdate=true
  return origin.copy(hoop.position).applyQuaternion(handle.quaternion).add(hand)
 }
 return {handle,swing,tint}
}
/** The big fish net and the light insect net; one stroke shows only its own. */
export function castNets(root:T.Group){
 const scoop=swungNet(root,'scoop','net'),bug=swungNet(root,'bug','bugnet')
 return {
  tint(i:number){scoop.tint(i);bug.tint(i)},
  swing(kind:NetKind|undefined,a:Sample,t:number,water:number,distance:number){
   scoop.handle.visible=kind==='scoop'&&t<.815
   bug.handle.visible=kind==='bug'&&t<.815
   return kind&&(kind==='bug'?bug:scoop).swing(a,t,water,distance)
  }
 }
}
