import * as T from 'three'
import {group} from '../../pets/toys.ts'
import {atelierMesh} from '../../atelier/atelier.ts'
import {rimGeometry} from '../gear/fishing-gear-look.ts'
import type {castAction} from './cast-action.ts'

type Sample=ReturnType<ReturnType<typeof castAction>>

export function scoopNet(root:T.Group){
 const handle=group(root),pole=atelierMesh('handle'),hoop=group(handle)
 handle.name='net-handle'
 hoop.name='net-rim'
 handle.add(pole)
 const bag=atelierMesh('lace')
 bag.name='net-lace'
 bag.matrixAutoUpdate=false
 const rim=atelierMesh('rim');hoop.add(rim,bag)
 const origin=new T.Vector3(),level=new T.Quaternion(),angles=new T.Euler()
 function swing(a:Sample,t:number,water:number,distance:number){
  const {dip,sweep,pull,hand}=a
  handle.position.copy(hand)
  // Slide the hand on the rigid pole for near targets. The hoop tilts about
  // the actual ferrule at its rim, so the handle never separates from it.
  const reach=T.MathUtils.clamp(distance-hand.z+.065,1.24,1.58)
  const radius=.438,tilt=.19-.21*dip-.28*pull
  const wet=T.MathUtils.clamp((hand.y-water+.059-radius*Math.sin(tilt))/(reach-radius),-.63,.92)
  const pitch=(-.22-.621*pull)*(1-dip)+Math.asin(wet)*dip
  const yaw=Math.asin(T.MathUtils.clamp(-hand.x/reach,-.72,.72))-.41+.764*sweep
  handle.rotation.set(pitch,yaw,0,'YXZ')
  pole.position.z=reach-1.58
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
 return {handle,swing,tint(index:number){rim.geometry=rimGeometry(index)}}
}
