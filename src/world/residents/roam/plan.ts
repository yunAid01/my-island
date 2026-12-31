import {allPlaces,castOf,chapterSeconds,crew,dice,isHill,neighbourIds,roomAt,slots,welcome,type Cast,type Group,type PlaceId,type RoamId} from './cast.ts'
import {isSoak} from './places.ts'
import {distance} from './ways.ts'

// Where every circle of a chapter goes: first, then, and where it ends up.
export type Leg={via:readonly string[],run:boolean}
export type Outing={group:Group,first:PlaceId,next:PlaceId,last?:PlaceId,order:readonly RoamId[],toNext:Leg,toLast?:Leg}
export type Plan={cast:Cast,outings:readonly Outing[]}
export const homeNode=(id:RoamId)=>{const i=(neighbourIds as readonly string[]).indexOf(id);return i<0?'stalls':'porch'+i}
export const isCrew=(id:RoamId):id is typeof crew[number]=>(crew as readonly string[]).includes(id)
/** Where somebody has been standing since the chapter before. */
export function origin(id:RoamId,chapter:number):string{
 if(castOf(chapter).visits.has(id))return homeNode(id)
 return castOf(chapter-1).groups.find(g=>g.members.includes(id))!.last??'run-'+id
}
const everybody=(g:Group):readonly RoamId[]=>[...g.members,...g.guests]
const low=['farm','lake','meadow','street','pond','brook','stage','exchange','orchard','breakfast','plaza','main','west','east','gate','sunset','sparkle'] as const
// A lap on the way: past one more place, so that the run is worth its name.
function lap(from:string,to:string,seed:string):readonly string[]{
 const over=(id:string)=>distance(from,id)+distance(id,to)
 return low.filter(id=>id!==from&&id!==to&&over(id)<430).map(id=>({id,r:Math.abs(over(id)-320)+dice(seed+id)*110})).sort((a,b)=>a.r-b.r).slice(0,1).map(v=>v.id)
}
const plans=new Map<string,Plan>()
export function planOf(chapter:number,key=chapter+'/'+castOf(chapter).kind):Plan{
 const cast=castOf(chapter),known=plans.get(key)
 if(known?.cast===cast)return known
 const seed='way/'+chapter,taken=new Set<PlaceId>()
 for(const {last} of [...castOf(chapter-1).groups,...cast.groups])if(last)taken.add(last)
 const pick=(name:string,all:readonly RoamId[],cost:(p:PlaceId)=>number)=>{
  const best=allPlaces.filter(p=>!taken.has(p)&&all.length<=roomAt(p)&&welcome(p,all)).map(p=>({p,r:dice(seed+name+p)*150+cost(p)-(isSoak(p)?75:0)})).sort((a,b)=>a.r-b.r)[0]!.p
  taken.add(best);return best
 }
 const far=(d:number,limit:number)=>d>limit?1e4+d:d*.35
 const outings=cast.groups.map((group,k):Outing=>{
  const all=everybody(group),toHill=!group.last,crewRun=cast.kind==='crew'&&k===0
  const first=pick('/first/'+k,all,p=>Math.max(...all.map(id=>far(distance(origin(id,chapter),p),!cast.visits.has(id)?360:homeNode(id)==='stalls'?345:260))))
  const next=pick('/next/'+k,all,p=>{
   const on=group.last?far(distance(p,group.last),340):Math.max(...crew.map(id=>far(distance(p,'run-'+id),190)))
   const home=Math.max(0,...group.guests.map(id=>far(distance(p,homeNode(id)),homeNode(id)==='stalls'?265:215)))
   return Math.abs(distance(first,p)-120)*.6+far(distance(first,p),350)+on+home+(toHill&&!isHill(p)?400:0)+(crewRun&&isHill(p)?400:0)
  })
  const dash=(name:string,a:string,b:string)=>!all.includes('hyerin')&&distance(a,b)<230&&dice(seed+name+k)<.22
  const order=all.map(id=>({id,d:distance(origin(id,chapter),first)+dice(seed+origin(id,chapter))*3+dice(seed+id)*.1})).sort((a,b)=>a.d-b.d).map(v=>v.id)
  const last=group.last
  return {group,first,next,last,order,toNext:{via:[first,next],run:dash('/dash/',first,next)},
   toLast:last&&(crewRun?{via:[next,...lap(next,last,seed+'/lap/'),last],run:true}:{via:[next,last],run:dash('/sprint/',next,last)})}
 })
 const plan={cast,outings};plans.set(key,plan);if(plans.size>12)plans.delete(plans.keys().next().value!)
 return plan
}
export const slotStart=(chapter:number,slot:number)=>chapter*chapterSeconds+slots[slot]!
