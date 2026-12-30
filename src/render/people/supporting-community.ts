import * as T from 'three'
import {arrivals} from '../residents/newcomers/arrive.ts'
import type {Greet} from '../residents/newcomers/greeting.ts'
import type {Region} from '../../world/land/terrain.ts'
import type {Voice} from '../travel/travel-dialogue.ts'
type Point={x:number,z:number}
type Expedition=Exclude<Region,'home'>
export type SupportLocal={island:Expedition,seed:number,slot:number,name:string,x:number,z:number,model:T.Group,greet:Greet}
export let supportLocal:SupportLocal|undefined
export function supportingCommunity(parent:T.Object3D,island:Expedition,seed:number){
 let walk:ReturnType<typeof arrivals>|undefined
 return (t:number,player?:Point,voice?:Voice,night=false)=>{
  if(player)supportLocal=undefined
  if(!player&&!walk)return
  const guest=(walk??=arrivals(parent,island,seed))(t,night,voice,player?new T.Vector3(player.x,0,player.z):undefined)
  if(!guest||!player)return
  const {name,x,z,model,greet,index}=guest.local
  if(guest.dist<3.15)supportLocal={island,seed,slot:index-10,name,x,z,model,greet}
  return {label:guest.line,distance:guest.dist}
 }
}
