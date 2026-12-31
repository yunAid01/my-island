import * as T from 'three'
import {contact,moveLength} from '../../world/combat/beat.ts'
import type {Key,Move} from '../../world/combat/moves.ts'
import {drawIn,offHand} from './off-hand.ts'

export type Fighter={body:T.Group,head:T.Group,arms:T.Group[],legs:T.Group[],limbs:readonly {place:(y:number,z:number,pitch:number,out?:number,turn?:number)=>void}[],grip:T.Group}
/** How far the fighter steps in and springs up so that the edge really arrives. */
export type Reach={step:number,side:number,rise:number,dip:number}
export const tips={sword:1.32,spear:1.9}
const {smoothstep,lerp}=T.MathUtils,ray=new T.Vector3()
const inverse=new T.Quaternion(),carry=new T.Quaternion(),aim=new T.Quaternion(),angle=new T.Euler(0,0,0,'YXZ'),hand=new T.Vector3(),across=new T.Vector3(1,0,0),to=new T.Vector3(),clear=.635
const channels=['pitch','yaw','roll','lean','twist','tilt','dip','shift','spin','hop','press','kick','flip'] as const,pivot=.72,round=Math.PI*2-1e-6
type Sample=Record<typeof channels[number],number>&{arm:[number,number],off:[number,number]}

/** The move at one instant: a slow draw, a fast bite, a soft finish and whatever flourish follows. */
export function sampleMove(move:Move,age:number):Sample{
 const k=move.keys,out={arm:[0,0],off:[0,0]} as unknown as Sample
 let i=0;while(i<k.length-1&&age>k[i]!.t)i++
 const b:Key=k[i]!,a:Key=k[i-1]??b,v=i?Math.min(1,(age-a.t)/(b.t-a.t)):1
 const u=b.t===contact?v*v*(1.35-.35*v):a.t===contact?1-(1-v)**2.2:v*v*(3-2*v)
 for(const c of channels)out[c]=lerp(a[c]??0,b[c]??0,u)
 for(const c of ['arm','off'] as const)for(const i of [0,1] as const)out[c][i]=lerp(a[c]?.[i]??0,b[c]?.[i]??0,u)
 return out
}
/** Draws a move over the pose it finds, which is the last blow of a string or the plain carrying one. The grip
 *  never leaves the mitten, and the last key is held: `settle.ts` brings the figure back to rest. */
export function posedMove({body,head,arms,legs,limbs,grip}:Fighter,move:Move,age:number,reach:Reach){
 if(!(age>0&&age<moveLength))return
 const right=arms[0]!,left=arms[1]!,s=sampleMove(move,age),first=move.keys[0]!.t,held=.56
 const blend=smoothstep(age,0,first)
 // The step in peaks with the bite and is mostly walked back out afterwards.
 const dash=smoothstep(age,first*.7,contact)*(1-.6*smoothstep(age,held-.06,moveLength-.04)),leap=smoothstep(age,first*.6,contact)*(1-smoothstep(age,contact+.03,held))
 const step=reach.step*dash,side=reach.side*dash,air=s.hop*blend+reach.rise*leap
 carry.copy(body.quaternion).multiply(right.quaternion).multiply(grip.quaternion)
 const turn=Math.abs(s.spin)>=round?0:s.spin*blend
 body.rotation.set(lerp(body.rotation.x,s.lean,blend),lerp(body.rotation.y,s.twist,blend)+turn,lerp(body.rotation.z,s.tilt,blend))
 const lean=body.rotation.x
 body.position.set(lerp(body.position.x,0,blend)+side,lerp(body.position.y,-s.dip,blend)+air,lerp(body.position.z,s.shift-.4*Math.sin(lean),blend)+step)
 const press=s.press*blend;body.scale.set(1+.6*press,1-press,1+.6*press)
 head.rotation.y=lerp(head.rotation.y,-.82*s.twist,blend);head.rotation.x=lerp(head.rotation.x,-.2-.62*lean,blend);head.rotation.z=lerp(head.rotation.z,-.67*body.rotation.z,blend)
 right.rotation.x=lerp(right.rotation.x,s.arm[0],blend);right.rotation.z=lerp(right.rotation.z,s.arm[1],blend)
 left.rotation.x=lerp(left.rotation.x,s.off[0],blend);left.rotation.z=lerp(left.rotation.z,s.off[1],blend)
 inverse.copy(body.quaternion).invert()
 angle.set(s.pitch+reach.dip*blend,s.yaw+turn,s.roll);carry.slerp(aim.setFromEuler(angle),blend)
 if(move.both)drawIn(right,left,ray.set(0,0,1).applyQuaternion(carry).applyQuaternion(inverse),move.weapon==='spear'?.5:.1,blend)
 // The point may graze the grass but never digs into it.
 body.updateMatrix();right.updateMatrix();hand.set(0,-.291,0).applyMatrix4(right.matrix).applyMatrix4(body.matrix)
 // A shaft that would pass through the big head is turned just clear of it.
 to.copy(head.position).applyMatrix4(body.matrix).sub(hand);const away=to.length(),apart=Math.asin(Math.min(1,clear/away)),angleTo=ray.set(0,0,1).applyQuaternion(carry).angleTo(to)
 if(angleTo<apart)carry.premultiply(aim.setFromAxisAngle(to.cross(ray).normalize(),(apart-angleTo)*blend))
 const long=tips[move.weapon],floor=T.MathUtils.clamp((.07+.8*Math.max(0,press)-hand.y)/long,-1,1);ray.set(0,0,1).applyQuaternion(carry)
 if(ray.y<floor)carry.premultiply(aim.setFromAxisAngle(hand.set(ray.z,0,-ray.x).normalize(),Math.asin(ray.y)-Math.asin(floor)))
 grip.quaternion.copy(right.quaternion).invert().multiply(inverse).multiply(carry)
 if(move.both&&blend>.02){
  // The other mitten takes the shaft ahead of the first one.
  right.updateMatrix();hand.set(0,-.291,0).applyMatrix4(right.matrix)
  offHand(left,hand,ray.set(0,0,1).applyQuaternion(aim.copy(right.quaternion).multiply(grip.quaternion)),move.weapon==='spear'?.5:.1,blend)
 }
 // One boot leads and the other pushes. Both leave the ground only in a leap or a spin.
 const stance=.2*smoothstep(age,first*.6,contact)*(1-.6*smoothstep(age,held-.04,moveLength-.06)),walk=4*dash*(1-dash)*Math.min(1,reach.step*1.4)*.13
 // A turning boot circles the hips, so the step in is written in the turned frame.
 const along=step*Math.cos(turn)+side*Math.sin(turn),aside=side*Math.cos(turn)-step*Math.sin(turn)
 const kick=s.kick*blend
 legs.forEach((_,i)=>limbs[i]!.place(air+(i?walk+.24*kick:walk*.5)+(turn?.03*blend:0),along+(i?stance+.3*kick:-stance*.9),air*(i?-.5:.9)-(i?.7*kick:0),.03*stance+(i?aside:-aside),turn))
 // A somersault turns the finished figure as one piece about its hips, boots and blade and all.
 const flip=Math.abs(s.flip)>=round?0:s.flip*blend
 if(flip){aim.setFromAxisAngle(across,flip);body.position.y-=pivot+air;body.position.z-=step;body.position.applyQuaternion(aim);body.position.y+=pivot+air;body.position.z+=step;body.quaternion.premultiply(aim)}
}
