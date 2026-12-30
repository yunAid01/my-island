import {grovePlanting,groveScale,treeRadius} from './tree-footprint.ts'
import {coast,river,bridge,groves,seededGroves} from '../homes/home.ts'
import {span} from '../harbor/harbor.ts'
import {plaza} from '../plaza/plaza.ts'
export {coast}
export const places=[[3,2],[-6,4],[6,-2],[0,-7],[-2,8]] as const
export const trees=[[-7,-3],[-6,-6],[6,-6],[7,-4],[-3,-7],[3,-7],[-7,1],[7,1],[-5,5],[5,5]] as const
// Where the first two houses stood. Seeded flowers still keep clear of them.
const oldHouses=[-4,4]
// World units. Only the trunk and the walker's clearance are solid, even
// though valid() receives the smaller terrain coordinates.
export const plazaTree={x:plaza.x,z:plaza.z,radius:1.15} as const
// Seeded scenery and saved slots still count round where the fir first stood.
const firstFir={x:0,z:-1.6*span}
export function groveBlocked(x:number,z:number,exactWalking:boolean){
 return exactWalking?groves.some(([a,b],i)=>Math.hypot(a-x,b-z)<treeRadius(grovePlanting[i]!,groveScale(a,b))/span):
  seededGroves.some(([a,b])=>Math.hypot(a-x,b-z)<.51)
}
export function valid(x:number,z:number,exactWalking=false,seeded=false){
 return Math.hypot(x,z)<coast(Math.atan2(z,x))-.48 &&
 !(z< -9.12&&Math.abs(x)<10) &&
 !(Math.hypot(x*.64,z+9.15)<.87) &&
 (seeded&&bridge(x,z)||Math.abs(x-river(z))>1.94) &&
 !groveBlocked(x,z,exactWalking) &&
 !(seeded&&oldHouses.some(h=>{
  const angle=h<0?.16:-.16,c=Math.cos(angle),s=Math.sin(angle)
  return Math.abs((x-h)*c-(z+4)*s)<.71 && Math.abs((x-h)*s+(z+4)*c-.047)<.58
 })) &&
 !trees.some(([a,b])=>Math.hypot(a-x,b-z)<.235) &&
 Math.hypot(x*span-(seeded?firstFir:plazaTree).x,z*span-(seeded?firstFir:plazaTree).z)>=plazaTree.radius
}
export function step(x:number,z:number,dx:number,dz:number,dt:number){
 const speed=4*Math.min(.05,Math.max(0,dt))/Math.max(1,Math.hypot(dx,dz))
 const nx=x+dx*speed,nz=z+dz*speed
 if(valid(nx,z)) x=nx
 if(valid(x,nz)) z=nz
 return {x,z}
}
