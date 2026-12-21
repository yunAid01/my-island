import {islandStorage,seatRole} from './island-storage.ts'
import {roomDecor,roomKey,type RoomDecor} from '../world/room-decor.ts'

export function decorationBook(store=islandStorage){
 const temporary=new Map<string,string>()
 function read(active:number,id:number){
  const key=roomKey(seatRole(active),id)
  let raw:string|null=temporary.get(key)??null
  if(!raw)try{raw=store.getItem(key)}catch{ /* Device storage disabled. */ }
  return roomDecor(raw,id)
 }
 function save(active:number,id:number,decor:RoomDecor){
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
