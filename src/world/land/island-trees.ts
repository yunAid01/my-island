import {treeRadius} from './tree-footprint.ts'
import {spanFor,expeditionScale} from './scale.ts'
import {depthAt} from './basins.ts'
import {takeLog} from '../nature/forage.ts'
import {settle} from '../talk/community.ts'
import {harbor} from '../harbor/harbor.ts'
import type {IslandId} from './islands.ts'
import {ground} from '../travel/journey.ts'
import {treeHour} from '../farming/orchard.ts'
import {retreatReserved,retreatSites} from '../travel/retreat-sites.ts'
import {peaks} from '../sky/sky.ts'
import {skylineReserved,skylineSite} from '../sky/skyline.ts'
import {height} from './terrain.ts'
import {expeditionHeight} from '../travel/expedition-expansion.ts'
import {outerGrove} from '../expedition/planting.ts'
import type {Settlement} from './settlement.ts'

export const woodKinds={
 lava:['maple','pine','birch'],sky:['maple','willow','palm'],ice:['pine','birch','willow'],
 amazon:['palm','willow','maple','birch'],deep:['willow','maple','pine'],desert:['palm','birch','willow'],
 squirrel:['maple','birch','pine','willow'],moon:['birch','willow','pine']
} as const
export type WoodKind=typeof woodKinds[IslandId][number]
export type IslandTree={x:number,y:number,z:number,kind:WoodKind,angle:number,width:number,height:number}
export const axeReach=2.04
export function treeBlocked(trees:readonly IslandTree[],x:number,z:number,radii?:readonly number[]){
 return trees.some((p,i)=>(x-p.x)**2+(z-p.z)**2<(radii?.[i]??treeRadius(p.kind,p.width))**2)
}
// Metres to the nearest open water, up to a little beyond the salt margin.
const saltMargin=5.5
export function seaGap(id:IslandId,seed:number,x:number,z:number,bed=expeditionHeight){
 const unit=spanFor(id)
 for(let r=.5;r<=saltMargin;r+=.5)for(let k=0;k<16;k++){
  const a=k*Math.PI/8
  if(bed(id,(x+r*Math.cos(a))/unit,(z+r*Math.sin(a))/unit,seed)<-.53)return r
 }
 return Infinity
}
// Woodland trees do not root beside the surf; palms and willows may. Each tree
// keeps its number, species and size, so saved stumps still match. The first
// woods were laid out against the first shore and keep to it.
function stepInland(id:IslandId,seed:number,grove:IslandTree[],fits:(x:number,z:number,self:IslandTree)=>number|null){
 for(const tree of grove){
  if(tree.kind==='palm'||tree.kind==='willow'||seaGap(id,seed,tree.x,tree.z,height)===Infinity)continue
  search:for(let r=1;r<=12;r++)for(let k=0;k<16;k++){
   const a=k*Math.PI/8,x=tree.x+r*Math.cos(a),z=tree.z+r*Math.sin(a)
   if(seaGap(id,seed,x,z,height)<Infinity)continue
   const y=fits(x,z,tree)
   if(y===null)continue
   Object.assign(tree,{x,y,z})
   break search
  }
 }
}
const cache=new Map<string,IslandTree[]>()
export function islandTrees(id:IslandId,seed:number):readonly IslandTree[]{
 const span=spanFor(id)
 const key=id+'/'+seed
 const known=cache.get(key)
 if(known)return known
 const {residents,wild}=settle(id,seed),port=harbor(id,seed)
 const retreat=retreatSites(id,seed),monument=skylineSite(id,seed)
 let n=seed+8191
 const rnd=()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296)
 const grove:IslandTree[]=[],kinds=woodKinds[id]
 const count={lava:21,sky:29,ice:27,amazon:55,deep:25,desert:20,squirrel:45,moon:19}[id]
 function dry(x:number,z:number){
  if(depthAt(id,x,z))return null
  const h=ground(id,seed,x,z)
  return h===null||h<(id==='deep'?-2.2:-.45)?null:h
 }
 // Terrain height under a tree here, or null when the spot is taken or unsafe.
 function fits(x:number,z:number,self?:IslandTree){
  if(Math.abs(x-port.x)<5&&z>port.start-13)return null
  if(retreatReserved(retreat,x,z)||skylineReserved(monument,x,z,2))return null
  if(residents.some(p=>Math.hypot(x-p.x,z-p.z)<7)||wild.some(p=>Math.hypot(x-p.x,z-p.z)<3.4))return null
  if(grove.some(p=>p!==self&&(x-p.x)**2+(z-p.z)**2<7.4**2))return null
  if(id==='sky'){
   if(!peaks.some(([u,v,r,h])=>{
    const d=Math.hypot(x-u*span,z-v*span)
    if((u===-1||h>4||u===-8)&&Math.abs(x-u*span)<r*span*.155+1.7&&z>v*span)return false
    return d<r*span-3.6&&d>(u===-1||h>4?12:u===7?5:r*span*.56)
   }))return null
   // Keep all four narrow suspension bridges and shore approaches clear.
   if(peaks.some(([u,v])=>u!==-1&&Math.abs((x+span)*(v+1)-(z+span)*(u+1))<4*Math.hypot(u+1,v+1)))return null
  }
  if(id==='squirrel'&&Math.hypot(x,z+span)<24||id==='lava'&&Math.hypot(x,z+2*span)<27||
   id==='moon'&&Math.hypot(x+5.9*span,z+4*span)<11||id==='amazon'&&Math.abs(z)<5&&Math.abs(x)<22)return null
  const y=dry(x,z)
  if(y===null)return null
  // Both the roots and the entire walk up to the chopping stance need dry, level ground.
  if([[-1,0],[1,0],[0,-1],[0,1],[-1,axeReach],[1,axeReach],[0,axeReach]].some(([dx,dz])=>{
   const h=dry(x+dx!,z+dz!)
   return h===null||Math.abs(h-y)>(dz===axeReach?.39:.31)
  }))return null
  return y
 }
 // Start near the landing so there is a wood source on the village side of a river.
 for(let i=0;i<2100&&grove.length<count;i++){
  const near=i<160&&grove.length<3
  const x=near?port.x+36*(rnd()-.5):132*expeditionScale*(rnd()-.5)
  const z=near?port.start-4-rnd()*20:132*expeditionScale*(rnd()-.5)
  const y=fits(x,z)
  if(y===null)continue
  const kind=kinds[grove.length%kinds.length]!,width=.76+.19*rnd()
  grove.push({x,y,z,kind,angle:rnd()*Math.PI*2,width,height:width*(.93+.14*rnd())})
 }
 if(id!=='sky'&&id!=='deep')stepInland(id,seed,grove,fits)
 // The wider land gets its own woods, numbered after every first tree.
 grove.push(...outerGrove(id,seed,grove,kinds))
 cache.set(key,grove)
 return grove
}
export function restoreCuts(raw:string|null,count:number,now:number){
 let values:unknown
 try{values=raw&&JSON.parse(raw)}catch{}
 return Array.from({length:count},(_,i)=>{
  const t=Array.isArray(values)?values[i]:0
  return Number.isSafeInteger(t)&&t>now&&t<=now+treeHour?t:0
 })
}
export function chopTree(home:Pick<Settlement,'axe'|'wood'|'miles'|'forage'>,cuts:number[],index:number,now:number,island?:IslandId){
 if(!home.axe||!Number.isInteger(index)||index<0||index>=cuts.length||cuts[index]!>now)return false
 if(!Number.isSafeInteger(home.wood+3)||!Number.isSafeInteger(home.miles+30)||!Number.isSafeInteger(now+treeHour)||now<0)return false
 if(island&&!takeLog(home,island))return false
 cuts[index]=now+treeHour
 home.wood+=3
 home.miles+=30
 return true
}
