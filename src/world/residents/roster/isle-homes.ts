import {depthAt} from '../../land/basins.ts'
import {habitat} from '../../land/biome.ts'
import type {IslandId} from '../../land/islands.ts'
import type {Region} from '../../land/terrain.ts'
import {islandTrees} from '../../land/island-trees.ts'
import {spanFor} from '../../land/scale.ts'
import {places,surveying} from '../../land/surveyed-paths.ts'
import {forgeReserved,forgeSite} from '../../forge/forge-site.ts'
import {harbor} from '../../harbor/harbor.ts'
import {raftLandings} from '../../expedition/raft.ts'
import {iceBridge,drift,bridgeLine} from '../../expedition/ice-bridge.ts'
import {skylineReserved,skylineSite} from '../../sky/skyline.ts'
import {peaks} from '../../sky/sky.ts'
import {settle} from '../../talk/community.ts'
import {stillGround} from '../../travel/journey.ts'
import {retreatBlocked,retreatReserved,retreatSites} from '../../travel/retreat-sites.ts'

// Where the four first neighbours of a travel island live now: far apart, all
// round the island. The first addresses in `settle` stay as they were, because
// the woods, villas, forges and saved stumps were laid out around them.
export type IsleHome={name:string,x:number,z:number}
type Point={x:number,z:number}
const gap=(a:Point,b:Point)=>Math.hypot(a.x-b.x,a.z-b.z)
const step=3,half=43,wide=2*half+1

/** Highest and lowest ground under a cottage and its steps, or null on a slope or at the water. */
export function homeFooting(id:IslandId,seed:number,x:number,z:number){
 let low=Infinity,high=-Infinity
 for(const dx of [-1.6,0,1.6])for(const dz of [-1.32,0,1.32,1.45,2.8]){
  const h=stillGround(id,seed,x+dx,z+dz)
  if(h===null)return null
  low=Math.min(h,low);high=Math.max(h,high)
  if(high-low>.66)return null
 }
 return {low,high}
}

