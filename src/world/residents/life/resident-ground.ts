import {ground,walkingGround,span} from '../../travel/journey.ts'
import {depthAt} from '../../land/basins.ts'
import {homeLots} from '../../talk/community.ts'
import {homeSolid} from '../../homestead/sites.ts'
import {places,trees,plazaTree} from '../../land/walk.ts'
import {route} from '../../land/footpath.ts'
import {bottaBlocked} from '../botta/botta-village.ts'
import {stageBlocked} from '../../plaza/concert.ts'
import {streetBlocked} from '../../plaza/high-street.ts'
import {barbecueBlocked} from '../../plaza/barbecue.ts'
import {fishMarketBlocked} from '../../fishing/market/fish-market.ts'
import {fishingStoreBlocked} from '../../fishing/market/fishing-store.ts'
import {stationBlocked} from '../../city/city.ts'
import {tailorBlocked} from '../../shops/tailor-shop.ts'
import {garageBlocked} from '../../vehicles/village-garage.ts'
import {nurseryBlocked} from '../../homes/boksul-yard.ts'
import {mailboxBlocked} from '../../mail/mailbox.ts'
import {townBlocked} from '../../plaza/new-town.ts'

// Where neighbours may set foot, and how a walk along a checked route goes.
const solid=(x:number,z:number)=>townBlocked(x,z)||bottaBlocked(x,z)||stageBlocked(x,z)||streetBlocked(x,z)||
 barbecueBlocked(x,z)||fishMarketBlocked(x,z)||fishingStoreBlocked(x,z)||stationBlocked(x,z)||tailorBlocked(x,z)||
 garageBlocked(x,z)||nurseryBlocked(x,z)||mailboxBlocked(x,z,true)
export const teaTable={x:-8,z:5.7}
export const teaSeats=[{x:-9.55,z:5.7},{x:-8,z:7.25},{x:-6.45,z:5.7}] as const
export type Point={x:number,z:number}
export const gap=(a:Point,b:Point)=>Math.hypot(a.x-b.x,a.z-b.z)
export const teaBlocked=(x:number,z:number)=>Math.hypot(x-teaTable.x,z-teaTable.z)<1.05||teaSeats.some(p=>Math.hypot(x-p.x,z-p.z)<.37)
export function pass(x:number,z:number){
 return ground('home',0,x,z)!==null&&!depthAt('home',x,z)&&
 homeLots.every(([a,b],i)=>i>2||Math.abs(x-a)>2.6||Math.abs(z-b)>2.6)&&!homeSolid(x,z,.6)&&
 [...places,...trees].every(([a,b])=>Math.hypot(x-a*span,z-b*span)>2.2)&&
 Math.hypot(x-plazaTree.x,z-plazaTree.z)>1.8&&Math.hypot(x-teaTable.x,z-teaTable.z)>1.05&&
 walkingGround('home',0,x,z)!==null&&!solid(x,z)
}
export const returnToLife=(start:Point,target:Point)=>route(start,target,pass)
export function excursionPass(x:number,z:number){
 return pass(x,z)&&!teaBlocked(x,z)
}
// The pathfinder samples chords; keep a modest buffer around solid corners,
// without expanding the whole map or repeating terrain-height queries.
export function wanderPass(x:number,z:number){
 if(!excursionPass(x,z)||solid(x-.16,z)||solid(x+.16,z)||solid(x,z-.16)||solid(x,z+.16))return false
 // The reclaimed harbor lawn has a narrow shore ribbon, so also stay
 // away from the lip there (rather than expanding every ground query).
 return x<16||z<75||[-.16,.16].every(d=>walkingGround('home',0,x+d,z)!==null&&walkingGround('home',0,x,z+d)!==null)
}
export type Path={points:Point[],lengths:number[],total:number}
export function along(path:Path,u:number,reverse:boolean){
 const {points,lengths,total}=path
 let d=total*Math.max(0,Math.min(1,u))
 for(let k=0;k<lengths.length;k++){
  const length=lengths[k]!,a=points[k]!,b=points[k+1]!
  if(d<=length||k===lengths.length-1){
   const r=Math.min(1,d/length)
   return {x:a.x+(b.x-a.x)*r,z:a.z+(b.z-a.z)*r,yaw:Math.atan2(b.x-a.x,b.z-a.z)+(reverse?Math.PI:0)}
  }
  d-=length
 }
 return {...points[0]!,yaw:0}
}
