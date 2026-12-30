import {islandNow} from '../../island-time.ts'
import type {Profile} from './profile.ts'
import type {Settlement} from '../../world/land/settlement.ts'
import type {Region} from '../../world/land/terrain.ts'
import type {Forage} from '../../world/nature/forage-save.js'
import {readSpot,routeVersion} from '../../world/talk/resume.ts'
type Kind='tree'|'flower'|'mushroom'
type Resource={generation:number,until:number}
type Reply={now:number,availableAt:number,revision:number,resources:Record<string,Resource>,profileRevision:number,home:Settlement|null,changed:boolean}
type Command={op:'read'}|{op:'take',id:string,generation:number}
type Send=(command:Command)=>Promise<Reply|undefined>
const safe=(n:unknown):n is number=>typeof n==='number'&&Number.isSafeInteger(n)&&n>=0
const key=(region:Region,seed:number,kind:Kind,slot:number)=>region+':'+seed+':'+kind+':'+slot

// Preview admission, not a local fallback or a local inventory ledger.
export function resourceSync(profile:Profile|null,send:Send,clock=islandNow){
 let row:Reply|undefined,offset=0,last=0,busy=false
 const cutCache=new Map<string,number[]>();let picked:Record<number,number>={}
 const time=()=>clock()+offset
 function update(next:Reply){
  if(!safe(next.now)||!safe(next.availableAt)||!safe(next.revision)||!safe(next.profileRevision)||!next.resources||typeof next.changed!=='boolean'||
   Object.keys(next.resources).length>1024||Object.entries(next.resources).some(([k,v])=>!/^[-a-z]+:\d+:(tree|flower|mushroom):\d+$/.test(k)||!safe(v?.generation)||!safe(v?.until)))throw Error('Invalid resource state')
  if(row&&next.revision<row.revision)return
  row=next;offset=next.now-clock();last=clock();cutCache.clear();picked={}
  for(const [id,value] of Object.entries(next.resources)){const match=/^home:0:(flower|mushroom):(\d+)$/.exec(id);if(match&&value.until>time())picked[Number(match[2])]=value.until-offset}
 }
 function can(region:Region,seed:number,kind:Kind,slot:number){
  const entry=row?.resources[key(region,seed,kind,slot)]
  return !!profile&&!profile.locked()&&!busy&&!!row&&!!entry&&last+45000>=clock()&&time()>=row.availableAt&&entry.until<=time()
 }
 // Convert DB epoch cooldowns to the render's local clock. Keep personal
 // save fields unchanged, even if a client joins while a tree is down.
 function until(region:Region,seed:number,kind:Kind,slot:number){
  const entry=row?.resources[key(region,seed,kind,slot)]
  return entry&&entry.until>time()?entry.until-offset:0
 }
 function cuts(region:Region,seed:number,count:number){
  const id=region+':'+seed+':'+count
  if(!cutCache.has(id))cutCache.set(id,Array.from({length:count},(_,i)=>until(region,seed,'tree',i)))
  return cutCache.get(id)!
 }
 function forage(home:Forage|undefined):Forage{
  return {...(home??{flower:0,mushroom:0,timber:Array(8).fill(0)}),picked}
 }
 async function refresh(){
  if(busy)return
  busy=true
  try{const next=await send({op:'read'});if(next)update(next)}
  catch{/* stale snapshot disables new claims after 45 seconds */}
  finally{busy=false}
 }
 async function claim(region:Region,seed:number,kind:Kind,slot:number,position:{x:number,z:number,yaw:number}){
  if(!profile||!can(region,seed,kind,slot))return false
  const id=key(region,seed,kind,slot),generation=row!.resources[id]!.generation
  const spot=readSpot({zone:region,seed,x:position.x,z:position.z,yaw:position.yaw,route:routeVersion})
  if(!spot)return false
  busy=true
  let awarded=false
  try{return awarded=await profile.transactHome(spot,async()=>{
   const next=await send({op:'take',id,generation})
   if(!next)return undefined
   update(next)
   return next.changed&&next.home?{profileRevision:next.profileRevision,home:next.home}:undefined
  })}
  finally{busy=false;if(!awarded)await refresh()}
 }
 let due=0
 function tick(){
  if(clock()<due||busy)return
  due=clock()+10000;void refresh()
 }
 return {can,until,cuts,forage,claim,refresh,tick,revision:()=>row?.revision??-1}
}
export function resourceSender(token:string,request=fetch):Send{
 return async command=>{
  if(!token)throw Error('Missing preview resource token')
  const r=await request('/api/resources',{method:'POST',cache:'no-store',signal:AbortSignal.timeout(8500),
   headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify(command)})
  if(r.status===409||r.status===423)return undefined
  if(!r.ok)throw Error('Resources unavailable')
  return r.json()
 }
}
export function sharedResources(profile:Profile|null,token:string){
 const sync=resourceSync(profile,resourceSender(token))
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)void sync.refresh()})
 addEventListener('online',()=>void sync.refresh())
 return sync
}
export type SharedResources=ReturnType<typeof sharedResources>
