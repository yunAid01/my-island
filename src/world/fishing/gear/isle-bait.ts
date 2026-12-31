import {baitFish,isleBaits,type IsleBait} from '../catalog/bait-fish.js'
import {validIsleBait,type IsleBaitBag} from './isle-bait-save.js'
import {rodRareBonus,type Rod} from './fishing-rods.ts'
import type {Region} from '../../land/terrain.ts'
type Home={miles:number,isleBait?:IsleBaitBag}
/** How often an island bait calls one of its own fish; the rest bite as on a worm. */
export const lureShare=.75
export const isleBait=(id:string)=>isleBaits.find(b=>b.id===id)
export const baitsOf=(region:Region)=>isleBaits.filter(b=>b.region===region)
export const isleBaitCount=(home:Home,id:string)=>home.isleBait?.stock[id]??0
export const isleBaitOn=(home:Home,id:string)=>!!home.isleBait?.on.includes(id)
/** Whether a bait works in this water at all. */
export const suitsWater=(b:IsleBait,region:Region,water:string)=>b.region===region&&water!=='lava'&&water!=='net'&&
 (b.water==='any'||b.water===(water==='sea'?'sea':'fresh'))
/** The bait in use that suits this water. Elsewhere it stays in the box, unspent. */
export const readyIsleBait=(home:Home,region:Region,water:string)=>isleBaits.find(b=>isleBaitOn(home,b.id)&&suitsWater(b,region,water))
// Two baits for the same water take turns; the others are left alone.
const rivals=(b:IsleBait)=>new Set(isleBaits.filter(o=>o!==b&&o.region===b.region&&o.water===b.water).map(o=>o.id))
export function useIsleBait(home:Home,id:string,on:boolean){
 const bait=isleBait(id),bag=home.isleBait
 if(!bait||!bag||!validIsleBait(bag)||!isleBaitCount(home,id))return false
 const others=rivals(bait)
 bag.on=[...bag.on.filter(o=>o!==id&&!(on&&others.has(o))),...(on?[id]:[])]
 return true
}
/** Only the island that makes a bait sells it. A first one goes straight into use. */
export function buyIsleBait(home:Home,region:Region,id:string,q:number){
 const bait=isleBait(id),had=isleBaitCount(home,id)
 if(!bait||bait.region!==region||q!==1&&q!==5||home.isleBait!==undefined&&!validIsleBait(home.isleBait))return false
 if(!Number.isSafeInteger(home.miles)||home.miles<bait.price*q||!Number.isSafeInteger(had+q))return false
 home.miles-=bait.price*q;(home.isleBait??={on:[],stock:{}}).stock[id]=had+q
 if(!had)useIsleBait(home,id,true)
 return true
}
/** Takes one for a cast. If that cannot be saved, it goes back and there is no cast. */
export function castIsleBait(home:Home,id:string,save:()=>boolean){
 const left=isleBaitCount(home,id)-1,bag=home.isleBait
 if(!bag||left<0)return false
 const before=structuredClone(bag)
 if(left)bag.stock[id]=left
 else{delete bag.stock[id];bag.on=bag.on.filter(o=>o!==id)}
 if(save())return true
 home.isleBait=before
 return false
}
/** One of the bait's own fish, or undefined when an ordinary one took it.
 *  `rest` is a fresh roll for that ordinary fish. */
export function lured(id:string,hour:number,roll:number,rod:Rod='basic'){
 const bait=isleBait(id)
 if(!bait||roll>=lureShare)return {rest:Math.min(.999999,Math.max(0,(roll-lureShare)/(1-lureShare)))}
 const chance=Math.min(.45,bait.rare+rodRareBonus(rod)),share=roll/lureShare,rare=share<chance
 const period=rare?'rare':hour>=6&&hour<18?'day':'night',own=baitFish.filter(f=>f.bait===id&&f.period===period)
 const u=rare?share/chance:(share-chance)/(1-chance)
 return {name:own[Math.min(own.length-1,Math.floor(u*own.length))]!.name,rest:0}
}
