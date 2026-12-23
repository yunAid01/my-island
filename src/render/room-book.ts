import {islandStorage,seatRole} from './island-storage.ts'
import {roomDecor,roomKey,type RoomDecor} from '../world/room-decor.ts'
import {roomPieces,type RoomPiece} from '../world/furniture.ts'
import type {HousePlan} from '../world/house-plan.ts'

export type RoomDesign=RoomDecor&{pieces?:RoomPiece[]}

export function decorationBook(store=islandStorage){
 const temporary=new Map<string,string>()
 function read(active:number,id:number,plan?:HousePlan,owned:number[]=[]):RoomDesign{
  const key=roomKey(seatRole(active),id)
  let raw:string|null=temporary.get(key)??null
  if(!raw)try{raw=store.getItem(key)}catch{ /* Device storage disabled. */ }
  const decor=roomDecor(raw,id,seatRole(active)>=2)
  if(!plan)return decor
  let pieces:unknown
  if(raw)try{pieces=JSON.parse(raw)?.pieces}catch{}
  return {...decor,pieces:roomPieces(pieces,plan,owned)}
 }
 function save(active:number,id:number,decor:RoomDesign){
  const key=roomKey(seatRole(active),id),raw=JSON.stringify(decor)
  try{
   store.setItem(key,raw)
   temporary.delete(key)
   return true
  }catch{
   temporary.set(key,raw)
   return false
  }
 }
 return {read,save}
}
