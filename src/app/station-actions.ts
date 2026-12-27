import type {cityVisit} from './city-visit.ts'
import {canBoardCity,stationDoor} from '../world/city.ts'
type StationActions={
 city:ReturnType<typeof cityVisit>
 baseReady:()=>boolean
 extrasReady:()=>boolean
 position:()=>{x:number,z:number}
 reset:()=>void
 offerCity:(go:()=>void)=>void
 chooseLine:(city:()=>void,ready:()=>boolean)=>void
 prepare:()=>void
 collectCity:()=>void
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
 const rideCity=()=>{if(!city.campusEnabled()){if(ctx.baseReady())ctx.chooseLine(rideCityDirect,ctx.baseReady);return}return city.choose(rideCityDirect,stationReady,campusReady()?rideCampus:undefined)}
 return {rideCityDirect,rideCity}
}
