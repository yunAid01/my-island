import * as T from 'three'
import {contact,moveLength} from '../../world/combat/beat.ts'
import type {Key,Move} from '../../world/combat/moves.ts'

export type Fighter={body:T.Group,head:T.Group,arms:T.Group[],legs:T.Group[],limbs:readonly {place:(y:number,z:number,pitch:number,out?:number,turn?:number)=>void}[],grip:T.Group}
/** How far the fighter steps in and springs up so that the edge really arrives. */
export type Reach={step:number,side:number,rise:number,dip:number}
export const tips={sword:1.32,spear:1.9}
const {smoothstep,lerp}=T.MathUtils,ray=new T.Vector3()
const inverse=new T.Quaternion(),carry=new T.Quaternion(),aim=new T.Quaternion(),angle=new T.Euler(0,0,0,'YXZ'),hand=new T.Vector3(),down=new T.Vector3(0,-1,0)
const channels=['pitch','yaw','roll','lean','twist','tilt','dip','shift','spin','hop'] as const
type Sample=Record<typeof channels[number],number>&{arm:[number,number],off:[number,number]}

/** The move at one instant: a slow draw, a fast bite and a long, soft finish. */
export function sampleMove(move:Move,age:number):Sample{
 const k=move.keys,out={arm:[0,0],off:[0,0]} as unknown as Sample
 let a:Key=k[0],b:Key=k[0],u=1
 if(age>k[0].t&&age<=k[1].t){a=k[0];b=k[1];const v=(age-a.t)/(b.t-a.t);u=v*v*(1.35-.35*v)}
 else if(age>k[1].t&&age<=k[2].t){a=k[1];b=k[2];const v=(age-a.t)/(b.t-a.t);u=1-(1-v)**2.2}
 else if(age>k[2].t){a=k[2];b=k[3];u=smoothstep(age,a.t,b.t)}
 for(const c of channels)out[c]=lerp(a[c]??0,b[c]??0,u)
 for(const c of ['arm','off'] as const)for(const i of [0,1] as const)out[c][i]=lerp(a[c]?.[i]??0,b[c]?.[i]??0,u)
 return out
}
/** Draws a move over the fresh carrying pose. The grip never leaves the mitten. */
export function posedMove({body,head,arms,legs,limbs,grip}:Fighter,move:Move,age:number,reach:Reach){
 if(!(age>0&&age<moveLength))return
 const right=arms[0]!,left=arms[1]!,s=sampleMove(move,age),first=move.keys[0].t,held=move.keys[3].t
 const blend=smoothstep(age,0,first)*(1-smoothstep(age,held,moveLength))
 // The step in peaks with the bite and is walked back out afterwards.
 const dash=smoothstep(age,first*.7,contact)*(1-smoothstep(age,held-.06,moveLength-.04)),leap=smoothstep(age,first*.6,contact)*(1-smoothstep(age,contact+.03,held))
 const step=reach.step*dash,side=reach.side*dash,air=s.hop*blend+reach.rise*leap
 carry.copy(body.quaternion).multiply(right.quaternion).multiply(grip.quaternion)
 const spin=s.spin*(age>=moveLength?0:1),turn=spin>=Math.PI*2-1e-6?0:spin*blend
 body.rotation.set(lerp(body.rotation.x,s.lean,blend),lerp(body.rotation.y,s.twist,blend)+turn,lerp(body.rotation.z,s.tilt,blend))
 const lean=body.rotation.x
 body.position.set(lerp(body.position.x,0,blend)+side,lerp(body.position.y,-s.dip,blend)+air,lerp(body.position.z,s.shift-.4*Math.sin(lean),blend)+step)
 head.rotation.y=lerp(head.rotation.y,-.82*s.twist,blend);head.rotation.x=lerp(head.rotation.x,-.2-.62*lean,blend);head.rotation.z=lerp(head.rotation.z,-.67*body.rotation.z,blend)
 right.rotation.x=lerp(right.rotation.x,s.arm[0],blend);right.rotation.z=lerp(right.rotation.z,s.arm[1],blend)
 left.rotation.x=lerp(left.rotation.x,s.off[0],blend);left.rotation.z=lerp(left.rotation.z,s.off[1],blend)
 inverse.copy(body.quaternion).invert()
 angle.set(s.pitch+reach.dip*blend,s.yaw+turn,s.roll);carry.slerp(aim.setFromEuler(angle),blend)
 // The point may graze the grass but never digs into it.
 body.updateMatrix();right.updateMatrix();hand.set(0,-.291,0).applyMatrix4(right.matrix).applyMatrix4(body.matrix)
 const long=tips[move.weapon],floor=T.MathUtils.clamp((.07-hand.y)/long,-1,1);ray.set(0,0,1).applyQuaternion(carry)
 if(ray.y<floor)carry.premultiply(aim.setFromAxisAngle(hand.set(ray.z,0,-ray.x).normalize(),Math.asin(ray.y)-Math.asin(floor)))
 grip.quaternion.copy(right.quaternion).invert().multiply(inverse).multiply(carry)
 if(move.both&&blend>.02){
  // The other mitten takes the shaft ahead of the first one.
  right.updateMatrix();hand.set(0,-.291,0).applyMatrix4(right.matrix)
  const ahead=new T.Vector3(0,0,move.weapon==='spear'?.5:.1).applyQuaternion(aim.copy(right.quaternion).multiply(grip.quaternion)).add(hand).sub(left.position)
  left.quaternion.slerp(aim.setFromUnitVectors(down,ahead.normalize()),blend)
 }
 // One boot leads and the other pushes. Both leave the ground only in a leap or a spin.
 const stance=.2*smoothstep(age,first*.6,contact)*(1-smoothstep(age,held-.04,moveLength-.06)),walk=4*dash*(1-dash)*Math.min(1,reach.step*1.4)*.13
 // A turning boot circles the hips, so the step in is written in the turned frame.
 const along=step*Math.cos(turn)+side*Math.sin(turn),aside=side*Math.cos(turn)-step*Math.sin(turn)
 legs.forEach((_,i)=>limbs[i]!.place(air+(i?walk:walk*.5)+(turn?.03*blend:0),along+(i?stance:-stance*.9),air*(i?-.5:.9),.03*stance+(i?aside:-aside),turn))
}
