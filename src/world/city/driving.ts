import {vehicles,type Vehicle} from '../vehicles/garage.ts'
import {ground} from '../travel/journey.ts'
import type {Region} from '../land/terrain.ts'

type Blocked=(x:number,z:number)=>boolean
const ring=[[0,0],[1,0],[-1,0],[0,1],[0,-1],[.707,.707],[-.707,.707],[.707,-.707],[-.707,-.707]] as const
export function clearance(id:Region,seed:number,x:number,z:number,kind:Vehicle,blocked:Blocked){
 const r=vehicles[kind].radius
 for(const [u,v] of ring){
  const a=x+u*r,b=z+v*r
  if(ground(id,seed,a,b)===null||blocked(a,b))return false
 }
 return true
}
export function drive(id:Region,seed:number,x:number,z:number,dx:number,dz:number,dt:number,kind:Vehicle,blocked:Blocked,pace=1){
 const speed=5.6*vehicles[kind].speed*Math.max(.4,Math.min(1,Number.isFinite(pace)?pace:1))*Math.min(.05,Math.max(0,dt))/Math.max(1,Math.hypot(dx,dz))
 // Work in short steps so a dropped frame cannot jump a fence. Slide along the clear axis.
 const steps=Math.ceil(speed*Math.hypot(dx,dz)/.17)
 for(let i=0;i<steps;i++){
  const a=x+dx*speed/steps,b=z+dz*speed/steps
  if(dx&&clearance(id,seed,a,z,kind,blocked))x=a
  if(dz&&clearance(id,seed,x,b,kind,blocked))z=b
 }
 return {x,y:ground(id,seed,x,z)??0,z}
}
