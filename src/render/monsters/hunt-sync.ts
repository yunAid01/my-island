import type {Profile} from '../online/profile.ts'
import type {Settlement} from '../../world/land/settlement.ts'
import {slotCount} from '../../world/monsters/roster.ts'
import {ids,type Region} from '../../world/land/terrain.ts'
import {readSpot,routeVersion} from '../../world/talk/resume.ts'
import {blowQueue,type Place} from './hunt-blows.ts'
import {huntPay,type Earned} from './hunt-pay.ts'
export type FieldHP={region:Region,slot:number,maxHp:number,hp:number,generation:number,deadUntil:number}
type Reply={now:number,availableAt:number,revision:number,sequence:number,monsters:FieldHP[],pending:number[],profileRevision:number,home?:Settlement,changed?:boolean,replayed?:boolean,chain?:number}
type Command={op:'read'|'redeem'}|{op:'attack',region:Region,slot:number,generation:number,sequence:number,hits?:number}
/** `wait` means that the server asked for a moment more; nothing was struck. */
type Send=(cmd:Command)=>Promise<Reply|'wait'|undefined>
type Account=Pick<Profile,'locked'|'ready'|'transactHome'|'externalFarm'|'state'>
const safe=(n:unknown):n is number=>typeof n==='number'&&Number.isSafeInteger(n)&&n>=0
const key=(region:Region,slot:number)=>region+'/'+slot
const freshFor=12000
export function huntSync(profile:Account|null,send:Send,notify:(message:string)=>void,clock=Date.now){
 let row:Reply|undefined,last=0,offset=0,busy=false,uncertain=false,due=0,wasNear=false,wasCombat=false,lastPoll=-Infinity,lastRegion:Region|undefined
 let roster=new Map<string,FieldHP>()
 const pay=huntPay(id=>roster.get(id),(got,from)=>api.earned?api.earned(got,from):notify('공동 사냥 보상이 가방에 들어왔어요.'))
 const fresh=()=>!!row&&last+freshFor>=clock()
 function update(next:Reply){
  if(!safe(next.now)||!safe(next.availableAt)||!safe(next.revision)||!safe(next.sequence)||!safe(next.profileRevision)||
    !Array.isArray(next.monsters)||!next.monsters.length||next.monsters.length>8*slotCount||!Array.isArray(next.pending)||next.pending.length!==4||!next.pending.every(safe))throw Error('Invalid hunt snapshot')
  const incoming=new Map<string,FieldHP>()
  for(const m of next.monsters){
   const id=key(m.region,m.slot)
   if(m.region==='home'||!ids.includes(m.region)||!safe(m.slot)||m.slot>=slotCount||!safe(m.maxHp)||m.maxHp<3||m.maxHp>60||
     !safe(m.hp)||m.hp>m.maxHp||!safe(m.generation)||!safe(m.deadUntil)||(m.hp===0)!==(m.deadUntil>0)||incoming.has(id))throw Error('Invalid field monster')
   incoming.set(id,m)
  }
  // Two servers' clocks differ a little: a higher revision is newer whatever its clock says.
  if(row&&(next.revision<row.revision||next.sequence<row.sequence||next.revision===row.revision&&next.now<row.now))return false
  // A spawn generation may advance on server read without a write revision.
  for(const [id,m] of incoming){const prior=roster.get(id);if(prior&&m.generation<prior.generation)return false}
  row=next;roster=incoming;last=clock();offset=next.now-last;uncertain=false
  pay.owed(next.pending)
  return true
 }
 function can(region:Region,seed:number,slot:number,maxHp:number){
  // Our own blow or a read on its way keeps the roster busy; a swing need not wait for that, its blow does.
  return (blows.busy()||busy||free())&&!!profile&&fresh()&&(entry(region,seed,slot,maxHp)?.hp??0)>0
 }
 const free=()=>!!profile&&profile.ready()&&!profile.locked()&&!busy&&!uncertain&&clock()+offset>=(row?.availableAt??0)
 const known=(region:Region,seed:number,slot:number,maxHp:number)=>{const m=roster.get(key(region,slot));return seed===0&&m?.maxHp===maxHp?m:undefined}
 /** The monster as its hunter sees it: blows still on their way to the server already count. */
 function entry(region:Region,seed:number,slot:number,maxHp:number){
  const m=known(region,seed,slot,maxHp),owed=m&&m.hp>0?blows.owed(key(region,slot),m.generation):0
  return m&&owed?{...m,hp:Math.max(0,m.hp-owed)}:m
 }
 async function credit(){
  if(!profile||!profile.ready()||profile.locked()||!row?.pending.some(Boolean))return
  try{
   await profile.externalFarm(async profileRevision=>{
    const paid=pay.paying(profile.state.home),next=await send({op:'redeem'})
    // Refused or too early: nothing was written, so the save stays open and it is asked for again.
    if(!next||next==='wait')return {changed:false,profileRevision}
    if(typeof next.changed!=='boolean')throw Error('Unconfirmed hunt credit')
    update(next);if(next.changed&&next.home)paid(next.home)
    return {...next,changed:next.changed}
   })
  }catch{if(profile.locked())notify('공동 사냥 보상 저장을 확인해 주세요.')}
  // Not paid yet: once more in a second, not at the next slow read.
  if(row.pending.some(Boolean))due=Math.min(due,clock()+1000)
 }
 async function refresh(){
  if(busy)return
  busy=true
  try{const next=await send({op:'read'});if(next&&next!=='wait'&&update(next))await credit()}
  catch{/* stale state disables strikes; never credit locally */}
  finally{busy=false}
 }
 /** Sends `hits` swings at one monster. `wait`: nothing was sent or struck yet, and it may be tried again. */
 async function deliver(region:Region,seed:number,slot:number,maxHp:number,position:Place,onDefeat?:()=>void,hits=1,settled=()=>{}):Promise<'ok'|'wait'|'no'>{
  const m=known(region,seed,slot,maxHp),spot=readSpot({zone:region,seed,route:routeVersion,...position})
  if(!profile||!fresh()||!m?.hp||!spot)return 'no'
  if(!free())return 'wait'
  const sequence=row!.sequence+1
  pay.strike(key(region,slot),m.generation)
  busy=true
  let accepted=false,killed=false,asked=false,early=false
  try{
   // Shared profile lock flushes the saved spot, tool and pending inventory first.
   // An attack itself never mutates profile money; lost hit replies are reconciled
   // by read, not blindly submitted again. Redemption uses separate common CAS.
   await profile.transactHome(spot,async()=>{
    asked=uncertain=true
    try{
     const next=await send({op:'attack',region,slot,generation:m.generation,sequence,...(hits>1?{hits}:{})})
     if(next==='wait'){early=true;uncertain=false}
     else if(next&&update(next)&&next.sequence>=sequence){
      accepted=true;settled()
      const target=known(region,seed,slot,maxHp)
      killed=next.sequence===sequence&&!next.replayed&&target?.generation===m.generation&&target.hp===0
     }
    }catch{/* acceptance unknown, refresh before another attack */}
    return undefined
   })
   if(accepted){await credit();if(killed)onDefeat?.();return 'ok'}
   if((early||!asked)&&!profile.locked())return 'wait'
   due=0
   notify('공동 사냥 상태를 다시 확인하고 있어요.')
   return 'no'
  }finally{busy=false}
 }
 const attack=async(region:Region,seed:number,slot:number,maxHp:number,position:Place,onDefeat?:()=>void)=>
  free()&&await deliver(region,seed,slot,maxHp,position,onDefeat)==='ok'
 const blows=blowQueue((b,hits,settled)=>deliver(b.region,b.seed,b.slot,b.maxHp,b.position,b.onDefeat,hits,settled),()=>row?.chain??1)
 /** A swing that landed. It counts on this screen at once and reaches the server in order, however fast they come. */
 function hit(region:Region,seed:number,slot:number,maxHp:number,position:Place,power:number,onDefeat?:()=>void){
  if(!can(region,seed,slot,maxHp))return false
  blows.add({name:key(region,slot),generation:known(region,seed,slot,maxHp)!.generation,power,region,seed,slot,maxHp,position,onDefeat})
  return true
 }
 function tick(region:Region,visible=true,near=false,combatHint=false){
  const time=clock(),combat=region!=='home'&&combatHint
  // A home poll may be scheduled 30 seconds away. Do not carry that delay
  // into a newly entered field; reset the hint edges for its first read.
  if(region!==lastRegion){lastRegion=region;due=0;wasNear=false;wasCombat=false}
  if(near&&!wasNear)due=0;wasNear=near
  // Peer swings are read hints only, never authoritative damage or loot.
  // Beside a fighting friend the bar follows their blows more closely.
  const pace=near&&combat?1500:3000
  if(combat&&!wasCombat)due=Math.min(due,Math.max(time+800,lastPoll+pace))
  wasCombat=combat
  if(!visible||busy||time<due)return
  lastPoll=time;due=time+(region==='home'?30000:near||combat?pace:10000);void refresh()
 }
 const api:SharedHunt={entry,can,attack,hit,refresh,tick,fresh,revision:()=>row?.revision??-1}
 return api
}
export function sharedHunt(profile:Profile|null,token:string,notify:(message:string)=>void){
 const sync=huntSync(profile,async command=>{
  if(!token)return undefined
  const r=await fetch('/api/hunt',{method:'POST',cache:'no-store',signal:AbortSignal.timeout(8500),
   headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify(command)})
  if(r.status===423)return 'wait'
  if(r.status===409)return (await r.json().catch(()=>null))?.error==='cooldown'?'wait':undefined
  if(!r.ok)throw Error('Shared hunt unavailable')
  return r.json()
 },notify)
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)void sync.refresh()})
 addEventListener('online',()=>void sync.refresh())
 return sync
}
export type SharedHunt={
 entry:(region:Region,seed:number,slot:number,maxHp:number)=>FieldHP|undefined,can:(region:Region,seed:number,slot:number,maxHp:number)=>boolean,
 attack:(region:Region,seed:number,slot:number,maxHp:number,position:Place,onDefeat?:()=>void)=>Promise<boolean>,
 hit?:(region:Region,seed:number,slot:number,maxHp:number,position:Place,power:number,onDefeat?:()=>void)=>boolean,
 refresh:()=>Promise<void>,tick:(region:Region,visible?:boolean,near?:boolean,combatHint?:boolean)=>void,fresh:()=>boolean,revision:()=>number,
 /** Told what beaten monsters left as soon as the server has written it down, and which ones (`region/slot`). */
 earned?:(got:Earned,from:readonly string[])=>void}
