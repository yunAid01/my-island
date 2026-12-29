import {perSeat,seatLimit} from './house-lots.ts'
import {withinReach} from './play.ts'
import type {Pose} from './pair.ts'

// All ids are global seats (0–4), including when the local rig drives a guest pair.
export type HammerActor=Pick<Pose,'role'|'x'|'y'|'z'|'hammerOff'|'hammerTarget'|'hammerPower'|'vehicle'|'carpool'|'fall'|'action'|'age'>
const ready=(p:HammerActor)=>!p.hammerOff&&!p.vehicle&&!p.fall&&!(p.carpool&&'yes' in p.carpool&&p.carpool.yes)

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
 const hits=perSeat(0),pressure=perSeat(0),away=perSeat<number|undefined>(undefined),source=perSeat(seatLimit())
 for(const from of players){
  const elapsed=from.age-.33
  if(from.action!=='hammer'||!ready(from)||elapsed<=0||elapsed>=.59)continue
  // A legacy client can only have aimed at its own partner.
  const to=players.find(p=>p.role===(from.hammerTarget??(from.role^1)))
  if(!to||to===from||!ready(to)||!withinReach(from,to))continue
  const hit=Math.sin(Math.PI*elapsed/.59)
  if(hit>hits[to.role]!||hit===hits[to.role]&&from.role<source[to.role]!){
   hits[to.role]=hit;source[to.role]=from.role
   pressure[to.role]=(from.hammerPower??0)/100
   away[to.role]=Math.atan2(to.x-from.x,to.z-from.z)
  }
 }
 return {hits,away,pressure}
}

export function hammerHits(players:readonly HammerActor[]){return hammerReactions(players).hits}
