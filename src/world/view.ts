import type {Region} from './terrain.ts'

export const viewYaw=28*Math.PI/180
export function walkingAxes(keys:ReadonlySet<string>,dx:number,dz:number){
 const held=(a:string,b:string)=>Number(keys.has(a)||keys.has(b))
 return {
  x:dx+held('ArrowRight','KeyD')-held('ArrowLeft','KeyA'),
  z:dz+held('ArrowDown','KeyS')-held('ArrowUp','KeyW')
 }
}
// Screen-right and screen-down on the horizontal plane of the last visible lens.
export function screenWalkingAxes({x,z}:{x:number,z:number},yaw:number){
 const c=Math.cos(yaw),s=Math.sin(yaw)
 return {x:x*c+z*s,z:z*c-x*s}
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

export function adjustOrbit(now:{yaw:number,pitch:number},dx:number,dy:number,reset=false){
 if(reset)return {yaw:0,pitch:0}
 return {yaw:Math.max(-.84,Math.min(.84,now.yaw+dx*.004)),
  pitch:Math.max(-.21,Math.min(.22,now.pitch+dy*.003))}
}
