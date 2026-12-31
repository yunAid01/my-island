import * as T from 'three'

// Where the pieces of the cave go. Nothing here is solid: what stops a walker
// stays in world/shops/shop-interiors.ts.
export const tunnel={x:-.35,half:1.28,high:2.55,deep:2.9}
export const puddles=[{x:-5.9,z:1.6,r:.95},{x:5.7,z:1.1,r:.8},{x:-1.35,z:-3.55,r:.62}] as const
const line=new T.CatmullRomCurve3([[-.35,-9.4],[-.33,-6.6],[.02,-5.05],[1.2,-3.55],[2.38,-2.2],[2.6,-.7],[2.6,1.2],[2.55,2.9],[2.2,4.5],[1.65,6]].map(([x,z])=>new T.Vector3(x,0,z)))
// The track runs from the way in, past the wagon, and on into the dark.
export const track=line.getSpacedPoints(30).map((p,i)=>{const t=line.getTangentAt(i/30);return {x:p.x,z:p.z,yaw:Math.atan2(t.x,t.z)}})
export const fromTrack=(x:number,z:number)=>track.reduce((best,p,i)=>{
 const q=track[Math.min(track.length-1,i+1)]!,dx=q.x-p.x,dz=q.z-p.z,u=T.MathUtils.clamp(((x-p.x)*dx+(z-p.z)*dz)/(dx*dx+dz*dz||1),0,1)
 return Math.min(best,Math.hypot(x-p.x-u*dx,z-p.z-u*dz))
},Infinity)

const chance=(a:number,b:number,c:number)=>((Math.sin(a*127.1+b*311.7+c*74.7)*43758.5453)%1+1)%1
// Broken rock: every cell is one block with its own tilt; `seam` is 0 in the
// crack between two blocks and 1 on the block itself.
export function blocks(u:number,v:number,seed:number){
 const i=Math.floor(u),j=Math.floor(v);let near=9,next=9,u0=0,v0=0,a0=0,b0=0
 for(let a=i-1;a<=i+1;a++)for(let b=j-1;b<=j+1;b++){
  const x=a+.12+.76*chance(a,b,seed),y=b+.12+.76*chance(a,b,seed+1),d=Math.hypot(u-x,v-y)
  if(d<near){next=near;near=d;u0=u-x;v0=v-y;a0=a;b0=b}
  else if(d<next)next=d
 }
 return {seam:T.MathUtils.smoothstep(next-near,.02,.3),tilt:u0*(chance(a0,b0,seed+3)-.5)+v0*(chance(a0,b0,seed+4)-.65),tone:chance(a0,b0,seed+2)}
}
export const ripple=(a:number,b:number,c:number)=>Math.sin(a*1.7+c*1.3)*.5+Math.sin(b*2.3-a*.9+1.1)*.3+Math.sin(c*3.1+a*2.7+b)*.2
