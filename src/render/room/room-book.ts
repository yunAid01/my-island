import {islandStorage,seatRole} from '../online/island-storage.ts'
import {deskItems,roomDecor,roomKey,type RoomDecor} from '../../world/homes/room-decor.ts'
import {roomPieces,type RoomPiece} from '../../world/furniture/furniture.ts'
import type {HousePlan} from '../../world/homes/house-plan.ts'

export type RoomDesign=RoomDecor&{pieces?:RoomPiece[],desk?:number}

export function decorationBook(store=islandStorage){
 const temporary=new Map<string,string>()
 function read(active:number,id:number,plan?:HousePlan,owned:number[]=[]):RoomDesign{
  const key=roomKey(seatRole(active),id,plan?.room)
  let raw:string|null=temporary.get(key)??null
  if(!raw)try{raw=store.getItem(key)}catch{ /* Device storage disabled. */ }
  const decor=roomDecor(raw,id,seatRole(active)>=2,plan?.room)
  if(!plan)return decor
  let pieces:unknown,desk=1
  if(raw)try{
   const saved=JSON.parse(raw)
   pieces=saved?.pieces
   if(Number.isInteger(saved?.desk)&&deskItems[saved.desk])desk=saved.desk
  }catch{}
  return {...decor,desk,pieces:roomPieces(pieces,plan,owned)}
 }
 function save(active:number,id:number,decor:RoomDesign,room=0){
  const key=roomKey(seatRole(active),id,room),raw=JSON.stringify(decor)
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
