import {hillClubStops} from '../club/hill-days.ts'
import {walkAt,lanes} from '../life/neighbor-walk.ts'
import {finish,type Slow} from '../../slow-work.ts'
import {chapterSeconds,crew,dice,hostIds,neighbourIds,type PlaceId,type RoamId} from './cast.ts'
import {homeNode,isCrew,origin,planOf,slotStart,type Leg,type Outing,type Plan} from './plan.ts'
import {convoy,type Walker} from './convoy.ts'
import {distance,wayThrough} from './ways.ts'
import {outOf,spotAt,stallWay,type Spot} from './spots.ts'

// Works out the walks and stays of a chapter, for everybody who is out in it.
export type Stay={place?:PlaceId,spot:Spot,from:number,to:number,turn:number,company:Map<RoamId,Stay>}
export type Move={walker:Walker,run:boolean,crew:boolean,to?:PlaceId}
type Track={stays:Stay[],moves:Move[]}
export const group:RoamId[]=[...crew,'jinju','jiwon','yejin']
export const roamers=(id:RoamId)=>group.includes(id)
// Whoever stands nearest the way leaves first, and takes the furthest spot of the next place.
const orders=(o:Outing)=>{const next=[...o.order].reverse();return {next,last:[...next].reverse().filter(id=>o.group.members.includes(id))}}
const anchorOf=(id:typeof crew[number]):Spot=>{const s=hillClubStops[id].at(-1)!;return {x:s.x,z:s.z,yaw:s.yaw}}
const homeSpot=(id:RoamId):Spot=>{
 const i=(neighbourIds as readonly string[]).indexOf(id)
 if(i>=0){const p=walkAt(lanes[i]!,0);return {x:p.x,z:p.z,yaw:p.yaw}}
 const p=stallWay((hostIds as readonly string[]).indexOf(id))[0]!;return {...p,yaw:0}
}
const homeWay=(id:RoamId)=>{const i=(hostIds as readonly string[]).indexOf(id);return i<0?[homeSpot(id)]:stallWay(i)}
// Alone, everybody keeps to an own line on the right, so that two can pass.
const aside=(id:RoamId,chapter:number)=>.05+dice('side/'+id+chapter)*.85
// Whether any of these would walk shoulder to shoulder with somebody already on the way.
const crowded=(some:readonly Walker[],others:readonly Walker[])=>others.some(b=>some.some(a=>{
 let close=0
 for(let t=Math.max(a.leave,b.leave)+3;t<Math.min(a.arrive,b.arrive);t+=2){const p=a.at(t),q=b.at(t);close=Math.hypot(p.x-q.x,p.z-q.z)<1?close+1:0;if(close>1)return true}
 return false
}))
function* track(plan:Plan,before:Plan,chapter:number):Slow<Map<RoamId,Track>>{
 const tracks=new Map<RoamId,Track>()
 const ends=before.outings.map(o=>({place:o.group.last,order:orders(o).last,company:new Map<RoamId,Stay>()}))
 const add=(id:RoamId,move:Move,stay:Stay)=>{
  const t=tracks.get(id)!;t.stays.at(-1)!.to=move.walker.leave;stay.from=move.walker.arrive;t.moves.push(move);t.stays.push(stay)
 }
 const stay=(id:RoamId,place:PlaceId|undefined,spot:Spot,turn=0,company=new Map<RoamId,Stay>()):Stay=>{const s:Stay={place,spot,from:-Infinity,to:Infinity,turn,company};company.set(id,s);return s}
 for(const id of plan.outings.flatMap(o=>o.order)){
  const end=ends.find(e=>e.order.includes(id)),visit=plan.cast.visits.has(id)
  if(visit||!end)tracks.set(id,{moves:[],stays:[stay(id,undefined,homeSpot(id))]})
  else if(!end.place)tracks.set(id,{moves:[],stays:[stay(id,undefined,isCrew(id)?anchorOf(id):homeSpot(id))]})
  else tracks.set(id,{moves:[],stays:[stay(id,end.place,spotAt(end.place,end.order.indexOf(id)),end.order.indexOf(id),end.company)]})
 }
 const start=chapter*chapterSeconds
 const busy:Walker[]=[]
 for(const [k,o] of plan.outings.entries()){
  const {next,last}=orders(o),out=(id:RoamId)=>{const s=tracks.get(id)!.stays.at(-1)!;return s.place?outOf(s.place,s.turn):plan.cast.visits.has(id)?homeWay(id):[s.spot]}
  // Everybody comes from somewhere else, and they meet at the first place.
  const first=new Map<RoamId,Stay>()
  const parties=new Map<string,RoamId[]>()
  for(const id of o.order){const from=origin(id,chapter);parties.set(from,[...parties.get(from)??[],id])}
  for(const [from,ids] of parties){
   yield
   // Those who come from the same place come together, nearest the way first.
   const party=[...ids].sort((a,b)=>tracks.get(b)!.stays[0]!.turn-tracks.get(a)!.stays[0]!.turn),way=wayThrough([from,o.first]),visit=plan.cast.visits.get(party[0]!)
   const pace=Math.max(1.7,Math.min(2.5,way.total/115)),leave=(visit?.from??start)+2+dice(from+chapter+k)*9
   const go=(later:number)=>convoy(way,party.map(id=>({out:out(id),into:[...outOf(o.first,o.order.indexOf(id))].reverse()})),leave+later,pace,party.length>1?undefined:aside(party[0]!,chapter))
   let walkers=go(0);for(let later=3;later<16&&crowded(walkers,busy);later+=3){yield;walkers=go(later)}
   busy.push(...walkers)
   party.forEach((id,i)=>{const turn=o.order.indexOf(id);add(id,{walker:walkers[i]!,run:false,crew:false,to:o.first},stay(id,o.first,spotAt(o.first,turn),turn,first))})
  }
  const together=(leg:Leg,ids:readonly RoamId[],place:PlaceId,at:number,flag=false)=>{
   const way=wayThrough(leg.via),company=new Map<RoamId,Stay>(),pace=leg.run?2.9:Math.max(1.65,Math.min(2.45,way.total/125))
   const walkers=convoy(way,ids.map((id,turn)=>({out:out(id),into:[...outOf(place,turn)].reverse()})),at,pace)
   ids.forEach((id,turn)=>add(id,{walker:walkers[turn]!,run:leg.run,crew:flag&&isCrew(id),to:place},stay(id,place,spotAt(place,turn),turn,company)))
  }
  yield
  together(o.toNext,next,o.next,slotStart(chapter,1)+k*7+dice('go'+chapter+k)*5)
  // Guests have to be back on their own porch or behind their own counter in time.
  yield
  const homes=[...new Set(o.group.guests.map(homeNode))]
  for(const [n,home] of homes.entries()){
   yield
   const ids=next.filter(id=>o.group.guests.includes(id)&&homeNode(id)===home),visit=plan.cast.visits.get(ids[0]!)!,way=wayThrough([o.next,home]),pace=Math.max(1.7,Math.min(2.5,way.total/95)),need=(way.total+16)/pace*1.15+12
   const leave=Math.min(slotStart(chapter,2)+n*6-9,visit.to-need-n*4)
   const walkers=convoy(way,ids.map(id=>({out:out(id),into:[...homeWay(id)].reverse()})),leave,pace,ids.length>1?undefined:aside(ids[0]!,chapter))
   ids.forEach((id,i)=>add(id,{walker:walkers[i]!,run:false,crew:false},stay(id,undefined,homeSpot(id))))
  }
  yield
  if(o.toLast&&o.last)together(o.toLast,last,o.last,slotStart(chapter,2)+k*8+dice('on'+chapter+k)*5,plan.cast.kind==='crew'&&k===0)
  else crew.forEach((id,n)=>{
   const d=distance(o.next,'run-'+id),leave=slotStart(chapter,2)-((d+12)/2*1.12+24)-n*2.5
   const [walker]=convoy(wayThrough([o.next,'run-'+id]),[{out:out(id),into:[anchorOf(id)]}],leave,2,aside(id,chapter))
   add(id,{walker:walker!,run:false,crew:false},stay(id,undefined,anchorOf(id)))
  })
 }
 return tracks
}
type Built={plan:Plan,work:Slow<Map<RoamId,Track>>,tracks?:Map<RoamId,Track>}
const built=new Map<number,Built>()
function chapterOf(chapter:number){
 const plan=planOf(chapter),known=built.get(chapter);if(known?.plan===plan)return known
 const next:Built={plan,work:track(plan,planOf(chapter-1),chapter)};built.set(chapter,next);if(built.size>4)built.delete(built.keys().next().value!)
 return next
}
/** Works out this chapter, or the one after it, bit by bit before anybody has to wait. */
export function* prepareRoam(seconds:number,ahead=0):Slow<void>{
 const one=chapterOf(Math.floor(seconds/chapterSeconds)+ahead)
 while(!one.tracks){const step=one.work.next();if(step.done)one.tracks=step.value;yield}
}
export function tracksOf(chapter:number){const {plan,work,...one}=chapterOf(chapter);return {plan,tracks:one.tracks??(chapterOf(chapter).tracks=finish(work))}}
