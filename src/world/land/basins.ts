import {eased} from '../smooth.ts'
import {spanFor} from './scale.ts'
import type {Region} from './terrain.ts'
const unit=spanFor('home')
function pool(id:Region,x:number,z:number,r:number,y:number,tint:number,stone:number,lobes:number,stretch:number,shallow=false,key=id+'-main'){
 const unit=spanFor(id)
 return {id,key,x:x*unit,z:z*unit,r,y,tint,stone,lobes,stretch,shallow}
}
export const basins=[
 pool('home',4.45,.15,1.41*unit,.105,0x1b9994,0xbfa377,3,1),
 pool('home',2.3,3.4,4.6,.24,0x68ddd4,0xeac895,5,1.22,true,'home-shallows'),
 pool('sky',8.22,4.65,3.8,3.95,0x72dcff,0xc5e5ff,6,1.09),
 pool('moon',-1.9,5.8,5.2,1.24,0x7552cf,0x9481d2,7,1.33),
 pool('ice',-4.3,4.1,6.6,1.72,0x2697d6,0xc0f6ff,6,1.34),
 pool('lava',-5.6,3.8,4.15,.72,0x55d2af,0x544151,4,.78),
 pool('amazon',5,6,7.2,1.1,0x519c5e,0x87904d,3,1.24,true),
 pool('desert',-5.8,3.7,3.7,2.6,0x45d7ca,0xd49049,3,1.53,true),
 pool('squirrel',4.8,-3.7,5.55,1.04,0xd39840,0xa25f36,5,.85),
 pool('deep',-5,4.5,4.85,1.32,0x4637ad,0xbd89d7,8,1.17),
 // Surveyed sloped public land, outside existing beds, orchard and roads.
 pool('home',58/unit,23/unit,3.5,1.02,0x69d4c8,0xcabb91,5,1,true,'home-hillside-small'),
 pool('home',-42/unit,-80/unit,6,6.74,0x278a9c,0xc4ae8c,4,1,false,'home-hillside-large')
]
export type Basin=typeof basins[number]
export const rim=(b:Basin,a:number)=>b.r*(1+.097*Math.sin(a*b.lobes)+.049*Math.sin(2*a))
export function ratio(b:Basin,x:number,z:number){
 const u=(x-b.x)/b.stretch,v=z-b.z
 return Math.hypot(u,v)/rim(b,Math.atan2(u,v))
}
export function depthAt(id:Region,x:number,z:number,legacyOnly=false){
 // The rim never reaches past 1.15 of the radius, so most ground is ruled out at once.
 return basins.find(b=>b.id===id&&(!legacyOnly||!b.key.startsWith('home-hillside-'))&&Math.abs(z-b.z)<b.r*1.15&&Math.abs(x-b.x)<b.r*b.stretch*1.15&&ratio(b,x,z)<1)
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
 const a=i*2.4+time*(.21+i*.026),d=(b.id==='home'&&b.shallow?3.5:b.r)*(.34+i*.055)
 return {x:Math.cos(a)*d*(b.id==='home'&&b.shallow?1:b.stretch),z:Math.sin(a)*d,yaw:-a+.11*Math.sin(12*time+i)}
}

// Sculpt the actual home terrain under these new ponds. Legacy pond and
// original seeded-forage relief are unaffected. The outer blend stays inside
// the surveyed radius, and stands above water immediately past the wet edge.
const hillsidePonds=basins.slice(-2)
export function homePondBank(x:number,z:number,h:number){
 for(const b of hillsidePonds){
  // No rim reaches past 1.15 of the radius, nor the blend past 1.2 of the rim.
  if(Math.abs(x-b.x)>b.r*b.stretch*1.4||Math.abs(z-b.z)>b.r*1.4)continue
  const d=ratio(b,x,z)
  if(d>=1.2)continue
  const y=b.y/2.8
  if(d<=1)return y-(b.shallow?.24:.68)/2.8+(b.shallow?.15:.56)/2.8*eased((d-.75)/.25)
  const rim=y+.16/2.8
  return rim+(h-rim)*eased((d-1.025)/.175)
 }
 return h
}
