import type {Region} from '../../land/terrain.ts'
import type {Settlement} from '../../land/settlement.ts'
import {isleBaits} from '../catalog/bait-fish.js'
import {baitCount,baitKinds,selectBait,selectedBait} from './bait.ts'
import {isleBaitCount,readyIsleBait,suitsWater,useIsleBait} from './isle-bait.ts'
import {changeTackle,equippedTackle,ownsTackle,tackle} from './fishing-kit.js'

/** What can be changed at the water's edge: `index` is its place in the shop's catalogue. */
export type BoxItem={kind:'bait'|'isle'|'float',id:string,index:number,name:string,on:boolean,count?:number}
/** Everything in the bag that works in this water, the bait in use among them. */
export function boxBaits(home:Settlement,region:Region,water:string):BoxItem[]{
 const lure=readyIsleBait(home,region,water)?.id,picked=selectedBait(home)
 const isle=isleBaits.flatMap((b,index)=>suitsWater(b,region,water)&&isleBaitCount(home,b.id)?[{kind:'isle' as const,id:b.id,index,name:b.name,on:b.id===lure,count:isleBaitCount(home,b.id)}]:[])
 const plain=baitKinds.flatMap((b,index)=>{
  const count=baitCount(home,index),on=!lure&&index===picked
  return count||on||!index?[{kind:'bait' as const,id:b.id,index,name:b.name,on,count}]:[]
 })
 return [...isle,...plain]
}
export const boxFloats=(home:Settlement):BoxItem[]=>tackle.float.flatMap((f,index)=>ownsTackle(home,'float',f.id)?[{kind:'float' as const,id:f.id,index,name:f.name,on:equippedTackle(home,'float').id===f.id}]:[])
/** Puts one thing on the line. An island bait goes before the ordinary ones, so choosing one of those puts it away. */
export function takeFromBox(home:Settlement,region:Region,water:string,{kind,id,index}:Pick<BoxItem,'kind'|'id'|'index'>){
 if(kind==='float')return changeTackle(home,'float',id,false)
 const lures=isleBaits.filter(b=>b.id!==id&&suitsWater(b,region,water)&&home.isleBait?.on.includes(b.id))
 if(kind==='isle'?!useIsleBait(home,id,true):!selectBait(home,index))return false
 for(const b of lures)useIsleBait(home,b.id,false)
 return true
}
