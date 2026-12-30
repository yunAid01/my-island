import {watercraft,equippedWatercraft,ownsWatercraft,type Watercraft,type WatercraftKit} from './watercraft.js'
import {isPersonalCraft,personalBoats,type PersonalCraft} from './personal-fleet.ts'
type Inventory={miles:number,watercraft?:WatercraftKit}
const base:Record<PersonalCraft,Watercraft>={raft:'raft',kayak:'raft',pedal:'raft',banana:'banana',motorboat:'motorboat',skiff:'motorboat',sailboat:'yacht',yacht:'yacht',catamaran:'yacht',cruise:'yacht'}
const validSeat=(role:number)=>Number.isSafeInteger(role)&&role>=0&&role<4
/** Session-only appearance: no new persistence, speed, clearance or ownership. */
export function boatAppearanceSelections(){
 const selected=new Map<number,Partial<Record<Watercraft,PersonalCraft>>>()
 function allowed(home:Inventory,role:number,id:unknown):id is PersonalCraft{
  if(!validSeat(role)||!isPersonalCraft(id))return false
  const equipped=equippedWatercraft(home)
  return base[id]===equipped&&ownsWatercraft(home,equipped)&&personalBoats[id].clearance<=watercraft[equipped].clearance
 }
 function choose(home:Inventory,role:number,id:unknown){
  if(!allowed(home,role,id))return false
  selected.set(role,{...selected.get(role),[base[id]]:id});return true
 }
 function get(home:Inventory,role:number):PersonalCraft{
  const equipped=equippedWatercraft(home),id=selected.get(role)?.[equipped]
  return allowed(home,role,id)?id:equipped
 }
 return {allowed,choose,get}
}