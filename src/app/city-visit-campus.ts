import type {campusVisit as Campus} from '../render/campus-pilot/visit.ts'
import type {cityTour as Tour,CityOptions} from '../render/city/city-tour.ts'
import {canBoardCity,stationClosedMessage} from '../world/city/city.ts'
import {laterRoom} from './later-room.ts'
import {stationDestinationPicker} from '../render/city/station-destination-picker.ts'

// 미래도시 is a whole second place, so it arrives after the island. Until then
// it answers like a city nobody is visiting, and no ticket is sold for it.
export function cityVisit(options:CityOptions,notice:(text:string)=>void){
 const room=laterRoom<ReturnType<typeof Tour>>(()=>import('../render/city/city-tour.ts').then(m=>m.cityTour(options)),notice),city=room.ready
 let picker:ReturnType<typeof stationDestinationPicker>|undefined,campus:ReturnType<typeof Campus>|undefined
 const campusAllowed=()=>!options.online&&['localhost','127.0.0.1','[::1]'].includes(location.hostname)
 return {
  choose(cityRoute:()=>void,ready:()=>boolean,campusRoute?:()=>void){
   const routes={city:cityRoute,campus:campusAllowed()?campusRoute:undefined,ready,reset:options.reset}
   picker??=stationDestinationPicker(routes);return picker.open(routes)
  },
  use:(go:Parameters<typeof room.use>[0])=>canBoardCity()?room.use(go):notice(stationClosedMessage),
  campusEnabled:campusAllowed,campusOpen:()=>!!campus?.open(),
  async useCampus(go:(room:ReturnType<typeof Campus>)=>void){
   if(!campusAllowed()||city()?.open())return
   try{campus??=(await import('../render/campus-pilot/visit.ts')).campusVisit(options);if(campusAllowed()&&!city()?.open()&&!campus.open())go(campus)}catch{notice('산책 공간을 열지 못했어. 다시 시도해 줘.')}
  },
  open:()=>!!campus?.open()||!!city()?.open(),walking:()=>!!city()?.walking(),
  campusFrame:(...args:Parameters<ReturnType<typeof Campus>['frame']>)=>campus?.frame(...args),
  frame:(...args:Parameters<ReturnType<typeof Tour>['frame']>)=>city()?.frame(...args),
  chatView:()=>city()?.chatView(),speaker:(role:number)=>city()?.speaker(role),
  point:()=>city()?.point()??{x:0,y:.12,z:0,yaw:0}
 }
}
