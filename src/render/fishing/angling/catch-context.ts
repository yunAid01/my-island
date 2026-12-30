import { lavaTarget } from '../../../world/fishing/lava-fishing.ts'
import { islandWeather } from '../../../island-time.ts'
import { waterTarget,physicalFishHabitat } from '../../../world/waterpark/waters.ts'
export function catchContext(spot:NonNullable<ReturnType<typeof waterTarget>>|NonNullable<ReturnType<typeof lavaTarget>>|null,net:boolean,place:{x:number,z:number},id:Parameters<typeof physicalFishHabitat>[0]){
  if(!spot||net||spot.kind==='lava')return
  const {x,z}=place,habitat=physicalFishHabitat(id,x,z,spot)
  return habitat?{habitat,weather:islandWeather()}:undefined
}
