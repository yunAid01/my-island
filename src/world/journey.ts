import {spanFor} from './scale.ts'
import {harborTerrace} from './harbor-terrace.ts'
import {deck} from './deck.ts'
import {depthAt} from './basins.ts'
import {exhibit} from './waters.ts'
import {occupied} from './marina.ts'
import {height,type Region} from './terrain.ts'
import {peaks,rim} from './sky.ts'
import {valid} from './walk.ts'
import {footY} from './home.ts'

import {span,rise,harbor,onPier} from './harbor.ts'
export {span,rise}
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
export function ground(id:Region,seed:number,wx:number,wz:number,naturalHome=false){
 const span=spanFor(id)
 const plank=deck(id,seed,wx,wz)
 if(plank!==null)return plank
 const basin=depthAt(id,wx,wz)
 if(basin)return basin.shallow?basin.y-.24:null
 if(id==='home'&&Math.abs(wx-exhibit.x)<3.32&&Math.abs(wz-exhibit.z)<2.48)return null
 const dock=harbor(id,seed)
 if(onPier(dock,wx,wz))return dock.y
 if(id==='home'){
  const z=wz-dock.start,x=Math.abs(wx)
  const terrace=harborTerrace(wx-dock.x,z)
  if(terrace!==undefined)return terrace===null?null:dock.y+terrace
  if(x<1.53&&z>=-8&&z<0)return dock.y
  if(z>7.65&&z<16.35&&x<6.8){
   if(x>1.6&&Math.abs(z-12)<2.38)return null
   return dock.y
  }
 }
 if(id==='home'&&occupied(wx,wz))return null
 const x=wx/span,z=wz/span
 if(id==='deep')return Math.hypot(x,z)<11.6?height(id,x,z,seed)*rise:null
 if(id==='home')return valid(x,z)?footY(x,z,naturalHome)*rise:null
 if(id==='sky'){
  const floor=skyFloor(x,z,seed)
  return floor===null?null:floor*rise
 }
 if(id==='squirrel'&&Math.hypot(x,z+1)<1.55)return null
 if(id==='lava'&&Math.hypot(x,z+2)<1.45)return null
 if(id==='desert'&&[[-5,-4,4],[4,-5,3.4],[7,-1,2]].some(([a,b,w])=>Math.max(Math.abs(x-a!),Math.abs(z-b!))<w!*.5))return null
 const h=height(id,x,z,seed)
 return h<(id==='moon'&&Math.hypot(x,z)<9?-1.13:-.39)?null:h*rise
}
export function landing(id:Region,seed:number,guestRow=false){
 const {x,y,end}=harbor(id,seed)
 const z=end-1.34-(guestRow?2.42:0)
 return [{x:x-.94,y,z},{x:x+.94,y,z}] as const
}
export function advance(id:Region,seed:number,x:number,z:number,dx:number,dz:number,dt:number){
 const speed=5.6*Math.min(.05,Math.max(0,dt))/Math.max(1,Math.hypot(dx,dz))
 const nx=x+dx*speed,nz=z+dz*speed
 if(ground(id,seed,nx,z)!==null)x=nx
 if(ground(id,seed,x,nz)!==null)z=nz
 return {x,z,y:ground(id,seed,x,z)??0}
}
