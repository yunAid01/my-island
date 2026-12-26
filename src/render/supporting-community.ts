import * as T from 'three'
import {cast} from './residents/newcomers/cast.ts'
import {newcomer} from './residents/newcomers/newcomer.ts'
import {crowd} from './residents/newcomers/crowd.ts'
import type {Greet} from './residents/newcomers/greeting.ts'
import {supportingRoster,type Expedition} from '../world/supporting-residents.ts'
import type {Voice} from './travel-dialogue.ts'
type Point={x:number,z:number}
export type SupportLocal={island:Expedition,seed:number,slot:number,name:string,role:string,x:number,z:number,model:T.Group,greet:Greet}
export let supportLocal:SupportLocal|undefined
export function supportingModel(island:Expedition,slot:number){
 const model=new T.Group()
 return {model,...newcomer(model,cast[island][slot]!,slot+1)}
}
export function supportingCommunity(parent:T.Object3D,island:Expedition,seed:number){
 const people=supportingRoster(island)
 let walk:ReturnType<typeof crowd>|undefined
 return (t:number,player?:Point,voice?:Voice,night=false)=>{
  if(player)supportLocal=undefined
  if(!player&&!walk)return
  const guest=(walk??=crowd(parent,island,seed))(t,night,voice,player?new T.Vector3(player.x,0,player.z):undefined)
  if(!guest||!player)return
  const slot=guest.local.index-10,person=people[slot]!
  if(guest.dist<3.15)supportLocal={island,seed,slot,...person,x:guest.local.x,z:guest.local.z,model:guest.local.model,greet:guest.local.greet}
  return {label:guest.line,distance:guest.dist}
 }
}
