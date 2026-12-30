import type {campusVisit as Campus} from '../render/campus-pilot/visit.ts'
import type {cityTour as Tour,CityOptions} from '../render/city/city-tour.ts'
import {canBoardCity,stationClosedMessage} from '../world/city/city.ts'
import {lineOpen} from '../world/travel/station-lines.ts'
import {laterRoom} from './later-room.ts'

// 미래도시 is a whole second place, so it arrives after the island. Until then
// it answers like a city nobody is visiting, and no ticket is sold for it.
export function cityVisit(options:CityOptions,notice:(text:string)=>void){
 // Closed in world/station-lines.ts: nothing is loaded and nobody can get in.
 const closed={ready:()=>undefined,use:(_go:(room:ReturnType<typeof Tour>)=>void)=>notice('미래도시는 지금 갈 수 없어.')}
 const room=lineOpen('city')?laterRoom<ReturnType<typeof Tour>>(()=>import('../render/city/city-tour.ts').then(m=>m.cityTour(options)),notice):closed,city:()=>ReturnType<typeof Tour>|undefined=room.ready
 return {
  // Default game never loads campus/picker code. The explicit local build
  // substitutes the separate campus adapter with the same typed interface.
  campusEnabled:()=>false,campusOpen:()=>false,
  choose:(_city:()=>void,_ready:()=>boolean,_campus?:()=>void)=>false,
  useCampus:async(_go:(room:ReturnType<typeof Campus>)=>void)=>{},
  campusFrame:(..._args:Parameters<ReturnType<typeof Campus>['frame']>)=>{},
  use:(go:Parameters<typeof room.use>[0])=>canBoardCity()?room.use(go):notice(stationClosedMessage),
  open:()=>!!city()?.open(),walking:()=>!!city()?.walking(),
  frame:(...args:Parameters<ReturnType<typeof Tour>['frame']>)=>city()?.frame(...args),
  chatView:()=>city()?.chatView(),speaker:(role:number)=>city()?.speaker(role),
  point:()=>city()?.point()??{x:0,y:.12,z:0,yaw:0}
 }
}
