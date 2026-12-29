import {busAt,type Way} from '../../world/island-bus/lane.ts'
import {callAhead,callAt,callFrom,callPlace,patience,pause} from '../../world/island-bus/call.ts'
import {busRoads} from '../../world/island-bus/road.ts'
import {callName,talkReach} from '../../world/island-bus/stand.ts'
import {newTrip,type Trip} from '../../world/island-bus/trip.ts'

export type Bus={way:Way,trip?:Trip,push:number,aboard:number,called?:boolean,off?:boolean}
type Spot={x:number,z:number}
// The stop on the way: a bus with passengers halts there for a moment, and one
// that was called comes round the corner and waits for whoever stands by the sign.
export function callStop(notice:(text:string)=>void,seen:(i:number,way:Way,d:number)=>boolean){
 const roads=busRoads(),at=(i:number,way:Way)=>callAt(roads[i]!,way)
 const here=(b:Bus,i:number)=>!!b.trip&&!!b.called&&b.trip.wait>0&&Math.abs(b.trip.d-(at(i,b.way)??-9))<.5
 return {
  /** A bus stands at the stop with its door open. */
  open:here,
  /** Metres of free road up to the stop. */
  ahead:(b:Bus,i:number,riding:boolean)=>b.trip&&(riding||b.off!==undefined)?callAhead(roads[i]!,b.way,b.trip,!!b.called):Infinity,
  /** Halts a bus that has reached the stop; tells whether that was just now. */
  halt(b:Bus,i:number,riding:boolean){
   const stop=at(i,b.way)
   if(!b.trip||b.called||stop===undefined||!riding&&b.off===undefined||Math.abs(b.trip.d-stop)>.3)return false
   b.called=true;b.trip={d:b.trip.d,v:0,wait:riding?pause:patience}
   return true
  },
  /** The button beside a sign, for somebody on foot. */
  nearby(b:Bus,i:number,p:Spot,busy:boolean,toward:(way:Way)=>string,board:(d:number)=>void){
   const r=roads[i]!
   if(r.call===undefined||busy)return undefined
   // Also one that had to stop short of the sign because somebody stands in its lane.
   if(b.trip&&(here(b,i)||b.off===false&&!b.called&&b.trip.v<.05&&b.trip.d>callAt(r,b.way)!-7)){
    const bus=busAt(i,b.way,b.trip.d)
    if(Math.hypot(p.x-bus.x,p.z-bus.z)<5)return {label:'버스 타기 · '+toward(b.way),run:()=>{if(b.trip)board(b.trip.d)}}
   }
   for(const way of [1,-1] as const){
    const sign=callPlace(r,way)
    if(Math.hypot(p.x-sign.x,p.z-sign.z)>talkReach-.5)continue
    if(b.trip)return {label:'버스가 오고 있어',run:()=>notice(b.off!==undefined&&b.way===way&&!b.called?'복슬 기사님: 금방 갈게, 조금만 기다려 줘!':'복슬 기사님: 먼저 다녀와서 바로 태워 줄게!')}
    return {label:'복슬 버스 부르기 · '+toward(way),run:()=>{
     if(b.trip)return
     b.way=way;b.called=undefined;b.off=false;b.trip={...newTrip(0),d:callFrom(r,way,d=>!seen(i,way,d))};notice('복슬 기사님: '+callName+'으로 갈게, 여기서 기다려 줘!')
    }}
   }
   return undefined
  }
 }
}
