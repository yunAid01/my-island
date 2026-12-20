import {mode} from './harbor.ts'
import type {Region} from './terrain.ts'

export function seats(id:Region){
 const deck=id==='sky'||id==='desert'||id==='amazon'
 const y=id==='moon'?.79:deck?.58:id==='deep'?.89:.85
 return [{x:.78,y},{x:-1.1,y:y+.08}] as const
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
