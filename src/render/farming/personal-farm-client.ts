import {validPersonalFields,visiblePersonalPlots,type PersonalField} from '../../world/farming/personal-farm-view.ts'
import type {FreePlot} from '../../world/farming/free-farm-save.js'
import type {Region} from '../../world/terrain.ts'
export function personalFarmClient(token:string,world:string){
 let fields:PersonalField[]=[],pending=false,next=0,lastHint=0
 async function refresh(){
  if(pending)return
  pending=true
  try{
   const res=await fetch('/api/common-farm',{method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},
    cache:'no-store',body:JSON.stringify({op:'personal'}),signal:AbortSignal.timeout(8500)})
   if(!res.ok)throw Error('personal farm unavailable')
   const data=await res.json()
   if(data.world!==world||!validPersonalFields(data.fields,world==='hyoseon-hyerin'?3:4))throw Error('invalid personal crops')
   fields=data.fields;next=Date.now()+20000
  }catch{fields=[];next=Date.now()+20000}
  finally{pending=false}
 }
 function tick(hint:boolean){
  if(document.hidden||pending)return
  const now=Date.now()
  if(now>=next||hint&&now-lastHint>1800){lastHint=now;void refresh()}
 }
 function occupied(seat:number,region:Region,seed:number,x:number,z:number){
  return fields.some(f=>f.seat!==seat&&f.plots.some(p=>p.region===region&&p.seed===seed&&Math.abs(p.x-x)<1.2&&Math.abs(p.z-z)<1.2))
 }
 let cached:FreePlot[]=[],lastOwn:readonly FreePlot[]|undefined,lastFields:PersonalField[]|undefined,lastStamp='',lastSeat=-1
 function plots(own:readonly FreePlot[],seat:number){
  const stamp=own.map(p=>p.region+'/'+p.seed+'/'+p.x+'/'+p.z).join(';')
  if(lastOwn!==own||lastFields!==fields||lastStamp!==stamp||lastSeat!==seat){
   lastOwn=own;lastFields=fields;lastStamp=stamp;lastSeat=seat;cached=[...visiblePersonalPlots(own,fields,seat)]
  }
  return cached
 }
 return {tick,refresh,fields:()=>fields,occupied,plots}
}
