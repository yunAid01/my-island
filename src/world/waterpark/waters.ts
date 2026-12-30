import type {PhysicalHabitat} from '../fishing/catalog/fish-diversity.js'
import {spanFor} from '../land/scale.ts'
import {basins,depthAt} from '../land/basins.ts'
import type {Region} from '../land/terrain.ts'
import {expeditionHeight} from '../travel/expedition-expansion.ts'
import {span,harbor,rise} from '../harbor/harbor.ts'
import {walkingGround} from '../travel/journey.ts'
import {tideLine} from '../harbor/marina.ts'
import {river,bridge} from '../homes/home.ts'
import {quaySolid} from '../harbor-town/quay.ts'
import {hillPierSolid} from '../homestead/hill-park.ts'
import {builtFloor} from '../build/places.ts'

export function pond(id:Region){
 return basins.find(b=>b.id===id)??null
}
export const poolLevel=(id:Region)=>pond(id)?.y??0
// The first pond a line would cross, and a spot well inside it: a small pond
// near the feet used to be thrown right over.
const castStep=.15,castFar=8.25
// Four metres above the mean waterline is the maximum safe vertical cast.
// Use the basin surface when present; a wave must not flicker the prompt.
export const maxCastDrop=4
export const castWithinDrop=(standing:number,water:number)=>Number.isFinite(standing)&&Number.isFinite(water)&&standing-water<=maxCastDrop
function pondOnWay(id:Region,x:number,z:number,yaw:number){
 let near=-1,far=-1
 for(let d=.6;d<=castFar;d+=castStep){
  if(depthAt(id,x+d*Math.sin(yaw),z+d*Math.cos(yaw))){if(near<0)near=d;far=d}
  else if(near>=0)break
 }
 return near<0||far-near<.8?undefined:{near,distance:Math.max(near+.3,Math.min(near+2,(near+far)/2))}
}
export function waterTarget(id:Region,seed:number,x:number,z:number,yaw:number){
 const span=spanFor(id)
 const riverCrossing=(id==='home'&&Math.abs(x+11.5*span)<7||id==='amazon'&&Math.abs(x)<5)&&Math.abs(z)<1.45
 const port=harbor(id,seed)
 // Deep-sea fishing is already submerged and has its own local water plane.
 if(id==='deep')return {kind:'deep',yaw,distance:3.45}
 const standing=walkingGround(id,seed,x,z)??expeditionHeight(id,x/span,z/span,seed)*rise
 const seaReach=castWithinDrop(standing,tideLine)
 // Prioritize the player's direction at any reachable length. Only turn
 // when the aimed ray has no valid water, including on the pier.
 for(let i=0;i<24;i++){
  const angle=yaw+Math.ceil(i/2)*(i%2?1:-1)*Math.PI/12
  const pool=pondOnWay(id,x,z,angle)
  for(const d of [3.45,4.9,6.6,castFar]){
   if(pool&&pool.near<d){
    const target=depthAt(id,x+pool.distance*Math.sin(angle),z+pool.distance*Math.cos(angle))
    if(target&&castWithinDrop(standing,target.y))return {kind:'pool',yaw:angle,distance:pool.distance}
    break
   }
   if(!seaReach)continue
   const u=x+d*Math.sin(angle),v=z+d*Math.cos(angle)
   if(depthAt(id,u,v))continue
   if(id==='sky'||id==='moon'||Math.abs(u-port.x)<1.95&&v>=port.start&&v<=port.end||id==='home'&&(quaySolid(u,v)||hillPierSolid(u,v)||builtFloor(u,v)!==undefined))continue
   const a=u/span,b=v/span
   if(expeditionHeight(id,a,b,seed)>-.86||id==='home'&&bridge(a,b))continue
   const fresh=id==='desert'&&Math.hypot(a*.78,b-1)<2.18||id==='home'&&Math.abs(a-river(b))<2&&Math.abs(b)<15||id==='amazon'&&Math.hypot(a,b)<9
   return {kind:fresh?'lake':'sea',yaw:angle,distance:d}
  }
 }
 if(riverCrossing&&seaReach)return {kind:'lake',yaw:0,distance:3.45}
 return null
}

export function nearPond(x:number,z:number,margin:number){
 return basins.some(p=>p.id==='home'&&Math.hypot(x*span-p.x,z*span-p.z)<p.r*p.stretch+margin)
}

// Preserve the historical 'lake'/'pool' cast wire and UI labels. At bite
// time classify the *actual targeted point* for the new habitat roster.
export function physicalFishHabitat(id:Region,x:number,z:number,spot:{kind:string,yaw:number,distance:number}):PhysicalHabitat|undefined{
 if(spot.kind==='sea'||spot.kind==='deep')return spot.kind
 if(spot.kind==='lake')return id==='home'||id==='amazon'?'river':'lake'
 if(spot.kind!=='pool')return
 const basin=depthAt(id,x+Math.sin(spot.yaw)*spot.distance,z+Math.cos(spot.yaw)*spot.distance)
 if(!basin)return
 // The home large freshwater lake and small shallow pond are distinct;
 // ice's existing glacial basin is the frozen lake, not a new pond.
 return id==='ice'||id==='home'&&basin===basins[0]?'lake':'pond'
}