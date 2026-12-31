import type {Settlement} from '../land/settlement.ts'
import {ids,type Region} from '../land/terrain.ts'
import {bedSize,bugsFrom,goodsFrom,isBugKind,readNumber,type Halls} from './save.js'
import {goods} from './goods.ts'
import {plants,type Plant} from './plants.ts'
// Common seeds are always there. A rare one comes in every other day and a
// legendary one once a week, on another day for each island. The calendar is
// the same for everybody, so friends can tell each other what is in.
const dayMs=86400000
export const koreanDay=(now:number)=>Math.floor((now+9*3600000)/dayMs)
const cycle={common:1,rare:2,legend:7} as const
/** Days until this seed is on the shelf; 0 means today. */
export function daysUntil(p:Plant,now:number){
 const every=cycle[p.rarity],at=(koreanDay(now)+ids.indexOf(p.region))%every
 return (every-at)%every
}
export const weekday=(day:number)=>'일월화수목금토'[(day+4)%7]!
export function arrival(p:Plant,now:number){
 const n=daysUntil(p,now)
 return n===0?'오늘 있어':n===1?'내일 들어와':weekday(koreanDay(now)+n)+'요일에 들어와'
}
export const halls=(s:Settlement):Halls=>s.halls??{seeds:[],goods:[],seen:[],garden:'',bugs:''}
export const ensureHalls=(s:Settlement):Halls=>s.halls??=halls(s)
const shown=(text:string,kind:number)=>{for(let i=0;i<text.length;i+=bedSize)if(readNumber(text,i,2)===kind)return true;return false}
/** How many are left to set down. An insect given to 퐁이 can stand in one place. */
export function held(s:Settlement,kind:number){
 const h=halls(s)
 if(isBugKind(kind))return s.insects?.donated.includes(kind-bugsFrom)&&!shown(h.bugs,kind)?1:0
 return (kind>=goodsFrom?h.goods[kind-goodsFrom]:h.seeds[kind])??0
}
/** Into the bag or out of it. Insects are never counted: the layout says where they are. */
export function stow(s:Settlement,kind:number,by:1|-1){
 if(by<0&&!held(s,kind))return false
 if(isBugKind(kind))return true
 const h=ensureHalls(s),row=kind>=goodsFrom?h.goods:h.seeds,i=kind>=goodsFrom?kind-goodsFrom:kind
 while(row.length<=i)row.push(0)
 row[i]!+=by
 return true
}
/** `region` is where the buyer stands: seeds are sold on their own island only. */
export function buySeed(s:Settlement,kind:number,region:Region,now:number){
 const p=plants[kind]
 if(!p||p.region!==region||daysUntil(p,now)||!Number.isSafeInteger(s.miles)||s.miles<p.price)return false
 s.miles-=p.price
 return stow(s,kind,1)
}
export function buyGood(s:Settlement,kind:number){
 const g=goods[kind-goodsFrom]
 if(!g||!Number.isSafeInteger(s.miles)||s.miles<g.price)return false
 s.miles-=g.price
 return stow(s,kind,1)
}
