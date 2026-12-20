import type {Region} from './terrain.ts'

export const viewYaw=28*Math.PI/180
export function walkingAxes(x:number,z:number,close:boolean){
 if(!close)return {x,z}
 const c=Math.cos(viewYaw),s=Math.sin(viewYaw)
 return {x:c*x+s*z,z:c*z-s*x}
}
const flow={home:3.1,lava:4.4,sky:5.2,ice:4.7,amazon:2.7,deep:1.25,desert:5.7,squirrel:3.6,moon:1.72}
export function flutter(id:Region,u:number,v:number,t:number){
 if(!u)return {rise:0,depth:0}
 const phase=flow[id]*t-7*u+.61*v
 const gust=.76+.24*Math.sin(t*.85+flow[id])
 return {
  rise:u*(.13*Math.cos(phase*.72)-.15+.045*Math.sin(2*phase)),
  depth:gust*u*(.49*Math.sin(phase)+.11*Math.sin(2.3*phase+v))
 }
}
