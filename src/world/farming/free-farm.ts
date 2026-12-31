import {worldIn} from '../homestead/isle-frame.ts'
import {freeGrid,freeReach,freeStep,type FreePlot} from './free-farm-save.js'
import {bedRoom} from './home-beds.ts'
import {perform,stage,type Settlement} from '../land/settlement.ts'
import type {Task} from './meadow.ts'
import {freeGround,groundLayoutKey} from '../plaza/village-decor.ts'
import {ground,rise} from '../travel/journey.ts'
import {deck} from '../fair/deck.ts'
import {depthAt} from '../land/basins.ts'
import {harbor,onPier} from '../harbor/harbor.ts'
import {height,type Region} from '../land/terrain.ts'
import {spanFor} from '../land/scale.ts'
import {islandPaths} from '../land/island-paths.ts'
import {islandTrees} from '../land/island-trees.ts'
import {retreatSites,retreatBlocked} from '../travel/retreat-sites.ts'
import {forgeSite,forgeBlocked} from '../forge/forge-site.ts'
import {skylineSite,skylineBlocked} from '../sky/skyline.ts'
import {isleHomes} from '../residents/roster/isle-homes.ts'
import {trees as homeTrees} from '../land/walk.ts'
import {groves} from '../homes/home.ts'
import {forageSites} from '../nature/forage.ts'

export type Point={x:number,z:number}
type Blocked=(x:number,z:number)=>boolean
const square=[0,-1.15,1.15] as const,fine=[0,-1.15,1.15,-.575,.575] as const // close enough to feel a fence
export const close=(p:Point,q:Point)=>Math.abs(p.x-q.x)<2.5&&Math.abs(p.z-q.z)<2.5
export const freeSpot=(x:number,z:number):Point=>({x:Math.round(x/freeGrid)*freeGrid,z:Math.round(z/freeGrid)*freeGrid})
export const freeKey=(id:Region,seed:number,p:Point)=>id+'/'+seed+'/'+p.x+'/'+p.z
export const regionPlots=(s:Pick<Settlement,'freePlots'>,id:Region,seed:number)=>s.freePlots?.filter(p=>p.region===id&&p.seed===seed)??[]
export const findFree=(s:Settlement,id:Region,seed:number,p:Point)=>regionPlots(s,id,seed).find(q=>q.x===p.x&&q.z===p.z)
function legal(id:Region,seed:number,p:Point){
 return Number.isInteger(seed)&&seed>=0&&seed<=99&&(id!=='home'||seed===0)&&[p.x,p.z].every(n=>Number.isInteger(n)&&Math.abs(n)<=freeReach&&n%freeStep===0)
}
// Static checks are cached for the selected cell. The callback checks current
// buildings/furniture/occupants in world metres; beds keep their saved frame.
const cache=new Map<string,boolean>()
function soil(id:Region,seed:number,p:Point){
 if(id==='deep')return false // undersea settlements have no exposed soil
 const {x,z}=worldIn(id,p),base=ground(id,seed,x,z)
 if(base===null||(id==='home'?base<0:base<.08))return false
 if(id==='home'){
  const span=spanFor(id)
  if(!freeGround(x,z))return false
  if([...homeTrees,...groves].some(([u,v])=>Math.hypot(x-u*span,z-v*span)<5.1))return false
  if(forageSites().some(q=>Math.hypot(x-q.x,z-q.z)<1.8))return false
 }
 const dock=harbor(id,seed),span=spanFor(id)
 const roads=id==='home'?null:islandPaths(id,seed)
 const trees=id==='home'?[]:islandTrees(id,seed)
 const lots=id==='home'?[]:isleHomes(id,seed)
 const retreat=id==='home'?null:retreatSites(id,seed)
 const forge=id==='home'?null:forgeSite(id,seed)
 const landmark=id==='home'?null:skylineSite(id,seed)
 return square.every(dx=>square.every(dz=>{
  const u=x+dx,v=z+dz,y=ground(id,seed,u,v)
  if(y===null||Math.abs(base-y)>.16||depthAt(id,u,v)||deck(id,seed,u,v)!==null||onPier(dock,u,v))return false
  if(id==='home'){
   if(height(id,u/span,v/span,seed)*rise<-.03)return false
   if(v>3.7&&Math.abs(u-.55*span*Math.sin(v/span/1.5))<2.3)return false
   return true // freeGround checked center plus reserved footprint above
  }
  if(height(id,u/span,v/span,seed)*rise<.08)return false
  if(roads?.near(u,v,2.15)||roads?.stops.some(({goal,key})=>Math.hypot(u-goal.x,v-goal.z)<(key==='landmark'?4.1:3.1)))return false
  return !trees.some(q=>Math.hypot(u-q.x,v-q.z)<1.35)&&
   !lots.some(q=>Math.abs(u-q.x)<2.15&&Math.abs(v-q.z+1.45)<1.9)&&
   !(retreat&&retreatBlocked(retreat,u,v))&&!(forge&&forgeBlocked(forge,u,v))&&!(landmark&&skylineBlocked(landmark,u,v))
 }))
}
/** Earth a bed can lie on, whoever's it is. */
export function openSoil(id:Region,seed:number,p:Point,blocked:Blocked=()=>false){
 const at=worldIn(id,p)
 return legal(id,seed,p)&&cachedSoil(id,seed,p)&&fine.every(dx=>fine.every(dz=>!blocked(at.x+dx,at.z+dz)))
}
export const canTill=(s:Settlement,id:Region,seed:number,p:Point,blocked?:Blocked)=>
 !regionPlots(s,id,seed).some(q=>close(p,q))&&bedRoom(s.freePlots,id,seed,p).free>0&&openSoil(id,seed,p,blocked)
