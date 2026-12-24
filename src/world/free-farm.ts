import {freeGrid,freeLimit,regionLimit,type FreePlot} from './free-farm-save.js'
import {perform,stage,type Settlement} from './settlement.ts'
import type {Task} from './meadow.ts'
import {freeGround} from './village-decor.ts'
import {ground,rise} from './journey.ts'
import {deck} from './deck.ts'
import {depthAt} from './basins.ts'
import {harbor,onPier} from './harbor.ts'
import {height,type Region} from './terrain.ts'
import {spanFor} from './scale.ts'
import {islandPaths} from './island-paths.ts'
import {islandTrees} from './island-trees.ts'
import {retreatSites,retreatBlocked} from './retreat-sites.ts'
import {forgeSite,forgeBlocked} from './forge-site.ts'
import {skylineSite,skylineBlocked} from './skyline.ts'
import {settle} from './community.ts'
import {trees as homeTrees} from './walk.ts'
import {groves} from './home.ts'
import {forageSites} from './forage.ts'

export type Point={x:number,z:number}
type Blocked=(x:number,z:number)=>boolean
const square=[0,-1.15,1.15] as const
const close=(p:Point,q:Point)=>Math.abs(p.x-q.x)<2.5&&Math.abs(p.z-q.z)<2.5
export const freeSpot=(x:number,z:number):Point=>({x:Math.round(x/freeGrid)*freeGrid,z:Math.round(z/freeGrid)*freeGrid})
export const freeKey=(id:Region,seed:number,p:Point)=>id+'/'+seed+'/'+p.x+'/'+p.z
export const regionPlots=(s:Pick<Settlement,'freePlots'>,id:Region,seed:number)=>s.freePlots?.filter(p=>p.region===id&&p.seed===seed)??[]
export const findFree=(s:Settlement,id:Region,seed:number,p:Point)=>regionPlots(s,id,seed).find(q=>q.x===p.x&&q.z===p.z)
function legal(id:Region,seed:number,p:Point){
 return Number.isInteger(seed)&&seed>=0&&seed<=99&&(id!=='home'||seed===0)&&[p.x,p.z].every(n=>Number.isInteger(n)&&Math.abs(n)<=150&&n%freeGrid===0)
}
// Static checks are cached for the selected cell, not repeated every rendered frame.
// The callback checks current buildings/furniture/occupants independently.
const cache=new Map<string,boolean>()
function soil(id:Region,seed:number,p:Point){
 if(id==='deep')return false // undersea settlements have no exposed soil
 const x=p.x,z=p.z,base=ground(id,seed,x,z)
 if(base===null||(id==='home'?base<0:base<.08))return false
 if(id==='home'){
  if(!freeGround(x,z))return false
  const span=spanFor(id)
  if([...homeTrees,...groves].some(([u,v])=>Math.hypot(x-u*span,z-v*span)<5.1))return false
  if(forageSites().some(q=>Math.hypot(x-q.x,z-q.z)<1.8))return false
 }
 const dock=harbor(id,seed),span=spanFor(id)
 const roads=id==='home'?null:islandPaths(id,seed)
 const trees=id==='home'?[]:islandTrees(id,seed)
 const lots=id==='home'?[]:settle(id,seed).residents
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
export function canTill(s:Settlement,id:Region,seed:number,p:Point,blocked:Blocked=()=>false){
 if(!legal(id,seed,p)||(s.freePlots?.length??0)>=freeLimit)return false
 const plots=regionPlots(s,id,seed)
 if(plots.length>=regionLimit||plots.some(q=>close(p,q)))return false
 const key=freeKey(id,seed,p)
 if(!cache.has(key)){
  if(cache.size>=1024)cache.clear()
  cache.set(key,soil(id,seed,p))
 }
 return !!cache.get(key)&&square.every(dx=>square.every(dz=>!blocked(p.x+dx,p.z+dz)))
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
 if(task==='harvest'&&(stage(existing,now)!==3||!Number.isSafeInteger(s.miles+20)||!Number.isSafeInteger(s.harvested+1)||!Number.isSafeInteger((s.stock[existing.crop]??0)+1)))return false
 // Delegate growth/reward rules to the existing farm state machine in a draft;
 // the four network slots and all legacy private slots remain untouched.
 const draft={...s,stock:[...s.stock],plots:[{crop:existing.crop,watered:existing.watered,dug:true}]}
 if(!perform(draft,{type:task,i:0,crop},now))return false
 if(task==='plant')s.seeds![crop]!--
 s.miles=draft.miles;s.harvested=draft.harvested;s.stock=draft.stock
 Object.assign(existing,draft.plots[0],{dug:true})
 return true
}