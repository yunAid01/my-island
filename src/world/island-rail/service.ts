import {annexRailLength,annexStops,annexLine,type AnnexStop} from './expansion.ts'
const speed=5.5,dwell=7,coachOffset=6.32
// Each stop aligns the first passenger carriage, not the locomotive.
const legs=annexStops.map((stop,i)=>{
 const next=annexStops[(i+1)%annexStops.length]!,length=(next.distance-stop.distance+annexRailLength)%annexRailLength
 return {stop,next,length,seconds:length/speed}
})
export const railPeriod=legs.reduce((sum,l)=>sum+l.seconds+dwell,0)
export function railTime(time:number){
 let t=(time%railPeriod+railPeriod)%railPeriod
 for(const {stop,next,length,seconds} of legs){
  if(t<dwell)return {stop,next,distance:stop.distance+coachOffset,speed:0}
  t-=dwell
  if(t<seconds)return {stop:undefined,next,distance:stop.distance+coachOffset+length*t/seconds,speed}
  t-=seconds
 }
 return {stop:annexStops[0]!,next:annexStops[1]!,distance:annexStops[0]!.distance+coachOffset,speed:0}
}
export function railSeat(distance:number,role:number){
 const seat=[-1.98,-.62,.62,1.98][Math.max(0,Math.min(3,role))]!
 const a=annexLine(distance-coachOffset+1.75),b=annexLine(distance-coachOffset-1.75),yaw=Math.atan2(a.x-b.x,a.z-b.z)
 return {x:(a.x+b.x)/2+Math.sin(yaw)*seat,z:(a.z+b.z)/2+Math.cos(yaw)*seat,y:(a.y+b.y)/2+.86+.36,yaw:yaw+(role%2?Math.PI:0)}
}
export type RailTrip={from:AnnexStop['id'],to:AnnexStop['id'],role:number}
export function boardRail(time:number,role:number,from:AnnexStop):RailTrip|undefined{
 const frame=railTime(time)
 if(frame.stop?.id!==from.id||!Number.isInteger(role)||role<0||role>3)return
 return {from:from.id,to:frame.next.id,role}
}
