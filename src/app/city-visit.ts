import type {cityTour as Tour,CityOptions} from '../render/city-tour.ts'
import {laterRoom} from './later-room.ts'

// 미래도시 is a whole second place, so it arrives after the island. Until then
// it answers like a city nobody is visiting, and no ticket is sold for it.
export function cityVisit(options:CityOptions,notice:(text:string)=>void){
 const room=laterRoom<ReturnType<typeof Tour>>(()=>import('../render/city-tour.ts').then(m=>m.cityTour(options)),notice),city=room.ready
 return {
  use:room.use,
  open:()=>!!city()?.open(),walking:()=>!!city()?.walking(),
  frame:(...args:Parameters<ReturnType<typeof Tour>['frame']>)=>city()?.frame(...args),
  chatView:()=>city()?.chatView(),speaker:(role:number)=>city()?.speaker(role),
  point:()=>city()?.point()??{x:0,y:.12,z:0,yaw:0}
 }
}
