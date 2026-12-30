import {solidRect} from './park-contact.ts'
import {route} from '../land/footpath.ts'
// First actual expansion: a garden peninsula linked by a broad boardwalk.
// Coordinates are additive; existing park plots, rides and stored IDs never move.
export const gardenSite={site:18,x:103,z:-9,goal:{x:103,z:-5}} as const
export const gardenLand={x:99,z:-6,rx:24,rz:23} as const
export const gardenBridge={left:60,right:85,z:0,half:3.5} as const
export const gardenBeds=[{x:91,z:-18,w:10,d:5},{x:91,z:10,w:10,d:5},{x:106,z:9,w:8,d:4},{x:113,z:-17,w:6,d:4}] as const
export const gardenPosts=[{x:100.4,z:-11.5},{x:105.6,z:-11.5},{x:100.4,z:-6.5},{x:105.6,z:-6.5}] as const
export function gardenLandRadius(x:number,z:number){return Math.hypot((x-gardenLand.x)/gardenLand.rx,(z-gardenLand.z)/gardenLand.rz)}
export function gardenConnectorArea(x:number,z:number,pad=0){return x>=gardenBridge.left-pad&&x<=gardenBridge.right+pad&&Math.abs(z-gardenBridge.z)<gardenBridge.half+pad}
export function gardenConnector(x:number,z:number){return gardenConnectorArea(x,z)}
export function gardenBridgeBlocked(x:number,z:number){return x>=gardenBridge.left&&x<gardenBridge.right&&Math.abs(Math.abs(z-gardenBridge.z)-(gardenBridge.half-.17))<.45}
export function gardenWalkable(x:number,z:number){
 if(!(gardenConnector(x,z)&&Math.abs(z-gardenBridge.z)<gardenBridge.half-.52)&&gardenLandRadius(x,z)>.94)return false
 if(gardenBridgeBlocked(x,z))return false
 if(Math.abs(x-gardenSite.x)<2.95&&Math.abs(z+11.5)<.42)return false
 return !gardenBeds.some(b=>solidRect(x,z,b.x,b.z,b.w,b.d))&&
  !gardenPosts.some(p=>solidRect(x,z,p.x,p.z,.66,.66))
}
type Point={x:number,z:number}
type Pass=(x:number,z:number)=>boolean
// Gate-centred routing avoids shaving the end of the bridge's rail. A tiny
// clearance around ordinary route samples also protects against diagonal corner cuts.
export function gardenRoute(a:Point,b:Point,ok:Pass):Point[]{

 const gate={x:63,z:0},arrival={x:86,z:0}
 const stops=a.x<=63&&b.x<=63?[b]:a.x<=63?[gate,arrival,b]:b.x<=63?[arrival,gate,b]:[b]
 const result:Point[]=[]
 let p=a
 for(const q of stops){
  const safe=(x:number,z:number)=>ok(x,z)&&((x-p.x)**2+(z-p.z)**2<.0625||(x-q.x)**2+(z-q.z)**2<.0625||
   (ok(x+.11,z)&&ok(x-.11,z)&&ok(x,z+.11)&&ok(x,z-.11)))
  const segment=route(p,q,safe)
  if(!segment.length)return []
  result.push(...segment);p=q
 }
 return result
}