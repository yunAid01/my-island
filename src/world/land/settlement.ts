import {splitLocalSave} from '../accounts/local-save-fields.ts'
export {refreshSettlement} from '../accounts/local-save-fields.ts'
import {stripInvalidTownFields,type Shares,type MineBag,type PetRack,type GiftLog} from '../plaza/new-town-save.js'
import {validWhaleSightings,type WhaleKey} from '../nature/whale-sightings.js'
import {validAttendance,type Attendance} from '../quests/attendance.js'
import {validStarlight,type Starlight} from '../quests/life-calendar.js'
import {validRods,type RodRack} from '../fishing/gear/fishing-rods.ts'
import {validWatercraft,type WatercraftKit} from '../boats/watercraft.js'
import {validFishingKit,type FishingKit} from '../fishing/gear/fishing-kit.js'
import {validRack,type RareRack} from '../forge/rare-weapons.ts'
import {buyWorms,validFruit} from '../shops/provisions.ts'
import {validPicked} from '../farming/fruit-picking.ts';import {validWoods,type Woods} from '../timber/woods-save.js'
import {validIsleBait,type IsleBaitBag} from '../fishing/gear/isle-bait-save.js';import {validBait,consumeBait,type BaitStock} from '../fishing/gear/bait.ts'
import {validHalls,type Halls} from '../halls/save.js';import {ids,type Region} from './terrain.ts'
import {trees} from './walk.ts'
import {bedsPerField,plotCenters} from '../farming/fields.ts'
import type {Weapon} from '../forge/equipment.ts'
import {validForged} from '../forge/workbench.ts'
import {validGarage,type Vehicle} from '../vehicles/garage.ts'
import {validOrchard,treeHour,type Orchard} from '../farming/orchard.ts'
import {validMeadow,type Meadow} from '../farming/meadow.ts'
import {validFreePlots,type FreePlot} from '../farming/free-farm-save.js'
import {validDecor,type Decor} from '../plaza/village-decor.ts';import {validBuild} from '../build/save.js'
import {validFurniture,type RoomPiece} from '../furniture/furniture.ts'
import {validFurnitureRooms} from '../furniture/furniture-stock.js'
import {validRoomFinishes,type RoomFinishes} from '../homes/room-finish-save.js'
import {validForage,validInsects,type Insects,type Forage} from '../nature/forage-save.js'
export const crops=['당근','토마토','호박','벼'] as const
export const rice=3
export const produceName=(i:number)=>i===rice?'쌀':crops[i]!
export const prices={axe:60,can:40,sale:[25,35,50,60]}
export const regrowth=treeHour
export const duration=[45000,75000,120000,150000]
type Plot={crop:number,watered:number,dug:boolean}
export type Action={type:'bait'|'cast'|'loot'|'letter'|'dig'|'axe'|'can'|'chop'|'plant'|'water'|'harvest'|'sell'|'upgrade'|'catch',i:number,crop?:number,miles?:number}
const empty=():Plot=>({crop:-1,watered:-1,dug:false})
const fresh=()=>({badges:[] as Region[],worms:0,letter:-1,rest:0,gear:[0,0,0],miles:130,wood:0,axe:false,can:false,built:false,levels:[0,0],
 stock:[0,0,0],plots:plotCenters.map(empty),cut:trees.map(()=>0),caught:0,harvested:0})
