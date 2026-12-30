import {mode} from '../harbor/harbor.ts'
import type {Region} from '../land/terrain.ts'

export function seats(id:Region){
 const deck=id==='sky'||id==='desert'||id==='amazon'
 const y=id==='moon'?.79:deck?.58:id==='deep'?.89:.85
 return [{x:.78,y},{x:-1.1,y:y+.08}] as const
}
// Wing clearance between two flying mounts on a three- or four-person trip.
export const formationOffset={x:7.6,y:1.6,z:2.7} as const
export function capacity(id:Region){
 return id==='moon'||id==='sky'||id==='amazon'||id==='deep'?4:2
}

// The crew sits in role order across the open deck. The raised inner
// bench faces the same bow as the outer pair. A lone rider takes the helm.
export function seatPlan(id:Region,count:number){
 if(!Number.isInteger(count)||count<1||count>capacity(id))throw RangeError('Invalid passenger count')
 const pair=seats(id)
 return Array.from({length:count},(_,i)=>{
  const {x,y}=pair[i%2]!
  if(count<=2)return {x,y,z:0}
  return {x,y:y+.37+(i>=2?.11:0),z:i>=2?-1.055:1.055}
 })
}
// Heading is measured from +X toward -Z. A positive bank turns left.
export function motion(distance:number,id:Region){
 if(id==='moon')return {bank:0,pitch:0,yaw:0}
 const speed=118/13,phase=.095*distance
 const slope=3.21*.095*Math.cos(phase)
 const curvature=3.21*.095**2*Math.sin(phase)/(1+slope*slope)**1.5
 const bank=Math.atan(speed*speed*curvature/9.81)
 const fly=mode(id)==='fly'
 const pitch=fly?Math.atan(.125*1.47*Math.cos(.125*distance)/Math.hypot(1,slope))
  :id==='deep'?-.13*Math.sin(.11*distance):0
 return {yaw:-Math.atan(slope),bank:bank*(fly?1:.32),pitch}
}
export function lean(body:{pitch:number,roll:number},frame:ReturnType<typeof motion>,dt:number){
 const alpha=1-Math.exp(-8*Math.min(.1,dt))
 return {
  pitch:body.pitch+(.13+.52*frame.pitch-body.pitch)*alpha,
  roll:body.roll+(-.34*frame.bank-body.roll)*alpha
 }
}
