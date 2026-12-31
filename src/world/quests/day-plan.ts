import type {Pastime} from './island-life-data.ts'
import {outdoorsAtNight} from './island-life-data.ts'
import {stroll,walkPace} from '../residents/life/resident-outings.ts'

// One group of neighbours living by the shared clock. Where they can go is
// worked out elsewhere; this only says who is where, doing what, and when.
export type Point={x:number,z:number}
export type Moment={x:number,z:number,yaw:number,kind:'walk'|'talk'|'hear'|'wave'|Pastime,speed:number,friend?:number}
export const lifeCycle=120
export function mix(n:number){
 n=Math.imul(n^(n>>>15),0x2c1b3c6d);n=Math.imul(n^(n>>>12),0x297a2d39)
 return (n^(n>>>15))>>>0
}
export const gap=(a:Point,b:Point)=>Math.hypot(a.x-b.x,a.z-b.z)
type Plan={at:Point,yaw:number,kind:'meet'|Pastime,friend?:number}
export type Group={
 salt:number,homes:readonly Point[],spots:readonly Point[],way:(a:Point,b:Point)=>Point[],
 favourites:readonly (readonly Pastime[])[],matches:readonly (readonly (readonly [number,number])[])[],meetings:readonly number[],
 // A place on the bank for a rod, and whether a hole in the ice will do.
 bank?:Point&{yaw:number},drills?:boolean
 // The places each of them cares to go to. Homes lie far apart, so everybody
 // keeps to their own part of the island and meets the others halfway.
 rounds?:readonly (readonly number[])[]
}
export function timetable({salt,homes,spots,way,favourites,matches,meetings,bank,drills,rounds}:Group){
 const plans=new Map<number,Plan[]>()
 // Only days on which at least one pair has a place in common, if there are any.
 const near=rounds?matches.filter(set=>set.some(([a,b])=>rounds[a]!.some(k=>k>=0&&rounds[b]!.includes(k)))):matches,sets=near.length?near:matches
 function plan(cycle:number):Plan[]{
  const known=plans.get(cycle)
  if(known)return known
  const roll=mix(cycle*7919+salt),order=spots.map((_,i)=>i).sort((a,b)=>mix(roll+a*131)-mix(roll+b*131))
  const result:Plan[]=homes.map((p,i)=>({at:p,yaw:0,kind:favourites[i]![2]!}))
  if(spots.length>=4){
   // Some pairs meet, the others keep to themselves.
   const pairs=sets[roll%sets.length]!,meeting=meetings[(roll>>>4)%6]!,lead=(roll>>>8)%pairs.length
   let met=0
   const taken=new Set<number>(),knows=(i:number,k:number)=>!rounds||rounds[i]!.includes(k)
   const pick=(...who:number[])=>{
    const k=order.find(k=>!taken.has(k)&&who.every(i=>knows(i,k)))
    if(k!==undefined)taken.add(k)
    return k===undefined?undefined:spots[k]!
   }
   for(let k=0;k<pairs.length;k++){
    const pair=pairs[(k+lead)%pairs.length]!
    // Neighbours too far apart to meet leave the meeting to the next pair.
    const c=(rounds?met:k)<meeting?pick(...pair):undefined
    if(c){
     met++
     const turn=(roll>>>(10+k*3))%6*Math.PI/6,dx=.86*Math.cos(turn),dz=.86*Math.sin(turn)
     for(const [side,i] of pair.entries()){
      const s=side?1:-1
      result[i]={at:{x:c.x+s*dx,z:c.z+s*dz},yaw:Math.atan2(-s*dx,-s*dz),kind:'meet',friend:pair[1-side]!}
     }
    }else for(const i of pair){
     // Now and then anybody feels like fishing.
     const kind=mix(roll+i*17)%5?favourites[i]![mix(roll+i*53)%3]!:'fish'
     if(kind==='fish'&&bank&&(!rounds||rounds[i]!.includes(-1))&&!result.some(p=>p.at===bank))result[i]={at:bank,yaw:bank.yaw,kind}
     else{const at=pick(i)??homes[i]!;result[i]={at,yaw:mix(roll+i)%628/100,kind:kind==='fish'&&!drills?'look':kind}}
    }
   }
  }
  if(plans.size>8)plans.clear()
  plans.set(cycle,result)
  return result
 }
 function trip(i:number,cycle:number){
  const from=plan(cycle-1)[i]!.at,to=plan(cycle)[i]!
  let path=way(from,to.at)
  // The clearing is always joined to the others, even if this exact step is not.
  if(!path.length&&spots.length){const a=way(from,spots[0]!),b=way(spots[0]!,to.at);path=a.length&&b.length?[...a,...b.slice(1)]:[to.at]}
  if(!path.length)path=[to.at]
  let total=0
  for(let k=1;k<path.length;k++)total+=gap(path[k-1]!,path[k]!)
  // Far friends set out at a brisker pace, never slower than a stroll.
  const pace=Math.max(walkPace*.85,total/(rounds?85:48)),go=1.5+i*1.1
  return {path,total,go,arrive:go+total/pace,plan:to}
 }
 const trips=new Map<string,ReturnType<typeof trip>>()
 function journey(i:number,cycle:number){
  const key=i+'/'+cycle
  let t=trips.get(key)
  if(!t){if(trips.size>40)trips.clear();t=trip(i,cycle);trips.set(key,t)}
  return t
 }
 const windowOf=(i:number,j:number,cycle:number)=>({from:Math.max(journey(i,cycle).arrive,journey(j,cycle).arrive)+1,to:lifeCycle-7})
 function life(i:number,seconds:number,night=false):Moment{
  const cycle=Math.floor(seconds/lifeCycle),t=seconds-cycle*lifeCycle,{path,total,go,arrive,plan:p}=journey(i,cycle)
  if(t<go){const before=plan(cycle-1)[i]!;return {...path[0]!,yaw:before.yaw,kind:total>.1?'wave':'stretch',speed:0}}
  if(t<arrive&&total>.1){
   const {at,pace}=stroll((t-go)/(arrive-go))
   let d=at*total
   for(let k=1;k<path.length;k++){
    const a=path[k-1]!,b=path[k]!,l=gap(a,b)
    if(d<=l||k===path.length-1){const u=l?Math.min(1,d/l):1;return {x:a.x+(b.x-a.x)*u,z:a.z+(b.z-a.z)*u,yaw:Math.atan2(b.x-a.x,b.z-a.z),kind:'walk',speed:pace}}
    d-=l
   }
  }
  if(p.kind==='meet'){
   const {from,to}=windowOf(i,p.friend!,cycle)
   return {...p.at,yaw:p.yaw,friend:p.friend,speed:0,kind:t<from-4?'look':t<from||t>=to?'wave':(Math.floor((t-from)/4.2)%2===0)===(i<p.friend!)?'talk':'hear'}
  }
  return {...p.at,yaw:p.yaw,speed:0,kind:t>lifeCycle-6?'stretch':night?outdoorsAtNight[p.kind]??p.kind:p.kind}
 }
 // Who is standing together talking right now.
 function talks(seconds:number){
  const cycle=Math.floor(seconds/lifeCycle),t=seconds-cycle*lifeCycle
  return plan(cycle).flatMap((p,i)=>{
   if(p.kind!=='meet'||i>p.friend!)return []
   const {from,to}=windowOf(i,p.friend!,cycle),q=plan(cycle)[p.friend!]!
   return t>=from&&t<to?[{members:[i,p.friend!] as const,x:(p.at.x+q.at.x)/2,z:(p.at.z+q.at.z)/2,cycle}]:[]
  })
 }
 return {life,talks}
}
