import {rounds,soaks,isSoak,type RoundId,type SoakId} from './places.ts'
import {distance} from './ways.ts'
import {hillHamletMode} from '../club/hill-hamlet.ts'
import {outing,cycleSeconds} from '../life/resident-outings.ts'

// Who spends this stretch of the island clock with whom. Everything here comes
// from the number of the stretch alone, so that every client finds the same.
export type NeighbourId='kang'|'park-pup'|'min'|'hyoseon'|'hyerin'
export type HostId='chicken'|'toast'|'spoon'|'peace'
export type RoamId='beomjin'|'taeyoung'|'seoyeon'|'jinju'|'jiwon'|'yejin'|NeighbourId|HostId
export type PlaceId=RoundId|SoakId
export const neighbourIds:readonly NeighbourId[]=['kang','park-pup','min','hyoseon','hyerin']
export const hostIds:readonly HostId[]=['chicken','toast','spoon','peace']
export const crew=['beomjin','taeyoung','seoyeon'] as const
/** One chapter: three walks and three stays. The third begins with the crew's run on the hill. */
export const chapterSeconds=750,slots=[0,255,510] as const,marketCycle=100
export type Chapter='hill'|'crew'|'free'
export type Group={members:readonly RoamId[],guests:readonly RoamId[],last?:PlaceId}
export type Visit={from:number,to:number}
export type Cast={kind:Chapter,groups:readonly Group[],visits:ReadonlyMap<RoamId,Visit>}

export function dice(seed:string){
 let h=2166136261
 for(const c of seed)h=Math.imul(h^c.charCodeAt(0),16777619)
 h=Math.imul(h^h>>>15,2246822507);h=Math.imul(h^h>>>13,3266489909)
 return ((h^h>>>16)>>>0)/4294967296
}
export const shuffled=<V>(all:readonly V[],seed:string)=>all.map((v,k)=>({v,r:dice(seed+'/'+k)})).sort((a,b)=>a.r-b.r).map(({v})=>v)
export const allPlaces:readonly PlaceId[]=[...rounds.map(r=>r.id),...Object.keys(soaks) as SoakId[]]
const onHill=new Set<string>([...rounds.filter(r=>'hill' in r).map(r=>r.id),...Object.keys(soaks)])
export const isHill=(id:string)=>onHill.has(id)
export const roomAt=(id:PlaceId)=>isSoak(id)?soaks[id].seats.length:5
/** 시루 comes along everywhere but into the water. */
export const welcome=(id:PlaceId,members:readonly RoamId[])=>!isSoak(id)||members.length<=roomAt(id)&&!members.includes('hyerin')

const inside=(chapter:number,step:number):Visit=>{
 const start=chapter*chapterSeconds
 return {from:Math.ceil(start/step)*step,to:Math.floor((start+chapterSeconds)/step)*step}
}
// A neighbour may come along if nothing longer is on: awake, and on the porch at both ends.
function free(i:number,{from,to}:Visit){
 const first=from/cycleSeconds,last=to/cycleSeconds,leg=(cycle:number)=>{const plan=outing(i,cycle);return plan&&'leg' in plan?plan:undefined}
 for(let cycle=first;cycle<=last;cycle++){const plan=leg(cycle);if(plan?.kind==='home'&&plan.night)return false}
 return !leg(first)?.leg&&!leg(last)?.leg
}
const casts=new Map<number,Cast>()
export function castOf(chapter:number):Cast{
 const mode=hillHamletMode(),key=chapter*8+mode,known=casts.get(key)
 if(known)return known
 const seed='roam/'+chapter,roll=dice(seed+'/kind'),kind:Chapter=roll<.22&&mode===4?'hill':roll<.55?'crew':'free'
 const visits=new Map<RoamId,Visit>(),day=inside(chapter,cycleSeconds),market=inside(chapter,marketCycle)
 const come=shuffled(neighbourIds.filter((_,i)=>free(i,day)),seed+'/come').slice(0,1+Math.floor(dice(seed+'/many')*2.6))
 const stall=dice(seed+'/market'),hosts=stall<.4?hostIds.slice(0,2):stall<.8?hostIds.slice(2):[]
 for(const id of come)visits.set(id,day)
 for(const id of hosts)visits.set(id,market)
 // The people who live by the clock first, then their guests of the day.
 const circle:RoamId[][]=[],guests:RoamId[][]=[]
 const open=(...members:RoamId[])=>{circle.push(members);guests.push([])}
 if(kind==='free'){
  const four=shuffled([...crew,'jinju'] as RoamId[],seed+'/four')
  if(dice(seed+'/split')<.65){open(...four.slice(0,2));open(...four.slice(2))}else open(...four)
 }else if(kind==='hill'){open(...shuffled(crew,seed+'/crew'));open('jinju')}else open(...shuffled([...crew,'jinju'] as RoamId[],seed+'/crew'))
 if(circle.at(-1)!.length<4&&(dice(seed+'/couple')<.45&&kind==='free'||kind==='hill'))circle.at(-1)!.push('jiwon','yejin');else open('jiwon','yejin')
 const parties:RoamId[][]=shuffled([...come.map(id=>[id]),...hosts.length?[[...hosts]]:[]],seed+'/parties')
 for(const party of parties){
  // Whoever has the least company gets the next guest; the runners on the hill stay three.
  const fits=circle.map((_,k)=>k).filter(k=>!(kind==='hill'&&k===0)&&circle[k]!.length+guests[k]!.length+party.length<=5)
  const lonely=(k:number)=>circle[k]!.filter(id=>id!=='jiwon'&&id!=='yejin').length+guests[k]!.length
  // With both players out, nobody should be waiting there for a couple who are not coming.
  const single=parties.length===1&&party.length===1,k=fits.filter(k=>!single||lonely(k)>0).sort((a,b)=>lonely(a)-lonely(b)||a-b)[0]
  if(k===undefined)for(const id of party)visits.delete(id);else guests[k]!.push(...party)
 }
 const taken=new Set<PlaceId>(),groups=circle.map((members,k):Group=>{
  if(kind==='hill'&&k===0)return {members,guests:[]}
  const pick=allPlaces.filter(p=>!taken.has(p)&&welcome(p,members)&&(!(kind==='crew'&&k===0)||!isHill(p)))
   .map(p=>({p,r:dice(seed+'/last/'+k+'/'+p)*230+distance('plaza',p)*(isSoak(p)?.2:.55)})).sort((a,b)=>a.r-b.r)[0]!.p
  taken.add(pick);return {members,guests:guests[k]!,last:pick}
 })
 const cast={kind,groups,visits};casts.set(key,cast);if(casts.size>12)casts.delete(casts.keys().next().value!)
 return cast
}
/** The chapters in which this neighbour or host is out with others. */
export function visiting(id:RoamId,seconds:number){
 if(!hillHamletMode())return
 const visit=castOf(Math.floor(seconds/chapterSeconds)).visits.get(id)
 return visit&&seconds>=visit.from&&seconds<visit.to?visit:undefined
}
