import {buyFurniture,furnishings} from '../../furniture/furniture.ts'
import type {Settlement} from '../../land/settlement.ts'
// Use existing native items/IDs and prices. A bought piece also unlocks its tank style.
export const aquariumAccessories=[4,1,57,59,60,62] as const
export type AquariumAccessory=typeof aquariumAccessories[number]
export const aquariumSites=[[-6.2,-.4],[6.2,.6],[7.9,-10.5]] as const
export type AquariumPlacement=[AquariumAccessory,number]
export function ownedAquariumAccessory(home:Settlement,index:number):index is AquariumAccessory{
 return aquariumAccessories.some(i=>i===index)&&!!home.furniture?.includes(index)
}
export function buyAquariumAccessory(home:Settlement,index:number,save:()=>boolean){
 if(!aquariumAccessories.some(i=>i===index))return false
 if(ownedAquariumAccessory(home,index))return true
 const old=home.furniture,oldMiles=home.miles
 if(buyFurniture(home,index))return false
 let saved=false;try{saved=save()}catch{ /* keep the original wallet and inventory */ }
 if(!saved){home.miles=oldMiles;if(old)home.furniture=old;else delete home.furniture;return false}
 return true
}
export function aquariumPlacement(raw:string|null,home:Settlement):AquariumPlacement[]{
 try{const input=JSON.parse(raw??'[]');if(!Array.isArray(input))return [];const used=new Set<number>();return input.filter((row):row is AquariumPlacement=>{
  if(!Array.isArray(row)||row.length!==2||!ownedAquariumAccessory(home,row[0])||!Number.isInteger(row[1])||row[1]<0||row[1]>=aquariumSites.length||used.has(row[1]))return false
  used.add(row[1]);return true})}catch{return []}
}
export function aquariumPlace(home:Settlement,old:AquariumPlacement[],index:number,site:number):AquariumPlacement[]|undefined{
 if(!ownedAquariumAccessory(home,index)||!Number.isInteger(site)||site<0||site>=aquariumSites.length)return
 return [...old.filter(p=>p[1]!==site&&p[0]!==index),[index,site]]
}
export const aquariumAccessoryLabel=(index:AquariumAccessory)=>furnishings[index].name