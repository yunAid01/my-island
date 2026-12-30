import type {Region} from '../land/terrain.ts'
import {expeditionHeight} from '../travel/expedition-expansion.ts'
import {spanFor} from '../land/scale.ts'
import {rise,harbor} from '../harbor/harbor.ts'
import {waterparkReserved} from '../waterpark/waterpark.ts'
import {ground} from '../travel/journey.ts'
import type {WhaleSpec} from './whale-sightings.js'
export type WhaleSite={x:number,y:number,z:number,yaw:number}
// For a real water encounter, find a clear wildlife footprint ahead of the observer.
// Fictional sky/space visitors remain above the highest sampled terrain and are never in ponds.
export function whaleSightingSite(spec:WhaleSpec,seed:number,x:number,z:number,yaw:number):WhaleSite|undefined{
 const region:Region=spec.region,span=spanFor(region),port=harbor(region,seed)
 if(spec.water==='sky'||spec.water==='starlight'){
  const tx=x+10*Math.sin(yaw),tz=z+10*Math.cos(yaw),a=yaw+Math.PI/2
  let h=Math.max(expeditionHeight(region,x/span,z/span,seed)*rise,ground(region,seed,x,z)??-Infinity)
  for(const along of [-4,0,4])for(const side of [-2,0,2])h=Math.max(h,expeditionHeight(region,(tx+along*Math.sin(a)+side*Math.cos(a))/span,(tz+along*Math.cos(a)-side*Math.sin(a))/span,seed)*rise)
  return {x:tx,y:h+3.3,z:tz,yaw:a}
 }
 const depth=spec.size*.5+1.5
 if(spec.water==='deep'){
  const d=8,tx=x+d*Math.sin(yaw),tz=z+d*Math.cos(yaw)
  return {x:tx,y:Math.max(3,expeditionHeight(region,tx/span,tz/span,seed)*rise+2.8),z:tz,yaw:yaw+Math.PI/2}
 }
 const valid=(tx:number,tz:number)=>{
  if(Math.abs(tx-port.x)<4&&tz>port.start-1&&tz<port.end+2)return false
  if(region==='home'&&waterparkReserved(tx,tz))return false
  if(spec.water==='lake'&&Math.hypot(tx/span,tz/span)>=9)return false
  return expeditionHeight(region,tx/span,tz/span,seed)<-.9
 }
 for(const angle of [yaw,yaw+.26,yaw-.26,yaw+.52,yaw-.52])for(const d of [8,11,14,18]){
  const cx=x+d*Math.sin(angle),cz=z+d*Math.cos(angle),a=angle+Math.PI/2
  // Sample front/back, side and swept midsection (the whale glides a short distance).
  let clear=true
  for(const along of [-depth,0,depth])for(const side of [-1.8,0,1.8]){
   const tx=cx+along*Math.sin(a)+side*Math.cos(a),tz=cz+along*Math.cos(a)-side*Math.sin(a)
   if(!valid(tx,tz))clear=false
  }
  if(clear)return {x:cx,y:-.7*rise,z:cz,yaw:a}
 }
 return undefined
}
