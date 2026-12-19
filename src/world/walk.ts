export const coast=(a:number)=>10+.54*Math.sin(3*a)+.38*Math.cos(5*a)+.25*Math.sin(8*a)
export const places=[[3,2],[-6,4],[6,-2],[0,-7],[-2,8]] as const
export const trees=[[-7,-3],[-6,-6],[6,-6],[7,-4],[-3,-7],[3,-7],[-7,1],[7,1],[-5,5],[5,5]] as const
export const houses=[-4,4]
export function valid(x:number,z:number){
 return Math.hypot(x,z)<coast(Math.atan2(z,x))-.48 &&
 !houses.some(h=>Math.abs(h-x)<1.91&&Math.abs(z+4)<1.65) &&
 !trees.some(([a,b])=>Math.hypot(a-x,b-z)<.63) && Math.hypot(x,z+1.6)>1.05
}
export function step(x:number,z:number,dx:number,dz:number,dt:number){
 const speed=4*Math.min(.05,Math.max(0,dt))/Math.max(1,Math.hypot(dx,dz))
 const nx=x+dx*speed,nz=z+dz*speed
 if(valid(nx,z)) x=nx
 if(valid(x,nz)) z=nz
 return {x,z}
}
