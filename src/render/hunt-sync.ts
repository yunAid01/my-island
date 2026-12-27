import type {Profile} from './profile.ts'
import type {Settlement} from '../world/settlement.ts'
import {ids,type Region} from '../world/terrain.ts'
import {readSpot,routeVersion} from '../world/resume.ts'
export type FieldHP={region:Region,slot:number,maxHp:number,hp:number,generation:number,deadUntil:number}
type Reply={now:number,availableAt:number,revision:number,sequence:number,monsters:FieldHP[],pending:number[],profileRevision:number,home?:Settlement,changed?:boolean,replayed?:boolean}
type Command={op:'read'|'redeem'}|{op:'attack',region:Region,slot:number,generation:number,sequence:number}
type Send=(cmd:Command)=>Promise<Reply|undefined>
type Account=Pick<Profile,'locked'|'ready'|'transactHome'|'externalFarm'>
const safe=(n:unknown):n is number=>typeof n==='number'&&Number.isSafeInteger(n)&&n>=0
const key=(region:Region,slot:number)=>region+'/'+slot
const freshFor=12000
export function huntSync(profile:Account|null,send:Send,notify:(message:string)=>void,clock=Date.now){
 let row:Reply|undefined,last=0,offset=0,busy=false,uncertain=false,due=0,wasNear=false,wasCombat=false,lastPoll=-Infinity,lastRegion:Region|undefined
 let roster=new Map<string,FieldHP>()
 const fresh=()=>!!row&&last+freshFor>=clock()
 function update(next:Reply){
  if(!safe(next.now)||!safe(next.availableAt)||!safe(next.revision)||!safe(next.sequence)||!safe(next.profileRevision)||
    !Array.isArray(next.monsters)||!next.monsters.length||next.monsters.length>112||!Array.isArray(next.pending)||next.pending.length!==4||!next.pending.every(safe))throw Error('Invalid hunt snapshot')
  const incoming=new Map<string,FieldHP>()
  for(const m of next.monsters){
   const id=key(m.region,m.slot)
   if(m.region==='home'||!ids.includes(m.region)||!safe(m.slot)||m.slot>=14||!safe(m.maxHp)||m.maxHp<3||m.maxHp>12||
     !safe(m.hp)||m.hp>m.maxHp||!safe(m.generation)||!safe(m.deadUntil)||(m.hp===0)!==(m.deadUntil>0)||incoming.has(id))throw Error('Invalid field monster')
   incoming.set(id,m)
  }
  if(row&&(next.revision<row.revision||next.now<row.now||next.sequence<row.sequence))return false
  // A spawn generation may advance on server read without a write revision.
  for(const [id,m] of incoming){const prior=roster.get(id);if(prior&&m.generation<prior.generation)return false}
  row=next;roster=incoming;last=clock();offset=next.now-last;uncertain=false
  return true
 }
 function can(region:Region,seed:number,slot:number,maxHp:number){
  const m=roster.get(key(region,slot))
  return !!profile&&profile.ready()&&!profile.locked()&&!busy&&!uncertain&&fresh()&&seed===0&&!!m&&m.maxHp===maxHp&&m.hp>0&&clock()+offset>=row!.availableAt
 }
 function entry(region:Region,seed:number,slot:number,maxHp:number){
  const m=roster.get(key(region,slot))
  return seed===0&&m?.maxHp===maxHp?m:undefined
 }
 async function credit(){
  if(!profile||!profile.ready()||profile.locked()||!row?.pending.some(Boolean))return
  try{
   const received=await profile.externalFarm(async()=>{
    const next=await send({op:'redeem'})
    if(!next||typeof next.changed!=='boolean'||!update(next))throw Error('Unconfirmed hunt credit')
    return {...next,changed:next.changed}
   })
   if(received.changed)notify('공동 사냥 보상이 가방에 들어왔어요.')
  }catch{notify('공동 사냥 보상 저장을 확인해 주세요.')}
 }
 async function refresh(){
  if(busy)return
  busy=true
  try{const next=await send({op:'read'});if(next&&update(next))await credit()}
  catch{/* stale state disables strikes; never credit locally */}
  finally{busy=false}
 }
 async function attack(region:Region,seed:number,slot:number,maxHp:number,position:{x:number,z:number,yaw:number},onDefeat?:()=>void){
  if(!profile||!can(region,seed,slot,maxHp))return false
  const m=entry(region,seed,slot,maxHp)!,sequence=row!.sequence+1
  const spot=readSpot({zone:region,seed,route:routeVersion,...position});if(!spot)return false
  busy=true
  let accepted=false,killed=false
  try{
   // Shared profile lock flushes the saved spot, tool and pending inventory first.
   // An attack itself never mutates profile money; lost hit replies are reconciled
   // by read, not blindly submitted again. Redemption uses separate common CAS.
   await profile.transactHome(spot,async()=>{
    uncertain=true
    try{
     const next=await send({op:'attack',region,slot,generation:m.generation,sequence})
     if(next&&update(next)&&next.sequence>=sequence){
      accepted=true
      const target=entry(region,seed,slot,maxHp)
      killed=next.sequence===sequence&&!next.replayed&&target?.generation===m.generation&&target.hp===0
     }
    }catch{/* acceptance unknown, refresh before another attack */}
    return undefined
   })
   if(accepted){await credit();if(killed)onDefeat?.();return true}
   due=0
   notify('공동 사냥 상태를 다시 확인하고 있어요.')
   return false
  }finally{busy=false}
 }
 function tick(region:Region,visible=true,near=false,combatHint=false){
  const time=clock(),combat=region!=='home'&&combatHint
  // A home poll may be scheduled 30 seconds away. Do not carry that delay
  // into a newly entered field; reset the hint edges for its first read.
  if(region!==lastRegion){lastRegion=region;due=0;wasNear=false;wasCombat=false}
  if(near&&!wasNear)due=0;wasNear=near
  // Peer swings are read hints only, never authoritative damage or loot.
  if(combat&&!wasCombat)due=Math.min(due,Math.max(time+800,lastPoll+3000))
  wasCombat=combat
  if(!visible||busy||time<due)return
  lastPoll=time;due=time+(region==='home'?30000:near||combat?3000:10000);void refresh()
 }
 return {entry,can,attack,refresh,tick,fresh,revision:()=>row?.revision??-1}
}
export function sharedHunt(profile:Profile|null,token:string,notify:(message:string)=>void){
 const sync=huntSync(profile,async command=>{
  if(!token)return undefined
  const r=await fetch('/api/hunt',{method:'POST',cache:'no-store',signal:AbortSignal.timeout(8500),
   headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify(command)})
  if(r.status===409||r.status===423)return undefined
  if(!r.ok)throw Error('Shared hunt unavailable')
  return r.json()
 },notify)
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)void sync.refresh()})
 addEventListener('online',()=>void sync.refresh())
 return sync
}
export type SharedHunt=ReturnType<typeof sharedHunt>
