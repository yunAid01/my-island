import {spanFor} from './scale.ts'
import type {Region} from './terrain.ts'
const unit=spanFor('home')
function pool(id:Region,x:number,z:number,r:number,y:number,tint:number,stone:number,lobes:number,stretch:number,shallow=false){
 const unit=spanFor(id)
 return {id,x:x*unit,z:z*unit,r,y,tint,stone,lobes,stretch,shallow}
}
export const basins=[
 pool('home',4.45,.15,1.41*unit,.105,0x1b9994,0xbfa377,3,1),
 pool('home',2.3,3.4,4.6,.24,0x68ddd4,0xeac895,5,1.22,true),
 pool('sky',8.22,4.65,3.8,3.95,0x72dcff,0xc5e5ff,6,1.09),
 pool('moon',-1.9,5.8,5.2,1.24,0x7552cf,0x9481d2,7,1.33),
 pool('ice',-4.3,4.1,6.6,1.72,0x2697d6,0xc0f6ff,6,1.34),
 pool('lava',-5.6,3.8,4.15,.72,0x55d2af,0x544151,4,.78),
 pool('amazon',5,6,7.2,1.1,0x519c5e,0x87904d,3,1.24,true),
 pool('desert',-5.8,3.7,3.7,2.6,0x45d7ca,0xd49049,3,1.53,true),
 pool('squirrel',4.8,-3.7,5.55,1.04,0xd39840,0xa25f36,5,.85),
 pool('deep',-5,4.5,4.85,1.32,0x4637ad,0xbd89d7,8,1.17)
]
export type Basin=typeof basins[number]
export const rim=(b:Basin,a:number)=>b.r*(1+.097*Math.sin(a*b.lobes)+.049*Math.sin(2*a))
export function ratio(b:Basin,x:number,z:number){
 const u=(x-b.x)/b.stretch,v=z-b.z
 return Math.hypot(u,v)/rim(b,Math.atan2(u,v))
}
export function depthAt(id:Region,x:number,z:number){
 // The rim never reaches past 1.15 of the radius, so most ground is ruled out at once.
 return basins.find(b=>b.id===id&&Math.abs(z-b.z)<b.r*1.15&&Math.abs(x-b.x)<b.r*b.stretch*1.15&&ratio(b,x,z)<1)
}
export function bank(id:Region,x:number,z:number,h:number){
 const unit=spanFor(id)
 if(id==='home'||id==='sky')return h
 for(const b of basins){
  if(b.id!==id)continue
  const r=ratio(b,x*unit,z*unit)
  if(r>1.65)continue
  const t=Math.max(0,(r-1.12)/.53)
  return h*t+(1-t)*(b.y-(b.shallow?.24:.14))/2.8
 }
 return h
}
export function fryAt(b:Basin,i:number,time:number){
 const a=i*2.4+time*(.21+i*.026),d=b.r*(.34+i*.055)
 return {x:Math.cos(a)*d*b.stretch,z:Math.sin(a)*d,yaw:-a+.11*Math.sin(12*time+i)}
}
