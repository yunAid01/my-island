import {validPersonalFields,visiblePersonalPlots,type PersonalField} from '../../world/farming/personal-farm-view.ts'
import {seatsOf} from '../../world/accounts/four-worlds.js'
import {memberFetch} from '../hud/session-over.ts'
import type {FreePlot} from '../../world/farming/free-farm-save.js'
import {coversBed} from '../../world/farming/common-farm-obstacle.ts'
import type {Region} from '../../world/land/terrain.ts'
export function personalFarmClient(token:string,world:string,clock=Date.now,endpoint:'/api/common-farm'|'/api/personal-farm'='/api/common-farm'){
 let fields:PersonalField[]=[],pending:Promise<boolean>|undefined,next=0,lastRead=-Infinity,confirmed=-Infinity,failed=true,wasHint=false,pendingHint=false
 const ready=()=>!failed&&clock()-confirmed<=45000
 async function load(){
  try{
   const res=await memberFetch(token,endpoint,{method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},
    cache:'no-store',body:JSON.stringify({op:'personal'}),signal:AbortSignal.timeout(8500)})
   if(!res.ok)throw Error('personal farm unavailable')
   const data=await res.json()
   if(Object.keys(data).sort().join(',')!=='fields,world'||data.world!==world||!validPersonalFields(data.fields,seatsOf(world)||(world==='hyoseon-hyerin'?3:4)))throw Error('invalid personal crops')
   fields=data.fields;confirmed=clock();failed=false
   return true
  }catch{failed=true;return false}
  finally{lastRead=clock();next=lastRead+20000}
 }
 function refresh(){
  if(pending)return pending
  const job=load();pending=job;void job.then(()=>{if(pending===job)pending=undefined});return job
 }
 function tick(hint:boolean){
  if(typeof document!=='undefined'&&document.hidden)return
  if(hint&&!wasHint)pendingHint=true
  wasHint=hint
  if(pending)return
  const now=clock()
  if(now>=next||pendingHint&&now-lastRead>=1800){pendingHint=false;void refresh()}
 }
 function occupied(seat:number,region:Region,seed:number,x:number,z:number){
  // Only new land placement calls this. On failed/stale data keep the last
  // visible crops, but do not create a conflicting new plot.
  return !ready()||fields.some(f=>f.seat!==seat&&coversBed(f.plots,region,seed,x,z))
 }
 let cached:FreePlot[]=[],lastOwn:readonly FreePlot[]|undefined,lastFields:PersonalField[]|undefined,lastStamp='',lastSeat=-1
 function plots(own:readonly FreePlot[],seat:number){
  const stamp=own.map(p=>p.region+'/'+p.seed+'/'+p.x+'/'+p.z).join(';')
  if(lastOwn!==own||lastFields!==fields||lastStamp!==stamp||lastSeat!==seat){
   lastOwn=own;lastFields=fields;lastStamp=stamp;lastSeat=seat;cached=[...visiblePersonalPlots(own,fields,seat)]
  }
  return cached
 }
 return {tick,refresh,invalidate:()=>{pendingHint=true},ready,fields:()=>fields,occupied,plots}
}
export type PersonalClient=ReturnType<typeof personalFarmClient>
