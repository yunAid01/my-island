import {perSeat,seatLimit} from '../homes/house-lots.ts'
import {withinReach} from '../fair/play.ts'
import type {Pose} from '../talk/pair.ts'

// All ids are global seats (0–4), including when the local rig drives a guest pair.
export type HammerActor=Pick<Pose,'role'|'x'|'y'|'z'|'hammerOff'|'hammerTarget'|'hammerPower'|'hammerKind'|'vehicle'|'carpool'|'fall'|'action'|'age'>
// A held hammer whirls and grows. It travels as an ordinary hammer action whose
// age is past the one-second swing, which older pages simply do not draw.
export const whirlDelay=.18,whirlFull=6,contact=.33,crushTime=1.5
// The hammer keeps growing for as long as it is held, in this many pops.
export const whirlStages=8
export const chargeOf=(held:number)=>Math.round(Math.min(1,Math.max(0,(held-whirlDelay)/(whirlFull-whirlDelay)))*100)
// Seconds of holding that fit between age 1 and 2 on the wire.
const whirlWire=8
export const whirlAge=(held:number)=>1+Math.min(1,Math.max(.01,held/whirlWire))
/** What one seat's hammer play looks like this frame, besides the action itself. */
export type HammerAct={kind?:number,far?:number,power?:number,reach?:number,crush?:{power:number,age:number}}
/** Drawn age of a friend's hammer: above 1 it whirls, undefined once it is over. */
export function peerSwing(){
 let last:Pick<Pose,'action'|'age'>|undefined,start=0,whirl=false
 return (p:Pick<Pose,'action'|'age'>,t:number)=>{
  if(p!==last){
   const next=p.action==='hammer'&&p.age>1
   // Repeated packets of one charge must not restart the spin.
   if(!next||!whirl)start=t-(next?(p.age-1)*whirlWire:p.age)
   whirl=next;last=p
  }
  return whirl?1.01+t-start:t-start<1?t-start:undefined
 }
}
export const ready=(p:Pick<HammerActor,'hammerOff'|'vehicle'|'fall'|'carpool'>)=>!p.hammerOff&&!p.vehicle&&!p.fall&&!(p.carpool&&'yes' in p.carpool&&p.carpool.yes)

export function nearestFriend(players:readonly HammerActor[],role:number){
 const me=players.find(p=>p.role===role)
 if(!me||!ready(me))return
 let best:HammerActor|undefined,distance=Infinity
 for(const p of players){
  if(p.role===role||!ready(p)||!withinReach(me,p))continue
  const d=(p.x-me.x)**2+(p.z-me.z)**2
  if(d<distance||d===distance&&best&&p.role<best.role){distance=d;best=p}
 }
 return best
}

export function hammerReactions(players:readonly HammerActor[]){
 const hits=perSeat(0),pressure=perSeat(0),away=perSeat<number|undefined>(undefined),source=perSeat(seatLimit()),since=perSeat(0)
 for(const from of players){
  const elapsed=from.age-contact
  if(from.action!=='hammer'||!ready(from)||elapsed<=0||elapsed>=.59)continue
  // A legacy client can only have aimed at its own partner.
  const to=players.find(p=>p.role===(from.hammerTarget??(from.role^1)))
  if(!to||to===from||!ready(to)||!withinReach(from,to))continue
  const hit=Math.sin(Math.PI*elapsed/.59)
  if(hit>hits[to.role]!||hit===hits[to.role]&&from.role<source[to.role]!){
   hits[to.role]=hit;source[to.role]=from.role;since[to.role]=elapsed
   pressure[to.role]=(from.hammerPower??0)/100
   away[to.role]=Math.atan2(to.x-from.x,to.z-from.z)
  }
 }
 return {hits,away,pressure,since}
}

export function hammerHits(players:readonly HammerActor[]){return hammerReactions(players).hits}
