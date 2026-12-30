import type * as T from 'three'
import {gardenSite} from '../../world/park/park-garden-district.ts'
import {zooSite} from '../../world/park/park-zones.ts'
import {petParkSite} from '../../world/park/park-pet-play.ts'

/** Places in the park where a visitor may stop and only look. */
export type Watch='garden'|'pets'|'zoo'
export function watchView(watch:Watch,eye:T.Vector3,look:T.Vector3,aspect:number){
 if(watch==='zoo'){
  // From the open corner, or on a tall phone screen from above the deck, down the length of the paddock.
  look.set(zooSite.x+.3,1.25,zooSite.z)
  if(aspect>1)eye.set(look.x+6,4.25,look.z+6.8);else eye.set(look.x+13.5,9.2,look.z-1.5)
 }else if(watch==='garden'){
  const distance=Math.max(16,14/aspect)
  look.set(gardenSite.x,2.25,gardenSite.z);eye.set(look.x+distance*.58,2.25+distance*.39,look.z+distance*.82)
 }else{
  const distance=Math.max(17,17/aspect)
  look.set(petParkSite.x,.9,petParkSite.z-.75);eye.set(look.x,.9+distance*.67,look.z+distance*.79)
 }
}
