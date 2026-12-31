import {railClock} from '../../world/island-rail/footing.ts'
import type {Place} from '../../world/island-bus/lane.ts'
import {bayPlace,busOn,course as courseOf,type Course} from '../../world/island-bus/lines/course.ts'
import {arrived,drive,gateAhead,newTrip,type Trip} from '../../world/island-bus/lines/pace.ts'
import type {StopId} from '../../world/island-bus/lines/plan.ts'
import type {Trip as Ride} from '../../world/island-bus/lines/stops.ts'
import {bridgeAhead,busAhead,clearTo,coaches,makeWay,waiting,type Spot} from '../../world/island-bus/lines/traffic.ts'

const patience=16
// The bus of one line. It stands in its bay until somebody boards or calls it,
// takes them where they want to go and slips back to the terminal unseen.
export function lineBus(line:number,seen:(p:Place)=>boolean,folk:()=>readonly Spot[]){
 let call:Ride|undefined,wanted:Ride|undefined,ridden=false,stays=0
 const folkWait=waiting(),busWait=waiting()
 const bus={line,
  trip:undefined as Trip|undefined,course:undefined as Course|undefined,goal:0,push:0,aboard:0,
  meets:[] as readonly Place[],
  /** In the middle of its lane, and where it really is when somebody comes the other way. */
  lane:():Place=>bus.trip?busOn(bus.course!,bus.trip.d):bayPlace(line),
  place:():Place=>bus.trip?makeWay(bus.lane(),bus.meets):bayPlace(line),
  home:()=>!bus.trip,
  /** Stands at the stop it was called to, doors open. */
  open:()=>!!bus.trip&&!!call&&bus.course===call.course&&Math.abs(bus.trip.d-call.from)<.6&&bus.trip.v<.2,
  coming:():StopId|undefined=>{const c=wanted??call;return c&&!bus.open()?c.course.halts.find(h=>h.d===c.from)?.id:undefined},
  /** The next stop far enough ahead to brake for. */
  next(){const {d,v}=bus.trip??{d:0,v:0};return bus.course?.halts.find(h=>h.d>d+v*v/6.8+3)},
  goalName:():StopId=>bus.course!.halts.reduce((a,h)=>Math.abs(h.d-bus.goal)<Math.abs(a.d-bus.goal)?h:a).id,
  depart(course:Course,goal:number,d:number){call=wanted=undefined;ridden=true;bus.course=course;bus.goal=goal;bus.trip={...newTrip(),d}},
  /** Doors shut behind whoever called it. */
  leave(){bus.goal=call!.d;call=undefined;ridden=true;bus.trip={d:bus.trip!.d,v:0,wait:1.4}},
  release(){ridden=false},
  /** Stays where it is while somebody is still in the door. */
  hold(){if(bus.trip)bus.trip={d:bus.trip.d,v:0,wait:Math.max(bus.trip.wait,.35)}},
  come(ride:Ride){wanted=ride;call=undefined;fetch()},
  tick(dt:number,walker:Spot|undefined,others:readonly Place[],riding:boolean):'gate'|'there'|undefined{
   if(wanted)fetch()
   bus.meets=[...others,...coaches()];let event:'gate'|'there'|undefined
   if(bus.trip){
    const c=bus.course!,{d,v}=bus.trip,at=busOn(c,d)
    let people=Infinity,ahead=Infinity
    for(const p of folk())if(Math.abs(p.x-at.x)<20&&Math.abs(p.z-at.z)<20)people=Math.min(people,clearTo(c,d,p,.35))
    for(const o of bus.meets)ahead=Math.min(ahead,busAhead(c,d,o))
    const gate=gateAhead(c,bus.trip,railClock()),clear=Math.min(gate,bridgeAhead(c,d),folkWait(people,dt),busWait(ahead,dt),walker&&!waits(walker)?clearTo(c,d,walker):Infinity)
    const to=riding?bus.goal:call&&call.course===c?call.from:Infinity
    bus.trip=drive(c,bus.trip,dt,clear,to-d<-.5?Infinity:to-d)
    bus.push+=((dt?(bus.trip.v-v)/dt/5:0)-bus.push)*Math.min(1,dt*6)
    if(riding&&gate<.3&&bus.trip.v<.4)event='gate'
    if(riding&&bus.trip.d>=bus.goal-.05){ridden=false;event='there';bus.trip={d:bus.trip.d,v:0,wait:2.6}}
    else if(!riding&&bus.open()&&call){stays-=dt;bus.trip.v=0;if(stays<0)call=undefined}
    if(arrived(c,bus.trip)&&!(call&&call.course===c))turnRound()
    else if(!riding&&!ridden&&!call&&bus.trip.wait<=0&&!seen(bus.place())&&!seen(bayPlace(line)))park()
   }else bus.push*=Math.exp(-dt*5)
   bus.aboard=Math.max(0,Math.min(1,bus.aboard+(bus.trip?1:-1)*dt/.7))
   return event
  }
 }
 // Whoever called it may stand in the lay-by: they step aside as it rolls in.
 const waits=(p:Spot)=>{if(!call)return false;const s=busOn(call.course,call.from);return Math.hypot(p.x-s.x,p.z-s.z)<6}
 const park=()=>{bus.trip=bus.course=undefined}
 // At the far end it is already facing home; at the terminal it is in its bay.
 function turnRound(){
  const c=bus.course!
  if(c.back){park();return}
  const wait=bus.trip!.wait;bus.course=call?.from===0?call.course:courseOf(c.route,true);bus.trip={d:0,v:0,wait}
 }
 // Comes to a stop from round the corner, the nearest place nobody can see.
 function fetch(){
  if(!wanted||bus.trip&&seen(bus.place()))return
  const {course,from}=wanted,way=from>0?course:courseOf(course.route,!course.back),to=from>0?from:way.total
  let d=to-22;while(d>0&&seen(busOn(way,d)))d-=6
  call=wanted;wanted=undefined;stays=patience;bus.course=way;bus.trip={d:Math.max(0,d),v:0,wait:0}
 }
 return bus
}
export type LineBus=ReturnType<typeof lineBus>