export type Settlement=ReturnType<typeof fresh> & {
 isles?:Record<string,number>,woods?:Woods,furniture?:number[],furnitureRooms?:Record<string,RoomPiece[]>,roomFinishes?:RoomFinishes,aquarium?:number,cupboard?:number[],dishes?:number[]
 fruit?:number[],picked?:number[],relics?:RareRack,forged?:Weapon[],garage?:Vehicle[],orchard?:Orchard,meadow?:Meadow,seeds?:number[],fireUntil?:number,
 defeated?:[number[],number[]],whaleSightings?:WhaleKey[],rodRack?:RodRack,watercraft?:WatercraftKit,fishingKit?:FishingKit,decor?:Decor,build?:string,eastFarm?:boolean,halls?:Halls,forage?:Forage,insects?:Insects,bait?:BaitStock,isleBait?:IsleBaitBag,freePlots?:FreePlot[],starlight?:Starlight,shares?:Shares,mine?:MineBag,petRack?:PetRack,giftLog?:GiftLog,presents?:number,attendance?:Attendance
}
const natural=(n:number)=>Number.isSafeInteger(n)&&n>=0
export function settlement(data:string|null):Settlement{
 const s=fresh()
 if(!data)return s
 try{
  // The single-device save includes both gardens. They never enter an online home.
  const {home}=splitLocalSave(data)
  const v={...fresh(),...home} as Settlement
  if(v.attendance!==undefined&&!validAttendance(v.attendance))delete v.attendance
  if(v.starlight!==undefined&&!validStarlight(v.starlight))delete v.starlight
  if(!validRods(v.rodRack))delete v.rodRack;stripInvalidTownFields(v)
  if(!validWhaleSightings(v.whaleSightings))delete v.whaleSightings
  if(!validWatercraft(v.watercraft))delete v.watercraft
  if(!validFishingKit(v.fishingKit))delete v.fishingKit
  if(!validRack(v.relics))delete v.relics
  if(!validForged(v.forged))delete v.forged
  if(!validFruit(v.fruit))delete v.fruit
  if(!validPicked(v.picked,trees.length))delete v.picked;if(!validWoods(v.woods))delete v.woods
  if(!validBait(v.bait))delete v.bait;if(!validIsleBait(v.isleBait))delete v.isleBait
  if(!validGarage(v.garage))delete v.garage
  if(v.fireUntil!==undefined&&!natural(v.fireUntil))delete v.fireUntil
  if(!validOrchard(v.orchard))delete v.orchard
  if(!validMeadow(v.meadow))delete v.meadow
  if(!validFreePlots(v.freePlots))delete v.freePlots
  if(!validDecor(v.decor))delete v.decor;if(!validBuild(v.build))delete v.build
  if(!validFurniture(v.furniture))delete v.furniture
  if(!validFurnitureRooms(v.furnitureRooms,v.furniture??[]))delete v.furnitureRooms
  if(!validRoomFinishes(v.roomFinishes))delete v.roomFinishes
  if(v.aquarium!==undefined&&(!natural(v.aquarium)||v.aquarium>2))delete v.aquarium
  for(const key of ['cupboard','dishes'] as const){
   const list=v[key]
   if(!Array.isArray(list)||list.length!==4||!list.every(natural))delete v[key]
  };if(!validHalls(v.halls))delete v.halls
  if(!validForage(v.forage))delete v.forage
  if(!validInsects(v.insects))delete v.insects
  if(typeof v.eastFarm!=='boolean')delete v.eastFarm
  if(!Array.isArray(v.seeds)||![3,4].includes(v.seeds.length)||!v.seeds.every(natural))delete v.seeds
  v.badges=Array.isArray(v.badges)?[...new Set(v.badges.filter(id=>ids.includes(id)))]:[]
  if(!natural(v.worms)||!natural(v.rest)||!natural(v.letter+1)||!Array.isArray(v.gear)||v.gear.length!==3||!v.gear.every(natural))return s
  if(![v.miles,v.wood,v.caught,v.harvested].every(natural)||
    ![v.axe,v.can,v.built].every(x=>typeof x==='boolean')||
    ![v.levels,v.stock,v.cut,v.plots].every(Array.isArray)||
    v.levels.length!==2||!v.levels.every(n=>natural(n)&&n<=3)||
    ![3,4].includes(v.stock.length)||!v.stock.every(natural)||v.cut.length!==trees.length||!v.cut.every(natural)||
    (v.plots.length!==bedsPerField&&v.plots.length!==plotCenters.length)||
    !v.plots.every(p=>typeof p.dug==='boolean'&&natural(p.crop+1)&&p.crop<crops.length&&(p.crop!==rice||p.dug)&&natural(p.watered+1)))return s
  if(v.plots.length===bedsPerField)v.plots.push(...s.plots.slice(bedsPerField))
  return v
 }catch{return s}
}
// The shared garden supports only three crops. When importing a local
// save, preserve rice in a private bed or refund a seed if all eight are busy.
export function transplantRice(s:Settlement){
 let moved=false
 for(let i=0;i<bedsPerField;i++){
  const p=s.plots[i]!
  if(p.crop!==rice)continue
  const target=s.plots.findIndex((bed,index)=>index>=bedsPerField&&bed.crop===-1)
  if(target>=0)s.plots[target]=p
  else{
   s.seeds??=[0,0,0]
   s.seeds[rice]=Math.min(Number.MAX_SAFE_INTEGER,(s.seeds[rice]??0)+1)
  }
  s.plots[i]={...empty(),dug:true}
  moved=true
 }
 return moved
}
export function stage(p:Plot,now:number){
 if(p.crop<0)return -1
 if(p.watered<0)return 0
 return Math.min(3,1+Math.floor(Math.max(0,now-p.watered)*2/duration[p.crop]!))
}
export function upgradeCost(level:number){
 if(level===0)return {miles:60,wood:3}
 if(level===1)return {miles:980,wood:21}
 return {miles:4200,wood:60}
}
export function perform(s:Settlement,{type,i,crop=0,miles}:Action,now:number){
 if(!natural(i)||!natural(now))return false
 const p=s.plots[i]
 switch(type){
  case 'bait':
   return buyWorms(s,1)
  case 'cast':
   return consumeBait(s)
  case 'letter':
   if(s.rest>now||s.letter===i)return false
   if(s.letter<0)s.letter=i
   else {s.letter=-1;s.rest=now+30000;s.miles+=30}
   break
  case 'loot':{
   const reward=miles??20,bonus=s.gear[2]?5:0
   if(i>3||!natural(reward)||reward<1||reward>100||!natural(s.miles+reward+bonus))return false
   s.miles+=reward+bonus
   if(i<3)s.gear[i]!++
   break
  }
  case 'catch':
   if(i!==0||!natural(s.caught+1))return false
   s.caught++;break
  case 'axe':case 'can':
   if(s[type]||s.miles<prices[type])return false
   s[type]=true;s.miles-=prices[type];break
  case 'dig':
   if(!p||p.dug)return false
   p.dug=true;break
  case 'plant':
   if(!p||!p.dug||p.crop>=0||!natural(crop)||crop>=crops.length)return false
   p.crop=crop;break
  case 'water':
   if(!p||!s.can||stage(p,now)!==0)return false
   p.watered=now;break
  case 'harvest': // miles come only when the crop is sold
   if(!p||stage(p,now)!==3)return false
   s.stock[p.crop]=(s.stock[p.crop]??0)+1;s.harvested++;s.plots[i]=empty();break
  case 'sell':
   if(!s.stock[i])return false
   s.stock[i]!--;s.miles+=prices.sale[i]!;break
  case 'chop':
   if(!s.axe||i>=s.cut.length||s.cut[i]!>now)return false
   s.cut[i]=now+regrowth;s.wood+=3;s.miles+=30;break
  case 'upgrade':{
   if(i>=2||s.levels[i]!>=3)return false
   const cost=upgradeCost(s.levels[i]!)
   if(s.miles<cost.miles||s.wood<cost.wood)return false
   s.miles-=cost.miles;s.wood-=cost.wood
   s.levels[i]!++
   break
  }
 }
 return true
}
