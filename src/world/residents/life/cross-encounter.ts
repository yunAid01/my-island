import {isResident,initiallyKnown,residentIds,type ResidentId} from '../dialogue/living-cast.ts'
import {livingHash,type Context} from '../dialogue/context-talk.ts'
export type MeetingSample={id:ResidentId,x:number,y:number,z:number,stationary:boolean}
const group=(id:ResidentId)=>['chicken','toast','spoon','peace'].includes(id)?'botta':['beomjin','taeyoung','seoyeon','jiwon','yejin','jinju'].includes(id)?'club':'neighbors'
const pair=(a:ResidentId,b:ResidentId)=>[a,b].sort().join('/')
export function crossEncounter(samples:readonly MeetingSample[],world:string,context:Context){
 const members=residentIds.flatMap(id=>samples.find(p=>p.id===id&&p.stationary&&[p.x,p.y,p.z].every(Number.isFinite))??[])
 const options=members.flatMap((a,i)=>members.slice(i+1).filter(b=>group(a.id)!==group(b.id)&&Math.hypot(a.x-b.x,a.z-b.z)>=1.5&&Math.hypot(a.x-b.x,a.z-b.z)<=5.25&&Math.abs(a.y-b.y)<.8).map(b=>({members:[a,b] as const,x:(a.x+b.x)/2,y:(a.y+b.y)/2,z:(a.z+b.z)/2})))
 const slot=Math.floor(context.hour*12),seed=world+'/'+context.day+'/'+slot
 if(!options.length)return
 return options.sort((a,b)=>livingHash(seed+'/'+a.members.map(m=>m.id).join('/'))-livingHash(seed+'/'+b.members.map(m=>m.id).join('/')))[0]
}
type Entry={count:number,day:number}
type Save={world:string,pairs:Record<string,Entry>}
export function crossRelationships(world:string,raw:unknown={}){
 const pairs:Record<string,Entry>={},value=raw as Partial<Save>
 if(value?.world===world&&value.pairs&&typeof value.pairs==='object')for(const [key,v] of Object.entries(value.pairs)){
  const [a,b,...rest]=key.split('/')
  if(!rest.length&&isResident(a)&&isResident(b)&&a!==b&&key===pair(a,b)&&v&&Number.isInteger(v.count)&&v.count>=0&&v.count<=4&&Number.isSafeInteger(v.day)&&v.day>=0)pairs[key]={count:v.count,day:v.day}
 }
 const stage=(a:ResidentId,b:ResidentId)=>Math.min(4,(initiallyKnown(a,b)?3:0)+(pairs[pair(a,b)]?.count??0))
 return {stage,observe(a:ResidentId,b:ResidentId,day:number){const key=pair(a,b),old=pairs[key]
  if(!isResident(a)||!isResident(b)||a===b||!Number.isSafeInteger(day)||day<0||old&&old.day>=day||stage(a,b)>=4)return false
  pairs[key]={count:(old?.count??0)+1,day};return true
 },snapshot:():Save=>({world,pairs:Object.fromEntries(Object.entries(pairs).map(([key,v])=>[key,{...v}]))})}
}
