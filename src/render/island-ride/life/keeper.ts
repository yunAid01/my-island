import {islandCalendar} from '../../../world/quests/life-calendar.js'
import {isleFish} from '../../../world/far-isles/life/fish.ts'
import {gearOf} from '../../../world/fishing/gear/fishing-gear.ts'
import {boons,buyTackle,stockOf,tackleOf,useBait,wearTackle,type Slot} from '../../../world/far-isles/life/gear.ts'
import {foeOf,starsOf} from '../../../world/far-isles/life/foes.ts'
import {meals} from '../../../world/far-isles/life/meals.ts'
import {albumMiles,memories,memoryMiles} from '../../../world/far-isles/life/memories.ts'
import {add,keep,sellAll} from '../../../world/far-isles/life/purse.ts'
import {advance,handIn,questOf,take,type Event} from '../../../world/far-isles/life/quests.ts'
import {ownsRide,rideOf} from '../../../world/far-isles/life/rides.ts'
import type {Settlement} from '../../../world/land/settlement.ts'
import type {IsleId} from '../../../world/travel/station-lines.ts'

export type Purse={home:()=>Settlement,save:()=>void,locked:()=>boolean,now:()=>number}
/** Keeps the player's own record of the far islands. The island's page only
 *  asks; every reward, price and count is settled here, on the game's side. */
export function lifeKeeper(isle:IsleId,{home,save,locked,now}:Purse){
 const log=()=>home().isles??={},day=()=>islandCalendar(now())?.day??1
 let owed=0,timer=0
 // Small counts wait a moment so that a long drive is not a hundred saves.
 const settle=()=>{window.clearTimeout(timer);if(owed){owed=0;save()}}
 const later=()=>{owed=1;window.clearTimeout(timer);timer=window.setTimeout(settle,2500)}
 const pay=(miles:number)=>{home().miles+=Math.max(0,Math.round(miles));later();return miles}
 const did=(e:Event)=>{const moved=advance(log(),isle,e,day());if(moved.length)later();return moved}
 return {isle,settle,did,day,locked,
  log,miles:()=>home().miles,hour:()=>islandCalendar(now())?.hour??12,
  take(id:string){const q=questOf(id),ok=!!q&&!locked()&&take(log(),q,day());if(ok)later();return ok},
  handIn(id:string){
   const q=questOf(id);if(!q||locked()||!handIn(log(),q,day()))return
   pay(q.miles);settle();return {miles:q.miles,gift:q.gift}
  },
  caught(id:string,cm:number){
   const f=isleFish.find(k=>k.id===id);if(!f)return
   const news=keep(log(),f,cm);later()
   return {...news,moved:[...did({do:'fish',id}),...f.rank==='common'?[]:did({do:'rare',id})]}
  },
  sell(){const miles=sellAll(log(),isle);if(miles){pay(miles);settle()}return miles},
  popped(id:string){
   const f=foeOf(id);if(!f)return
   const first=!log()['foe.'+id];add(log(),'foe.'+id);const stars=starsOf(f);add(log(),'star.all',stars)
   return {stars,miles:pay(first?f.miles*2:f.miles),first,moved:did({do:f.boss?'boss':'foe',id})}
  },
  found(id:string){
   if(!memories.some(m=>m.id===id)||log()['mem.'+id])return
   log()['mem.'+id]=1
   const all=memories.every(m=>log()['mem.'+m.id]);pay(memoryMiles+(all?albumMiles:0))
   return {all,miles:memoryMiles+(all?albumMiles:0),moved:did({do:'memory',id})}
  },
  eat(id:string){
   const m=meals.find(k=>k.id===id);if(!m||home().miles<m.miles)return
   home().miles-=m.miles;add(log(),'meal.'+id);later();return did({do:'eat',id})
  },
  /** Island tackle: bought with miles or with the paper stars monsters leave behind. */
  stars:()=>log()['star.all']??0,gear:()=>gearOf(home()),boons:()=>boons(log()),
  getTackle(id:string){
   const paid=locked()?undefined:buyTackle(log(),id,home().miles);if(paid===undefined)return false
   home().miles-=paid;later();settle();return true
  },
  putOn(slot:Slot,id?:string){const ok=!locked()&&wearTackle(log(),slot,id);if(ok)later();return ok},
  left:(id:string)=>{const t=tackleOf(id);return t?stockOf(log(),t):0},
  baited(){const used=useBait(log());if(used)later();return used},
  /** Shorter is better: a time is kept in tenths of a second. */
  timed(what:string,seconds:number,miles:number,e:Event){
   const k='time.'+what,tenths=Math.max(1,Math.round(seconds*10)),best=log()[k],record=!best||tenths<best
   if(record)log()[k]=tenths
   return {record,best:(best??tenths)/10,miles:pay(miles),moved:did(e)}
  },
  /** Pays for a job done in the city, such as a delivery. */
  earn(miles:number,e:Event){return {miles:pay(Math.min(400,miles)),moved:did(e)}},
  fine(miles:number){const n=Math.min(home().miles,miles);home().miles-=n;later();return n},
  owns:(id:string)=>{const r=rideOf(id);return !!r&&ownsRide(log(),home().garage??[],r)},
  buyRide(id:string){
   const r=rideOf(id);if(!r?.isle||ownsRide(log(),[],r)||locked()||home().miles<r.miles)return false
   home().miles-=r.miles;log()['ride.'+id]=1;did({do:'buy',id});later();settle();return true
  }
 }
}
export type LifeKeeper=ReturnType<typeof lifeKeeper>
