import {fish,fishRequirement,record,canCatch,type Journal} from './catalog/fishing.ts'
import {islandCalendar} from '../quests/life-calendar.js'
import {validTankFor} from '../homes/home-tank.ts'
import {commonPond,permittedPond,nearPond,trapActorOK,trapCapacity,type TrapWorld,type PondPermit} from './pond-trap-site.ts'
export const trapCost=35,trapInterval=5*60*1000,trapMaxFish=3,trapStockLimit=3
const safe=(n:unknown):n is number=>typeof n==='number'&&Number.isSafeInteger(n)&&n>=0
const clockOK=(n:unknown):n is number=>safe(n)&&!!islandCalendar(n)&&safe(n+trapMaxFish*trapInterval)
const names=['버들붕어','청보리송사리','달무리메기','수국금붕어'] as const
const pondFish=fish.filter(f=>f.region==='home'&&names.some(n=>n===f.name)&&f.period!=='rare'&&!fishRequirement(f.name)&&canCatch(f.name,'basic','lake'))
type Catch={name:string,cm:number}
type Active={id:string,site:string,slot:number,placedAt:number,seed:number}
type Command={sequence:number,op:'buy'}|{sequence:number,op:'place',site:string}|{sequence:number,op:'retrieve',trapId:string}
type Reply={op:Command['op'],fish?:Catch[],trapId?:string}
type Seat={sequence:number,stock:number,active?:Active,last?:{key:string,reply:Reply}}
export type PondTrapState={version:1,world:TrapWorld,seats:Record<string,Seat>}
export type TrapActor={world:TrapWorld,account:string}
export type TrapProfile={miles:number,fish:Journal,homeTank?:string[]}
type Context={now:number,serverSeed:number,pose?:{region:string,x:number,z:number},personal:readonly PondPermit[]}
const emptySeat=():Seat=>({sequence:0,stock:0})
export const emptyPondTraps=(world:TrapWorld):PondTrapState=>({version:1,world,seats:{}})
const keyFor=(c:Command)=>JSON.stringify(c.op==='buy'?[c.op,c.sequence]:c.op==='place'?[c.op,c.sequence,c.site]:[c.op,c.sequence,c.trapId])
function validSeat(s:Seat){
 return !!s&&safe(s.sequence)&&safe(s.stock)&&s.stock<=trapStockLimit&&(!s.active||typeof s.active.id==='string'&&typeof s.active.site==='string'&&safe(s.active.slot)&&s.active.slot<3&&clockOK(s.active.placedAt)&&safe(s.active.seed)&&s.active.seed<=0xffffffff)&&(!s.last||typeof s.last.key==='string'&&!!s.last.reply)&&((s.sequence===0)===(s.last===undefined))
}
function validState(s:PondTrapState,world:TrapWorld){
 return !!s&&s.version===1&&s.world===world&&!!s.seats&&Object.getPrototypeOf(s.seats)===Object.prototype&&Object.keys(s.seats).length<=trapCapacity[world]&&Object.entries(s.seats).every(([account,seat])=>trapActorOK({world,account})&&validSeat(seat))&&new Set(Object.values(s.seats).flatMap(s=>s.active?[s.active.site+'/'+s.active.slot]:[])).size===Object.values(s.seats).filter(s=>s.active).length
}
function validCommand(c:Command){
 if(!c||!safe(c.sequence)||c.sequence<1)return false
 const keys=Object.keys(c).sort().join(',')
 return c.op==='buy'?keys==='op,sequence':c.op==='place'?keys==='op,sequence,site'&&typeof c.site==='string':c.op==='retrieve'&&keys==='op,sequence,trapId'&&typeof c.trapId==='string'
}
// Stable per-tick game roll; do not trust client time or seed.
function roll(seed:number,i:number){let h=(seed+Math.imul(i+1,0x9e3779b9))>>>0;h=Math.imul(h^(h>>>16),0x21f0aaad);h=Math.imul(h^(h>>>15),0x735a2d97);return (h^(h>>>15))>>>0}
export function trapProgress(active:Active,now:number){
 if(!clockOK(now)||now<active.placedAt)return {count:0,nextIn:trapInterval,filled:false}
 const elapsed=now-active.placedAt,count=Math.min(trapMaxFish,Math.floor(elapsed/trapInterval))
 return {count,nextIn:count===trapMaxFish?0:trapInterval-elapsed%trapInterval,filled:count===trapMaxFish}
}
export function trapCatch(active:Active,now:number):Catch[]{
 const {count}=trapProgress(active,now),out:Catch[]=[]
 for(let i=0;i<count;i++){
  const hour=islandCalendar(active.placedAt+(i+1)*trapInterval)!.hour,day=hour>=6&&hour<18
  const pool=pondFish.filter(f=>f.period===(day?'day':'night'))
  const f=pool[roll(active.seed,i)%pool.length]
  if(f)out.push({name:f.name,cm:f.size})
 }
 return out
}
export function trapView(state:PondTrapState,actor:TrapActor,now:number){
 if(!trapActorOK(actor)||!validState(state,actor.world)||!clockOK(now))return null
 const s=state.seats[actor.account]??emptySeat()
 return {stock:s.stock,nextSequence:s.sequence+1,active:s.active?{id:s.active.id,site:s.active.site,slot:s.active.slot,...trapProgress(s.active,now)}:null}
}
const no=(error:string)=>({ok:false as const,error})
// The caller must authenticate actor/pose and supply trusted wall-clock, entropy,
// and private profile; publish state + profile together under CAS. No API wiring.
export function proposePondTrap(state:PondTrapState,actor:TrapActor,c:Command,profile:TrapProfile,ctx:Context){
 if(!trapActorOK(actor)||!validState(state,actor.world)||!validCommand(c)||!clockOK(ctx.now)||!safe(ctx.serverSeed)||ctx.serverSeed>0xffffffff||!safe(profile.miles)||!validTankFor(profile.homeTank??[],profile.fish))return no('invalid')
 const next=structuredClone(state),assets=structuredClone(profile),seat=next.seats[actor.account]??emptySeat(),key=keyFor(c)
 if(c.sequence===seat.sequence&&seat.last?.key===key)return {ok:true as const,replayed:true,state:next,profile:assets,receipt:structuredClone(seat.last.reply)}
 if(c.sequence!==seat.sequence+1||!safe(c.sequence+1))return no('sequence')
 if(!Object.hasOwn(next.seats,actor.account)&&Object.keys(next.seats).length>=trapCapacity[actor.world])return no('capacity')
 let receipt:Reply={op:c.op}
 if(c.op==='buy'){
  if(seat.stock>=trapStockLimit||assets.miles<trapCost)return no('stock')
  assets.miles-=trapCost;seat.stock++
 }else if(c.op==='place'){
  if(seat.active||!seat.stock)return no('active')
  const site=permittedPond(actor.world,c.site,actor.account,ctx.personal)
  if(!site||!nearPond(site,ctx.pose))return no('pond')
  const occupied=new Set(Object.values(next.seats).flatMap(s=>s.active?.site===site.id?[s.active.slot]:[]))
  const slot=site.slots.findIndex((_,i)=>!occupied.has(i))
  if(slot<0)return no('pond-full')
  const id=actor.account+'/'+c.sequence
  seat.stock--;seat.active={id,site:site.id,slot,placedAt:ctx.now,seed:ctx.serverSeed};receipt={op:c.op,trapId:id}
 }else{
  const a=seat.active
  if(!a||a.id!==c.trapId)return no('trap')
  const site=permittedPond(actor.world,a.site,actor.account,ctx.personal)
  if(!site||a.slot>=site.slots.length||!nearPond(site,ctx.pose))return no('pond')
  const fish=trapCatch(a,ctx.now)
  if(!fish.length)return no('waiting')
  for(const f of fish){const e=assets.fish[f.name];if(e&&(!safe(e.count+1)||!safe(e.total+1)))return no('overflow');record(assets.fish,f.name,f.cm)}
  if(!validTankFor(assets.homeTank??[],assets.fish))return no('journal')
  delete seat.active;receipt={op:c.op,trapId:a.id,fish}
 }
 seat.sequence=c.sequence;seat.last={key,reply:receipt};next.seats[actor.account]=seat
 if(!validState(next,actor.world))return no('capacity')
 return {ok:true as const,replayed:false,state:next,profile:assets,receipt}
}
export {commonPond}