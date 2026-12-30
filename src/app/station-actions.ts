import type {cityVisit} from './city-visit.ts'
import type {LapId,PlayId} from '../world/station-lines.ts'
import {canBoardCity,stationClosedMessage,stationDoor} from '../world/city.ts'
type StationActions={
 city:ReturnType<typeof cityVisit>
 baseReady:()=>boolean
 extrasReady:()=>boolean
 position:()=>{x:number,z:number}
 reset:()=>void
 offerCity:(go:()=>void)=>void
 chooseLine:(pick:(line:PlayId|LapId)=>void,ready:()=>boolean)=>void
 /** Boards the ship round the island, or waits for it on the pier. */
 sail:(prepare:()=>void)=>void
 prepare:()=>void
 collectCity:()=>void
 notice:(text:string)=>void
 walk:(x:number,z:number,arrive:()=>void)=>void
 /** Starts the ship to 꾸버랜드; `leave` runs once it really departs. */
 departPark:(ready:()=>boolean,leave:()=>void)=>void
}
// Station routing owns destination readiness, fare order and the transient
// campus entry gate. The caller owns the home position and gameplay reset.
export function stationActions(ctx:StationActions){
 const {city}=ctx
 function rideCityDirect(){
  city.use(trip=>{
   if(!ctx.baseReady())return
   ctx.reset()
   ctx.offerCity(()=>{
    ctx.prepare()
    ctx.collectCity()
    trip.enter()
   })
  })
 }
 const ridePark=()=>ctx.departPark(()=>canBoardCity()&&ctx.baseReady()&&ctx.extrasReady(),ctx.prepare)
 // Choosing 꾸버랜드 anywhere works like choosing a travel island: walk to the
 // station first, then board.
 function goToPark(){
  if(!canBoardCity()){ctx.notice(stationClosedMessage);return}
  if(!ctx.baseReady()||!ctx.extrasReady()){ctx.notice('본섬에서 산책할 때 유람선을 타러 가자.');return}
  ctx.walk(stationDoor.x,stationDoor.z,ridePark)
 }
 const stationReady=()=>canBoardCity()&&ctx.baseReady()&&ctx.extrasReady()
 const campusReady=()=>{
  if(!stationReady()||!city.campusEnabled())return false
  const p=ctx.position()
  return Math.hypot(p.x-stationDoor.x,p.z-stationDoor.z)<3.5
 }
 const rideCampus=()=>{
  if(campusReady())void city.useCampus(room=>{
   if(!campusReady()||document.querySelector('dialog[open]'))return
   ctx.prepare()
   room.enter()
  })
 }
 const rideCity=()=>{if(!city.campusEnabled()){if(ctx.baseReady())ctx.chooseLine(line=>{if(line==='park')ridePark();else if(line==='lap'){if(stationReady())ctx.sail(ctx.prepare)}else rideCityDirect()},ctx.baseReady);return}return city.choose(rideCityDirect,stationReady,campusReady()?rideCampus:undefined)}
 return {rideCityDirect,rideCity,ridePark,goToPark}
}
