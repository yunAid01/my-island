import * as T from 'three'
import {netSizes,type NetKind} from '../gear/net-models.ts'

type Stroke={dip:number,sweep:number,pull:number,hand:T.Vector3}
// Where a swung net points. The body reads it to keep both hands on the pole and
// the net itself is drawn from it, so neither can drift from the other.
export function netAim({dip,sweep,pull,hand}:Stroke,kind:NetKind,water:number,distance:number){
 const {length,radius,near}=netSizes[kind],size=radius/.438
 // Slide the hand on the rigid pole for near targets. The hoop tilts about
 // the actual ferrule at its rim, so the handle never separates from it.
 const reach=T.MathUtils.clamp(distance-hand.z+.065,near,length)
 const tilt=.19-.21*dip-.28*pull
 const wet=T.MathUtils.clamp((hand.y-water+.059*size-radius*Math.sin(tilt))/(reach-radius),-.63,.92)
 // The long pole stays under the chin; the short one may flick up past the ear.
 const pitch=(-.22-(kind==='bug'?.621:.17)*pull)*(1-dip)+Math.asin(wet)*dip
 const swing=kind==='bug'?-.41+.764*sweep:-.28+.56*sweep
 return {reach,tilt,pitch,yaw:Math.asin(T.MathUtils.clamp(-hand.x/reach,-.72,.72))+swing}
}
