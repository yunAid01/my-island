import {ownsVehicle,vehicles,type Vehicle} from './garage.ts'
import {watercraft,ownsWatercraft,equippedWatercraft,equipWatercraft,type Watercraft,type WatercraftKit} from '../boats/watercraft.js'
import {previewVehicle} from '../garage-preview/catalog.ts'
import {personalBoats,type PersonalCraft} from '../boats/personal-fleet.ts'
export const landVariants={'city-bike':'bike','road-bike':'bike','mountain-bike':'bike','delivery-scooter':'motorbike','classic-moto':'motorbike','sport-moto':'motorbike','king-bear':'dragon','king-dragon':'dragon','sport-car':'car'} as const
export const waterVariants={kayak:'raft',pedal:'raft',skiff:'motorboat',sailboat:'yacht',catamaran:'yacht'} as const
export type LandVariant=keyof typeof landVariants
export type WaterVariant=keyof typeof waterVariants
export type Variant=LandVariant|WaterVariant
export type Wallet={miles:number,garage?:Vehicle[],watercraft?:WatercraftKit}
type Owner={owned:Variant[],land:Partial<Record<Vehicle,LandVariant>>,water:Partial<Record<Watercraft,WaterVariant>>,parked?:LandVariant}
type Ledger={version:1,owners:Record<string,Owner>}
const cache=new WeakMap<Wallet,Ledger>(),fresh=():Ledger=>({version:1,owners:{}})
const seat=(role:number)=>Number.isInteger(role)&&role>=0&&role<4
const isLand=(v:unknown):v is LandVariant=>typeof v==='string'&&Object.hasOwn(landVariants,v)
export const parkableLand=(id:LandVariant)=>landVariants[id]==='bike'||landVariants[id]==='motorbike'
const isWater=(v:unknown):v is WaterVariant=>typeof v==='string'&&Object.hasOwn(waterVariants,v)
const isVariant=(v:unknown):v is Variant=>isLand(v)||isWater(v)
const record=(v:unknown):v is Record<string,unknown>=>!!v&&typeof v==='object'&&!Array.isArray(v)
const owner=(ledger:Ledger,role:number):Owner=>ledger.owners[String(role)]??{owned:[],land:{},water:{}}
export function restoreTransport(home:Wallet,raw:string|null,enabled:boolean){
 cache.delete(home);if(!enabled)return
 const next=fresh();let data:unknown
 try{data=JSON.parse(raw??'null')?.localTransport}catch{/* invalid save */}
 if(record(data)&&data.version===1&&record(data.owners))for(let role=0;role<4;role++){
  const row=data.owners[String(role)]
  if(!record(row)||!Array.isArray(row.owned))continue
  const owned:Variant[]=[...new Set(row.owned.filter(isVariant))].filter(v=>v!=='city-bike'&&v!=='king-dragon'),land:Owner['land']={},water:Owner['water']={}
  if(record(row.land))for(const v of Object.values(row.land))if(isLand(v)&&(v==='city-bike'||v==='king-dragon'||owned.includes(v)))land[landVariants[v]]=v
  if(record(row.water))for(const v of Object.values(row.water))if(isWater(v)&&owned.includes(v))water[waterVariants[v]]=v
  const parked=isLand(row.parked)&&parkableLand(row.parked)&&(row.parked==='city-bike'||owned.includes(row.parked))?row.parked:undefined
  next.owners[String(role)]={owned,land,water,parked}
 }
 cache.set(home,next)
}
/** Same local homestead JSON write contains both debited mileage and variant ownership. No profile object changes. */
export function encodeTransport(home:Wallet,encoded:string){const data=cache.get(home);return data?JSON.stringify({...JSON.parse(encoded),localTransport:data}):encoded}
export const transportEnabled=(home:Wallet)=>cache.has(home)
export const ownsVariant=(home:Wallet,role:number,id:Variant)=>{const d=cache.get(home);return !!d&&seat(role)&&(id==='city-bike'||id==='king-dragon'&&ownsVehicle(home,'dragon')||owner(d,role).owned.includes(id))}
export function variantOffer(home:Wallet,role:number,id:unknown){
 const d=cache.get(home);if(!d||!seat(role)||!isVariant(id))return undefined
 const base=isLand(id)?landVariants[id]:waterVariants[id]
 const eligible=isLand(id)?ownsVehicle(home,base as Vehicle):ownsWatercraft(home,base as Watercraft)&&isWater(id)&&personalBoats[id].clearance<=watercraft[waterVariants[id]].clearance
 const owned=ownsVariant(home,role,id),price=owned?0:isLand(id)?previewVehicle(id)!.price:personalBoats[id].price
 return {id,base,owned,price,eligible,allowed:eligible&&Number.isSafeInteger(home.miles)&&home.miles>=price}
}
/** No partial transactions: restore metadata and purse if the one synchronous local save fails. */
export function selectVariant(home:Wallet,role:number,id:unknown,save:()=>boolean){
 const offer=variantOffer(home,role,id),before=cache.get(home);if(!offer?.allowed||!before)return false
 const prev=home.miles,oldWater=home.watercraft,next=structuredClone(before),row=owner(next,role),v=offer.id
 next.owners[String(role)]=row
 if(!offer.owned)row.owned.push(v)
 if(isLand(v)){row.land[landVariants[v]]=v;if(parkableLand(v))row.parked=v}else {row.water[waterVariants[v]]=v;if(!equipWatercraft(home,waterVariants[v]))return false}
 home.miles-=offer.price;cache.set(home,next)
 try{if(save())return true}catch{/* rollback */}
 home.miles=prev;if(oldWater)home.watercraft=oldWater;else delete home.watercraft;cache.set(home,before);return false
}
export function selectedLand(home:Wallet,role:number,kind:Vehicle):LandVariant|undefined{
 const d=cache.get(home);if(!d||!seat(role)||!ownsVehicle(home,kind))return
 const id=owner(d,role).land[kind];return id&&ownsVariant(home,role,id)?id:kind==='dragon'?'king-dragon':undefined
}
export function selectedWater(home:Wallet,role:number,kind=equippedWatercraft(home)):PersonalCraft{
 const d=cache.get(home);if(!d||!seat(role)||!ownsWatercraft(home,kind))return kind
 const id=owner(d,role).water[kind];return id&&ownsVariant(home,role,id)&&personalBoats[id].clearance<=watercraft[kind].clearance?id:kind
}
export function personalLand(home:Wallet,role:number):readonly LandVariant[]{return cache.has(home)&&seat(role)?['city-bike',...(ownsVehicle(home,'dragon')?['king-dragon' as const]:[]),...owner(cache.get(home)!,role).owned.filter(isLand)]:[]}
export const landName=(id:LandVariant)=>previewVehicle(id)!.name
export const transportBaseName=(id:Variant)=>isLand(id)?vehicles[landVariants[id]].name:personalBoats[waterVariants[id]].name
export const isLocalLand=(id:unknown):id is LandVariant=>isLand(id)
export const isLocalWater=(id:unknown):id is WaterVariant=>isWater(id)

export function parkedVariant(home:Wallet,role:number):LandVariant|undefined{const d=cache.get(home);if(!d||!seat(role))return;const id=owner(d,role).parked??'city-bike';return ownsVariant(home,role,id)&&ownsVehicle(home,landVariants[id])?id:undefined}

/** Offset pilot craft along the fixed club berth, keeping stern clear of the deck and mooring lines attached. */
export const variantDockShift=(look:PersonalCraft)=>look==='kayak'?.55:look==='skiff'?.36:look==='pedal'?-.36:look==='sailboat'?-.65:0
