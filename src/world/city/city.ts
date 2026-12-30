type Point={x:number,z:number}
import {stationSite} from '../harbor/harbor-district.ts'
import {cityBlocks,districtClear,districtRail,districtRailMotion} from './city-district.ts'
import {vehicleAt} from './city-traffic.ts'
import {atPierGate,westStation,westStationDoor,westStationBlocked,westStationBoarding,westStationReserved,stationSize} from '../homestead/west-station-geometry.js'
import {selectWestStation,westStationLayout} from '../homestead/station-layout.ts'
export {westStationLayout,stationTreeMap} from '../homestead/station-layout.ts'
export {stationSize}
const oldDoor={x:stationSite.x,z:stationSite.z+4.1}
export let station:Readonly<{x:number;z:number;yaw?:number;seaExpress?:boolean}>=stationSite
export let stationDoor:Readonly<Point>=oldDoor
// Call once before scene/profile initialization, from a verified common layout.
export function setWestStationLayout(enabled:boolean){selectWestStation(enabled);station=enabled?westStation:stationSite;stationDoor=enabled?westStationDoor:oldDoor}
// Half width, back and front of the terminal; the train shed is inside it.

type StationService='open'|'construction'
// Flip this service state to reopen; saved locations and the city route stay intact.
export const stationService:StationService='open'
export const canBoardCity=()=>stationService as StationService==='open'
export const stationWorkBounds={halfWidth:4.15,back:-3.55,front:2.85} as const
export const stationClosedMessage='언덕항구는 안전하게 공사 중이에요. 유람선은 잠시 쉬어가요.'
export const stationBlocked=(x:number,z:number)=>westStationLayout()?westStationBlocked(x,z):canBoardCity()
 ?Math.abs(x-station.x)<stationSize.half&&z>=station.z+stationSize.back&&z<station.z+stationSize.front
 :Math.abs(x-station.x)<stationWorkBounds.halfWidth&&z>=station.z+stationWorkBounds.back&&z<station.z+stationWorkBounds.front
export const stationReserved=(x:number,z:number)=>Math.abs(x-stationSite.x)<9.3&&z>stationSite.z-5.1&&z<stationSite.z+5.8||westStationLayout()&&westStationReserved(x,z)
/** Beside the garden gate of the pier, where the hall can be passed by. */
export const nearPierGate=(x:number,z:number)=>westStationLayout()&&atPierGate(x,z)
export const nearStation=(x:number,z:number)=>westStationLayout()?westStationBoarding(x,z):Math.hypot(x-stationDoor.x,z-stationDoor.z)<2.4&&!stationBlocked(x,z)
// The walkable city lives in city-district.ts; these names stay for callers.
export const cityEntry={x:0,z:-34}
export const cityBuildings=cityBlocks
export const cityClear=districtClear
export function cityStep(p:Point,dx:number,dz:number,dt:number):Point{
 const s=5.6*Math.min(.05,Math.max(dt,0))/Math.max(1,Math.hypot(dx,dz))
 const nx=p.x+dx*s,nz=p.z+dz*s,x=cityClear(nx,p.z)?nx:p.x
 return {x,z:cityClear(x,nz)?nz:p.z}
}
export const trafficAt=vehicleAt
export const railAt=districtRail
export const railMotion=districtRailMotion
