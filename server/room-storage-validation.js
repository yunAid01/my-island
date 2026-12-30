import {furnitureKinds,validFurnitureRooms} from '../src/world/furniture/furniture-stock.js'
import {validRoomFinishes} from '../src/world/homes/room-finish-save.js'
const index=i=>Number.isSafeInteger(i)&&i>=0&&i<furnitureKinds
// Preserve the exact existing inventory/count and row keys; only the optional
// new finishes record depends on the owner's own unlocked room count.
export function validRoomStorage(s,role,keys,fixed){
 if(Object.hasOwn(s,'furniture')){
  if(!Array.isArray(s.furniture)||s.furniture.length>420||!fixed(s.furniture,s.furniture.length,index))return false
  keys.push('furniture')
 }
 if(Object.hasOwn(s,'furnitureRooms')){
  if(!validFurnitureRooms(s.furnitureRooms,s.furniture??[]))return false
  keys.push('furnitureRooms')
 }
 if(Object.hasOwn(s,'roomFinishes')){
  if(!Array.isArray(s.levels)||!validRoomFinishes(s.roomFinishes,s.levels[role]))return false
  keys.push('roomFinishes')
 }
 return true
}
