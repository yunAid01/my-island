import type {Block} from './kinds.ts'

export type Spot={x:number,z:number,turn:number}
type Point=readonly [number,number]
// Headings follow three.js: a turn takes local x towards -z.
export function place(s:Spot,u:number,v:number):Point{
 const a=s.turn*Math.PI/180,c=Math.cos(a),n=Math.sin(a)
 return [s.x+u*c+v*n,s.z-u*n+v*c]
}
export function local(s:Spot,x:number,z:number):Point{
 const a=s.turn*Math.PI/180,c=Math.cos(a),n=Math.sin(a),u=x-s.x,v=z-s.z
 return [u*c-v*n,u*n+v*c]
}
export function inside(s:Spot,b:Block,x:number,z:number,grow=0){
 const [u,v]=local(s,x,z)
 return b.r?Math.hypot(u-(b.x??0),v-(b.z??0))<b.r+grow:Math.abs(u-(b.x??0))<b.w/2+grow&&Math.abs(v-(b.z??0))<b.d/2+grow
}
function outline(s:Spot,b:Block,shrink:number):Point[]{
 const cx=b.x??0,cz=b.z??0
 if(b.r)return Array.from({length:12},(_,i)=>place(s,cx+(b.r!-shrink)*Math.cos(i*Math.PI/6),cz+(b.r!-shrink)*Math.sin(i*Math.PI/6)))
 const w=Math.max(.01,b.w/2-shrink),d=Math.max(.01,b.d/2-shrink)
 return [[-w,-d],[w,-d],[w,d],[-w,d]].map(([u,v])=>place(s,cx+u!,cz+v!))
}
// Two outlines cross unless some edge of either one separates them.
export function crosses(a:Spot,p:Block,b:Spot,q:Block,shrink=.03){
 const A=outline(a,p,shrink),B=outline(b,q,shrink)
 for(const shape of [A,B])for(let i=0;i<shape.length;i++){
  const [x,z]=shape[i]!,[u,v]=shape[(i+1)%shape.length]!,nx=v-z,nz=x-u
  let a0=Infinity,a1=-Infinity,b0=Infinity,b1=-Infinity
  for(const [px,pz] of A){const n=px*nx+pz*nz;a0=Math.min(a0,n);a1=Math.max(a1,n)}
  for(const [px,pz] of B){const n=px*nx+pz*nz;b0=Math.min(b0,n);b1=Math.max(b1,n)}
  if(a1<=b0||b1<=a0)return false
 }
 return true
}
// Points spread over a footprint, edges included.
export function spread(s:Spot,b:Block,gap:number,inset=.06):Point[]{
 const cx=b.x??0,cz=b.z??0,out:Point[]=[]
 if(b.r){
  out.push(place(s,cx,cz))
  const rings=Math.max(1,Math.ceil(b.r/gap))
  for(let j=1;j<=rings;j++)for(let i=0;i<8;i++)out.push(place(s,cx+(b.r-inset)*j/rings*Math.cos(i*Math.PI/4),cz+(b.r-inset)*j/rings*Math.sin(i*Math.PI/4)))
  return out
 }
 const w=Math.max(0,b.w/2-inset),d=Math.max(0,b.d/2-inset),nu=Math.max(2,Math.ceil(b.w/gap)),nv=Math.max(b.d>.3?2:1,Math.ceil(b.d/gap))
 for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++)out.push(place(s,cx-w+2*w*i/nu,cz-d+2*d*j/nv))
 return out
}
export const ends=(s:Spot,run:number)=>[place(s,-run/2,0),place(s,run/2,0)] as const
// How far a kind reaches from its middle, whichever way it is turned.
export const reachOf=(blocks:readonly Block[])=>Math.max(...blocks.map(b=>Math.hypot(b.x??0,b.z??0)+(b.r??Math.max(b.w,b.d)/2)))