function cachedSoil(id:Region,seed:number,p:Point){
 const key=(id==='home'?groundLayoutKey()+'/':'')+freeKey(id,seed,p)
 if(!cache.has(key)){if(cache.size>=4096)cache.clear();cache.set(key,soil(id,seed,p))}
 return !!cache.get(key)
}
// A joined bed is more than two legal centres: verify the intervening earth,
// including terrain grade and each obstacle footprint, before drawing/building
// a continuous strip between them. The previous individual-plot save is unchanged.
export const fieldDirections={
 north:{x:0,z:-1,label:'북쪽'},
 east:{x:1,z:0,label:'동쪽'},
 south:{x:0,z:1,label:'남쪽'},
 west:{x:-1,z:0,label:'서쪽'}
} as const
export type FieldDirection=keyof typeof fieldDirections
export const fieldExpansionCost=15
export const fieldAdjacent=(p:Point,q:Point)=>Math.abs(p.x-q.x)+Math.abs(p.z-q.z)===freeGrid
export function freeJoin(id:Region,seed:number,p:Point,q:Point,blocked:Blocked=()=>false){
 if(!legal(id,seed,p)||!legal(id,seed,q)||!fieldAdjacent(p,q))return false
 const from=worldIn(id,p),to=worldIn(id,q),a=ground(id,seed,from.x,from.z),b=ground(id,seed,to.x,to.z)
 if(a===null||b===null||Math.abs(a-b)>.16)return false
 for(const i of [1,2]){
  const dx=(q.x-p.x)/freeGrid,dz=(q.z-p.z)/freeGrid,x=p.x+dx*i,z=p.z+dz*i
  if(!cachedSoil(id,seed,{x,z})||square.some(d=>blocked(from.x+dx*i-dz*d,from.z+dz*i+dx*d)))return false
 }
 return true
}
export function connectedField(s:Settlement,id:Region,seed:number,anchor:Point){
 const plots=regionPlots(s,id,seed),start=plots.find(p=>p.x===anchor.x&&p.z===anchor.z)
 if(!start)return []
 const seen=new Set<FreePlot>([start]),queue=[start]
 for(let i=0;i<queue.length;i++)for(const p of plots){
  if(!seen.has(p)&&freeJoin(id,seed,queue[i]!,p)){seen.add(p);queue.push(p)}
 }
 return queue
}
export function freeExpansionPlan(s:Settlement,id:Region,seed:number,anchor:Point,dir:FieldDirection,blocked:Blocked=()=>false){
 if(!Object.hasOwn(fieldDirections,dir)||!legal(id,seed,anchor))return
 const d=fieldDirections[dir]
 const field=connectedField(s,id,seed,anchor)
 if(!field.length)return
 const axis=(p:Point)=>p.x*d.x+p.z*d.z,edge=Math.max(...field.map(axis))
 const side=field.filter(p=>axis(p)===edge).sort((a,b)=>a.x-b.x||a.z-b.z)
 const cells=side.map(p=>({x:p.x+d.x*freeGrid,z:p.z+d.z*freeGrid}))
 const cost=cells.length*fieldExpansionCost
 if(!Number.isSafeInteger(s.miles)||s.miles<cost||bedRoom(s.freePlots,id,seed,cells[0]!).free<cells.length)return
 // Validate every candidate and the continuity between the old and new plots.
 // Never debit or mutate the original before the whole strip has passed.
 const draft={...s,freePlots:[...s.freePlots??[]]}
 for(const [i,p] of cells.entries()){
  if(!canTill(draft,id,seed,p,blocked)||!freeJoin(id,seed,side[i]!,p,blocked))return
  draft.freePlots.push({region:id,seed,...p,crop:-1,watered:-1,dug:true})
 }
 // Where the old edge was connected, the new edge must also join cleanly.
 if(cells.some((p,i)=>cells.slice(i+1).some(q=>fieldAdjacent(p,q)&&!freeJoin(id,seed,p,q,blocked))))return
 return {cells,cost}
}
export function expandFree(s:Settlement,id:Region,seed:number,anchor:Point,dir:FieldDirection,blocked?:Blocked,expected?:{cells:Point[],cost:number}){
 const plan=freeExpansionPlan(s,id,seed,anchor,dir,blocked)
 if(!plan||expected&&(expected.cost!==plan.cost||expected.cells.length!==plan.cells.length||expected.cells.some((p,i)=>p.x!==plan.cells[i]!.x||p.z!==plan.cells[i]!.z)))return false
 const next=plan.cells.map(p=>({region:id,seed,...p,crop:-1,watered:-1,dug:true as const}))
 ;(s.freePlots??=[]).push(...next);s.miles-=plan.cost
 return true
}
export function tendFree(s:Settlement,id:Region,seed:number,p:Point,task:Task,crop:number,now:number,blocked?:Blocked){
 if(!legal(id,seed,p)||!Number.isSafeInteger(now)||now<0)return false
 const existing=findFree(s,id,seed,p)
 if(task==='dig'){
  if(existing||!canTill(s,id,seed,p,blocked))return false
  const next:FreePlot={region:id,seed,x:p.x,z:p.z,crop:-1,watered:-1,dug:true}
  ;(s.freePlots??=[]).push(next)
  return true
 }
 if(!existing)return false
 if(task==='restore'){
  if(existing.crop!==-1)return false // never bulldoze a living crop
  s.freePlots!.splice(s.freePlots!.indexOf(existing),1)
  return true
 }
 if(task==='plant'&&(!Number.isInteger(crop)||!s.seeds?.[crop]))return false
 if(task==='harvest'&&(stage(existing,now)!==3||!Number.isSafeInteger(s.harvested+1)||!Number.isSafeInteger((s.stock[existing.crop]??0)+1)))return false
 // Delegate growth/reward rules to the existing farm state machine in a draft;
 // the four network slots and all legacy private slots remain untouched.
 const draft={...s,stock:[...s.stock],plots:[{crop:existing.crop,watered:existing.watered,dug:true}]}
 if(!perform(draft,{type:task,i:0,crop},now))return false
 if(task==='plant')s.seeds![crop]!--
 s.miles=draft.miles;s.harvested=draft.harvested;s.stock=draft.stock
 Object.assign(existing,draft.plots[0],{dug:true})
 return true
}
