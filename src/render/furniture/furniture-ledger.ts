import type {Settlement} from '../../world/land/settlement.ts'
import {housePlan} from '../../world/homes/house-plan.ts'
import {furnishings,roomPieces,type RoomPiece} from '../../world/furniture/furniture.ts'
import {freeFurniture,validFurnitureRooms} from '../../world/furniture/furniture-stock.js'
import {roomKey} from '../../world/homes/room-decor.ts'
import {islandStorage,seatRole} from '../online/island-storage.ts'

// Legacy room designs were local, and an unlock could legally be placed in
// every room. First device to migrate keeps its visible pieces, granting only
// units already placed there. Afterwards profile state is authoritative.
export function migrateFurniture(home:Settlement,seat:number,store=islandStorage){
 if(home.furnitureRooms!==undefined)return false
 const owned=[...home.furniture??[]],rooms:Record<string,RoomPiece[]>={}
 for(let house=0;house<=2;house++){
  const level=house===2?0:home.levels[house]??0
  for(let room=0;room<=level;room++)try{
   const raw=JSON.parse(store.getItem(roomKey(seatRole(seat),house,room))??'null')
   const pieces=roomPieces(raw?.pieces,housePlan(level,room),owned)
   if(pieces.length)rooms[house+'.'+room]=pieces
  }catch{}
 }
 for(const i of furnishings.keys()){
  const placed=Object.values(rooms).flat().filter(p=>p.index===i).length
  while(owned.filter(j=>j===i).length<placed)owned.push(i)
 }
 if(owned.length)home.furniture=owned
 // Pieces from the retired annex are owned by now, so they wait in stock.
 delete rooms['2.0']
 home.furnitureRooms=rooms
 return true
}
export function availableFurniture(home:Settlement,key:string,index:number){
 return Math.max(0,freeFurniture(home.furniture??[],home.furnitureRooms??{},key,index))
}
export function storeFurniture(home:Settlement,key:string,pieces:RoomPiece[]){
 const rooms={...home.furnitureRooms,[key]:pieces.map(p=>({...p}))}
 if(!validFurnitureRooms(rooms,home.furniture??[]))return false
 home.furnitureRooms=rooms
 return true
}
