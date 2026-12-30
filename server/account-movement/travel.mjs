import {randomUUID} from 'node:crypto'
import {quote} from '../../src/world/travel/travel-fares.ts'
import {regions,atDock,dockSpawn} from './ground.mjs'
import {safe} from '../account-hunt/state.mjs'
const object=v=>v!==null&&typeof v==='object'&&Object.getPrototypeOf(v)===Object.prototype
export const tripTime=20_000
export const routeAllowed=(from,to)=>regions.includes(from)&&regions.includes(to)&&from!==to&&(from==='home'||to==='home')
export const boundTrip=(trip,a)=>object(trip)&&trip.nonce===a.nonce&&trip.generation===a.generation&&
 routeAllowed(trip.from,trip.to)&&safe(trip.sequence)&&safe(trip.readyAt)&&safe(trip.fare)
const match=(row,a)=>row?.identity?.accountId===a.accountId&&row.identity.worldId===a.worldId&&row.identity.role===a.role&&
 object(row.assets?.state)&&object(row.estate?.state)&&object(row.world?.state)&&safe(row.assets.revision)&&safe(row.world.revision)
export function priorTrip(row,a){
 const trip=row.world.state.movementTravelV1?.[a.accountId]
 return boundTrip(trip,a)?structuredClone(trip):null
}
export async function payCrossing({a,p,command,rpc,now,validateProfile}){
 if(!routeAllowed(p.region,command.to)||!atDock(p,a.role))return {error:'dock'}
 // Never charge a destination with no valid static landing.
 try{dockSpawn(command.to,a.role)}catch{return {error:'landing'}}
 for(let i=0;i<8;i++){
  const row=await rpc('read',{p_nonce:a.nonce})
  if(!match(row,a)||!validateProfile(row.assets.state,row.estate.state,a.role))return {error:'lease'}
  const old=priorTrip(row,a)
  if(old&&old.sequence===command.sequence){
   return old.from===p.region&&old.to===command.to?{trip:old,replayed:true}:{error:'sequence'}
  }
  if(old&&old.sequence>command.sequence)return {error:'sequence'}
  const assets=structuredClone(row.assets.state),fare=quote(p.region,command.to,assets.home)
  if(fare.short||!safe(assets.home.miles-fare.due))return {error:'fare'}
  assets.home.miles-=fare.due
  if(!validateProfile(assets,row.estate.state,a.role))return {error:'profile'}
  const world=structuredClone(row.world.state)
  if(world.movementTravelV1!==undefined&&!object(world.movementTravelV1))return {error:'ledger'}
  const trip={nonce:a.nonce,generation:a.generation,sequence:command.sequence,
   from:p.region,to:command.to,readyAt:now+tripTime,fare:fare.due}
  if(!safe(trip.readyAt))return {error:'clock'}
  world.movementTravelV1??={};world.movementTravelV1[a.accountId]=trip
  const complete=await rpc('commit',{p_nonce:a.nonce,p_operation:randomUUID(),p_asset_rev:row.assets.revision,p_assets:assets,
   p_estate_rev:null,p_estate:null,p_world_rev:row.world.revision,p_world:world})
  if(complete?.conflict)continue
  if(complete?.assetsRevision!==row.assets.revision+1||complete.worldRevision!==row.world.revision+1)return {error:'commit'}
  return {trip,replayed:false}
 }
 return {error:'conflict'}
}