// Everything that can be walked to from the pier, on a coarse grid. Islands are
// cut by rivers and gorges, so land in sight is not always land in reach.
const walks=new Map<string,Point[]>()
export function reachable(id:IslandId,seed:number){
 const key=id+'/'+seed,known=walks.get(key)
 if(known)return known
 const port=harbor(id,seed),floor=new Map<number,number|null>(),seen=new Set<number>()
 const at=(k:number)=>({x:(k%wide-half)*step,z:(Math.floor(k/wide)-half)*step})
 const level=(k:number)=>{let y=floor.get(k);if(y===undefined){const p=at(k);y=stillGround(id,seed,p.x,p.z);floor.set(k,y)}return y}
 const first=(Math.round((port.start-5)/step)+half)*wide+Math.round(port.x/step)+half,open=[first]
 for(let n=0;n<open.length;n++){
  const k=open[n]!
  if(seen.has(k))continue
  seen.add(k)
  const p=at(k)
  for(const [i,j] of [[1,0],[-1,0],[0,1],[0,-1]] as const){
   const col=k%wide+i,q=k+i+j*wide
   if(col<0||col>=wide||q<0||q>=wide*wide||seen.has(q)||level(q)===null)continue
   if(stillGround(id,seed,p.x+i,p.z+j)!==null&&stillGround(id,seed,p.x+2*i,p.z+2*j)!==null)open.push(q)
  }
 }
 const all=[...seen].map(at)
 if(walks.size>3)walks.delete(walks.keys().next().value!)
 walks.set(key,all)
 return all
}
function survey(id:IslandId,seed:number){
 const port=harbor(id,seed),unit=spanFor(id),first=settle(id,seed),trees=islandTrees(id,seed)
 const retreat=retreatSites(id,seed),monument=skylineSite(id,seed),forge=forgeSite(id,seed)
 const wild=[...first.wild,...habitat(id,seed)]
 const arch=id==='ice'?iceBridge(seed):undefined
 const inland=id==='sky'||id==='deep'?4.6:7
 function free({x,z}:Point){
  if(Math.abs(x-port.x)<16&&z>port.start-24||Math.hypot(x,z)>122)return false
  if(retreatReserved(retreat,x,z)||forgeReserved(forge,x,z,3)||skylineReserved(monument,x,z,4))return false
  if(trees.some(t=>Math.abs(t.x-x)<4.6&&t.z-z>-4.4&&t.z-z<7)||wild.some(p=>Math.abs(p.x-x)<2.9&&p.z-z>-2.6&&p.z-z<4.6))return false
  if(id==='amazon'&&(Math.abs(z)<6&&Math.abs(x)<32||raftLandings(seed).some(l=>gap(l.goal,{x,z})<13)))return false
  if(id==='moon'&&Math.hypot(x+5.9*unit,z+4*unit)<13||id==='lava'&&Math.hypot(x,z+2*unit)<34||id==='squirrel'&&Math.hypot(x,z+unit)<30)return false
  if(arch&&Math.abs(z-bridgeLine)<8&&x>arch.west-drift-6&&x<arch.east+drift+6)return false
  if(id==='sky'&&peaks.some(([u,v,r,h])=>(u===-1||h>4||u===-8)&&Math.abs(x-u*unit)<r*unit*.155+5&&z>v*unit-3))return false
  for(let k=0;k<12;k++){
   const u=x+inland*Math.cos(k*Math.PI/6),v=z+inland*Math.sin(k*Math.PI/6),y=stillGround(id,seed,u,v)
   if(y===null||id!=='deep'&&id!=='sky'&&y<-.5||depthAt(id,u,v))return false
  }
  return homeFooting(id,seed,x,z)!==null
 }
 const spots=reachable(id,seed).filter(free)
 const heart={x:(retreat.house.x+retreat.arena.x+forge.x)/3,z:(retreat.house.z+retreat.arena.z+forge.z)/3}
 // Each time the free spot furthest from everybody else, a little in from the coast.
 const chosen:Point[]=[]
 for(let i=0;i<4;i++){
  let best:Point|undefined,score=-Infinity
  for(const p of spots){
   const d=Math.min(gap(p,heart),gap(p,monument)*1.6,...chosen.map(q=>gap(p,q)))-.5*Math.max(0,Math.hypot(p.x,p.z)-92)
   if(d>score){score=d;best=p}
  }
  if(!best||chosen.some(q=>gap(q,best!)<14))break
  chosen.push(best)
 }
 return chosen
}
// Everybody keeps to their own side of the island as far as that is possible.
const orders=[0,1,2,3].flatMap(a=>[0,1,2,3].flatMap(b=>[0,1,2,3].flatMap(c=>new Set([a,b,c]).size===3?[[a,b,c,6-a-b-c]]:[])))
const cache=new Map<string,readonly IsleHome[]>()
export function isleHomes(id:IslandId,seed:number):readonly IsleHome[]{
 const key=id+'/'+seed,known=cache.get(key)
 if(known&&!surveying())return known
 const chosen=places(id,seed,'homes',()=>survey(id,seed)),old=settle(id,seed).residents
 let homes:readonly IsleHome[]=old
 if(chosen.length===4){
  const far=(o:number[])=>o.reduce((sum,at,i)=>sum+Math.hypot(chosen[at]!.x-old[i]!.x,chosen[at]!.z-old[i]!.z),0)
  const order=orders.reduce((a,b)=>far(b)<far(a)?b:a)
  homes=old.map((p,i)=>({name:p.name,x:chosen[order[i]!]!.x,z:chosen[order[i]!]!.z+1.45}))
 }
 if(cache.size>15)cache.delete(cache.keys().next().value!)
 cache.set(key,homes)
 return homes
}
/** The first neighbours' front doors as they stand today, on any island. */
export const addresses=(id:Region,seed:number):readonly IsleHome[]=>id==='home'?settle(id,seed).residents:isleHomes(id,seed)
/** Whether somebody coming back can stand there: on land that stays, and in nobody's house. */
export const standsFree=(id:IslandId,seed:number,x:number,z:number)=>stillGround(id,seed,x,z)!==null&&!retreatBlocked(retreatSites(id,seed),x,z)&&
 !isleHomes(id,seed).some(h=>Math.abs(h.x-x)<1.67&&Math.abs(h.z-1.45-z)<1.42)
