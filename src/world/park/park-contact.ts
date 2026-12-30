// Game-space radius of the scaled park visitor, plus a small clearance.
export const parkClearance=.27
export function solidRect(x:number,z:number,cx:number,cz:number,w:number,d:number,pad=parkClearance){
 const dx=Math.max(0,Math.abs(x-cx)-w*.5),dz=Math.max(0,Math.abs(z-cz)-d*.5)
 return dx*dx+dz*dz<=pad*pad
}
export function solidCircle(x:number,z:number,cx:number,cz:number,r:number,pad=parkClearance){return (x-cx)**2+(z-cz)**2<=(r+pad)**2}
// Sweep by small substeps: frame-rate dips must not jump a small planter,
// fence post, or narrow canopy support. Preserve separate-axis wall sliding.
export function parkFootstep(p:{x:number,z:number},dx:number,dz:number,ok:(x:number,z:number)=>boolean){
 const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.12))
 let {x,z}=p
 for(let i=0;i<n;i++){
  const nx=x+dx/n,nz=z+dz/n
  if(dx!==0&&ok(nx,z))x=nx
  if(dz!==0&&ok(x,nz))z=nz
 }
 return {x,z}
}