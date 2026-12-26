type Point={x:number,z:number}
import {stationSite} from './harbor-district.ts'
import {cityBlocks,districtClear,districtRail,districtRailMotion} from './city-district.ts'
import {vehicleAt} from './city-traffic.ts'
export const station=stationSite
export const stationDoor={x:station.x,z:station.z+4.1}
// Half width, back and front of the terminal; the train shed is inside it.
export const stationSize={half:8.7,back:-4.5,front:2.9} as const
type StationService='open'|'construction'
// Flip this service state to reopen; saved locations and the city route stay intact.
export const stationService:StationService='open'
export const canBoardCity=()=>stationService as StationService==='open'
export const stationWorkBounds={halfWidth:4.15,back:-3.55,front:2.85} as const
export const stationClosedMessage='꾸익역은 안전하게 공사 중이에요. 미래도시행 열차는 잠시 쉬어갑니다.'
export const stationBlocked=(x:number,z:number)=>canBoardCity()
 ?Math.abs(x-station.x)<stationSize.half&&z>=station.z+stationSize.back&&z<station.z+stationSize.front
 :Math.abs(x-station.x)<stationWorkBounds.halfWidth&&z>=station.z+stationWorkBounds.back&&z<station.z+stationWorkBounds.front
export const stationReserved=(x:number,z:number)=>Math.abs(x-station.x)<9.3&&z>station.z-5.1&&z<station.z+5.8
export const nearStation=(x:number,z:number)=>Math.hypot(x-stationDoor.x,z-stationDoor.z)<2.4&&!stationBlocked(x,z)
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
