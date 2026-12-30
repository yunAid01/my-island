import type {Stone} from '../floor/crest.ts'
import type {Region} from '../../../world/land/terrain.ts'

type Point=[number,number,number]
export type Island=Exclude<Region,'home'>
export type Palette=[number,number,number,number,number,number,number]
export const {sin,cos,PI}=Math,tau=2*PI
export const sides=[-1,1]
export const brass=0xe6ad58,ivory=0xffedbb,oak=0x99533d,umber=0x553742
// Build in a local bay. +Z faces the floor, +X runs along the spectator row.
// Every ornament is baked directly into the same gallery draw call.
export function bay(g:Stone,a:number,r:number){
 const u=sin(a),v=cos(a)
 const p=(x:number,y:number,z:number):Point=>[(r-z)*u-v*x,y,(r-z)*v+u*x]
 function plank(c:number,x:number,y:number,z:number,w:number,h:number,d:number,tilt=0){
  const at=(i:number,j:number,k:number)=>p(
   x+(i*w*cos(tilt)-j*h*sin(tilt))*.5,
   y+(i*w*sin(tilt)+j*h*cos(tilt))*.5,z+k*d*.5)
  const A=at(-1,-1,1),B=at(1,-1,1),C=at(1,1,1),D=at(-1,1,1)
  const E=at(-1,-1,-1),F=at(1,-1,-1),G=at(1,1,-1),H=at(-1,1,-1)
  g.quad(c,A,B,C,D);g.quad(c,E,H,G,F,.82)
  g.quad(c,A,D,H,E,.88);g.quad(c,B,F,G,C,.76)
  g.quad(c,D,C,G,H,1.08);g.quad(c,A,E,F,B,.64)
 }
 function post(c:number,x:number,y:number,z:number,b:number,t:number,h:number,n=7,dx=0,dz=0){
  const pt=(i:number,top:number)=>{
   const f=(i+.5)*tau/n,rad=top?t:b
   return p(x+rad*sin(f)+top*dx,y+top*h,z+rad*cos(f)+top*dz)
  }
  for(let i=0;i<n;i++){
   const A=pt(i,0),B=pt(i+1,0),C=pt(i+1,1),D=pt(i,1)
   const gain=.94+.128*sin(1.27*i)
   g.tri(c,A,B,C,gain)
   if(t){
    g.tri(c,A,C,D,gain)
    g.tri(c,D,C,p(x+dx,y+h,z+dz),1.12)
   }
  }
 }
 function arc(c:number,x:number,y:number,z:number,r:number,w:number,d:number,from=0,to=tau,n=28){
  const at=(i:number,outer:number,front:number)=>{
   const b=from+(to-from)*i/n,R=r+w*outer
   return p(x+R*cos(b),y+R*sin(b),z+d*front)
  }
  for(let i=0;i<n;i++){
   const A=at(i,0,1),B=at(i,1,1),C=at(i+1,1,1),D=at(i+1,0,1)
   g.quad(c,A,B,C,D,.94+.095*sin(i*.597))
   g.quad(c,A,D,at(i+1,0,0),at(i,0,0),.73)
   g.quad(c,B,C,at(i+1,1,0),at(i,1,0),.88)
  }
 }
 function star(c:number,x:number,y:number,z:number,r:number,n=5){
  const at=(i:number)=>{
   const b=PI*i/n,R=i%2?r*.43:r
   return p(x+R*sin(b),y+R*cos(b),z)
  }
  for(let i=0;i<n*2;i++)g.tri(c,p(x,y,z+.19*r),at(i),at(i+1),i%2?.82:1.12)
 }
 function cap(c:number,x:number,y:number,z:number,r:number){
  post(c,x,y-r*.41,z,.63*r,r,r*.52,8)
  post(c,x,y+.11*r,z,r,.667*r,r*.536,8)
  post(c,x,y+.646*r,z,.667*r,0,r*.226,8)
 }
 function stair(c:number,metal:number,x:number,y:number,z:number,w:number,d:number,n:number){
  for(let j=0;j<n;j++){
   plank(c,x,y+.33*j,z-.31*j,w-.1*j,.36,d-.05*j)
   plank(metal,x,y+.33*j+.146,z-.31*j+d/2-.025*j,w-.09*j,.071,.108)
  }
 }
 return {p,plank,post,arc,star,cap,stair}
}
export type Bay=ReturnType<typeof bay>
