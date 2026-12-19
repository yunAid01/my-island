import {height,type Region} from './terrain.ts'
import {peaks,rim} from './sky.ts'
import {valid} from './walk.ts'
import {footY} from './home.ts'

export const span=2,rise=1.4
function skyFloor(x:number,z:number,seed:number){
 let floor:number|null=null
 for(const [cx,cz,r,h] of peaks){
  const a=Math.atan2(z-cz,x-cx),d=Math.hypot(x-cx,z-cz)
  if(d<r*rim(a,seed*2.4+cx+cz)-.12){
   const b=d/(r*rim(a,seed*2.4+cx+cz))
   const v=.12*Math.sin(1.6*(x-cx)+seed*2.4+cx+cz+Math.cos(2*(z-cz)))*Math.sin(2.3*(z-cz))+.045*Math.cos((x-cx)*5+z-cz)
   floor=h+.1-.13*b**4+v*b
  }
  if(cx===-1)continue
  const u=cx+1,v=cz+1
  const t=((x+1)*u+(z+1)*v)/(u*u+v*v)
  if(t<.4||t>.86||Math.hypot(x+1-t*u,z+1-t*v)>.59)continue
  const bridge=2.9+(h-2.9)*t+.5*Math.sin(Math.PI*(t-.42)/.42)+.145
  return Math.max(floor??-10,bridge)
 }
 return floor
}
export function ground(id:Region,seed:number,wx:number,wz:number){
 const x=wx/span,z=wz/span
 if(id==='home')return valid(x,z)?footY(x,z)*rise:null
 if(id==='sky'){
  const floor=skyFloor(x,z,seed)
  return floor===null?null:floor*rise
 }
 if(id==='squirrel'&&Math.hypot(x,z+1)<1.55)return null
 if(id==='lava'&&Math.hypot(x,z+2)<1.45)return null
 if(id==='desert'&&[[-5,-4,4],[4,-5,3.4],[7,-1,2]].some(([a,b,w])=>Math.max(Math.abs(x-a!),Math.abs(z-b!))<w!*.5))return null
 const h=height(id,x,z,seed)
 return h<-.39?null:h*rise
}
export function landing(id:Region,seed:number){
 const [cx,cz]=id==='sky'?[-6,2]:id==='ice'||id==='amazon'?[12,7]:id==='deep'?[9,11]:[0,11]
 for(let i=0;i<1000;i++){
  const x=cx+.5*Math.sqrt(i)*Math.cos(2.4*i),z=cz+.5*Math.sqrt(i)*Math.sin(2.4*i)
  const a=ground(id,seed,x-.94,z),b=ground(id,seed,x+.94,z)
  if(a===null||b===null||Math.min(a,b)<0)continue
  if(![-1,0,1].every(k=>[-.6,0,.6].every(d=>ground(id,seed,x+k*1.27,z+d)!==null)))continue
  return [{x:x-.94,y:a,z},{x:x+.94,y:b,z}] as const
 }
 throw Error('Missing landing area on '+id)
}
export function advance(id:Region,seed:number,x:number,z:number,dx:number,dz:number,dt:number){
 const speed=5.6*Math.min(.05,Math.max(0,dt))/Math.max(1,Math.hypot(dx,dz))
 const nx=x+dx*speed,nz=z+dz*speed
 if(ground(id,seed,nx,z)!==null)x=nx
 if(ground(id,seed,x,nz)!==null)z=nz
 return {x,z,y:ground(id,seed,x,z)??0}
}
