import {route} from './footpath.ts'
import {fieldSpawns} from './field-spawns.ts'
import {rim} from './basins.ts'
import {islandPaths} from './island-paths.ts'
import type {IslandId} from './islands.ts'
import {ground} from './journey.ts'
import {stroll,walkPace} from './resident-outings.ts'
import {settle} from './community.ts'
import {pond} from './waters.ts'
import type {Region} from './terrain.ts'

// Four neighbours on every travel island live by a shared clock: every two
// minutes each picks somewhere new to be. Friends meet to talk, the others
// fish, nap, read or dance as their own character likes. Nothing is stored
// or sent; both players work out the same day from the same time.
type Point={x:number,z:number}
export type Pastime='fish'|'nap'|'read'|'dance'|'drill'|'pick'|'swing'|'look'|'gaze'|'sit'|'stretch'
export type Moment={x:number,z:number,yaw:number,kind:'walk'|'talk'|'hear'|'wave'|Pastime,speed:number,friend?:number}
export const lifeCycle=120
// Favourite things, most loved first, in the order of the island's roster.
const likes:Record<Exclude<Region,'home'>,readonly (readonly Pastime[])[]>={
 lava:[['drill','look','stretch'],['drill','sit','look'],['dance','look','swing'],['sit','nap','look']],
 sky:[['pick','look','stretch'],['sit','look','nap'],['dance','look','pick'],['look','gaze','stretch']],
 ice:[['look','stretch','sit'],['fish','dance','fish'],['drill','look','sit'],['sit','read','nap']],
 amazon:[['swing','look','swing'],['pick','sit','pick'],['drill','dance','stretch'],['look','stretch','gaze']],
 deep:[['fish','look','stretch'],['dance','pick','look'],['sit','gaze','look'],['pick','nap','dance']],
 desert:[['nap','sit','look'],['pick','dance','look'],['look','dance','gaze'],['read','sit','read']],
 moon:[['gaze','pick','look'],['sit','gaze','nap'],['nap','nap','stretch'],['look','gaze','drill']],
 squirrel:[['pick','look','dance'],['pick','look','pick'],['look','dance','sit'],['sit','read','nap']]
}
const outdoorsAtNight:Partial<Record<Pastime,Pastime>>={drill:'stretch',dance:'gaze',pick:'gaze',look:'gaze',read:'sit'}
const pairings=[[[0,1],[2,3]],[[0,2],[1,3]],[[0,3],[1,2]]] as const
function mix(n:number){
 n=Math.imul(n^(n>>>15),0x2c1b3c6d);n=Math.imul(n^(n>>>12),0x297a2d39)
 return (n^(n>>>15))>>>0
}
const gap=(a:Point,b:Point)=>Math.hypot(a.x-b.x,a.z-b.z)
type Plan={at:Point,yaw:number,kind:'meet'|Pastime,friend?:number}

function village(id:IslandId&Exclude<Region,'home'>,seed:number){
 const {residents}=settle(id,seed),paths=islandPaths(id,seed),beasts=fieldSpawns(id,seed),salt=mix(seed*31+id.length*977+id.charCodeAt(0))
 const dry=(x:number,z:number)=>paths.clear(x,z)
 const open=(p:Point,r=1)=>dry(p.x,p.z)&&[0,1,2,3,4,5,6,7].every(k=>dry(p.x+r*Math.cos(k*Math.PI/4),p.z+r*Math.sin(k*Math.PI/4)))
 const wild=(p:Point)=>beasts.some(b=>gap(b,p)<5.5)
 const homes=residents.map((r,i)=>paths.stops.find(s=>s.key===`resident${i}`)?.goal??{x:r.x,z:r.z+1.35})
 const centre={x:homes.reduce((s,p)=>s+p.x,0)/homes.length,z:homes.reduce((s,p)=>s+p.z,0)/homes.length}
 const reach=new Map<string,Point[]>()
 // Walks are found once, when somebody first needs them.
 function way(a:Point,b:Point){
  if(gap(a,b)<.05)return [a]
  const key=[a.x,a.z,b.x,b.z].map(v=>v.toFixed(2)).join()
  let path=reach.get(key)
  if(!path){const legs=route(a,b,dry);path=legs.length?[a,...legs]:[];reach.set(key,path)}
  return path
 }
 // Places worth going to: level clearings between and around the houses.
 const spots:Point[]=[]
 for(let i=0;i<520&&spots.length<9;i++){
  const near=homes[i%homes.length]!,a=i*2.4+salt%7,r=2.6+8.5*((i*37%101)/101)
  const p={x:(near.x*2+centre.x)/3+r*Math.cos(a),z:(near.z*2+centre.z)/3+r*Math.sin(a)}
  const y=ground(id,seed,p.x,p.z)
  if(y===null||id!=='deep'&&y<.12||spots.some(q=>gap(p,q)<4.2)||homes.some(q=>gap(p,q)<2.6)||wild(p)||!open(p,1.25))continue
  if(Math.abs((ground(id,seed,p.x+.9,p.z)??9)-y)>.4||Math.abs((ground(id,seed,p.x,p.z+.9)??9)-y)>.4)continue
  if(!spots.length?homes.some(h=>!way(h,p).length):!way(spots[0]!,p).length)continue
  spots.push(p)
 }
 // One place on the bank for whoever brought a rod.
 const water=pond(id)
 // (the ice fjord's basin is cut off, so its anglers drill a hole instead)
 const bank=water&&id!=='ice'&&spots.length?Array.from({length:24},(_,i)=>{
  const a=i*Math.PI/12,r=rim(water,a)
  return {x:water.x+Math.sin(a)*(r+.95)*water.stretch,z:water.z+Math.cos(a)*(r+.95)}
 }).filter(p=>dry(p.x,p.z)&&!wild(p)).sort((a,b)=>gap(a,centre)-gap(b,centre)).slice(0,5).find(p=>gap(p,centre)<78&&way(spots[0]!,p).length):undefined
 const favourites=likes[id]
 const plans=new Map<number,Plan[]>()
 function plan(cycle:number):Plan[]{
  const known=plans.get(cycle)
  if(known)return known
  const roll=mix(cycle*7919+salt),order=spots.map((_,i)=>i).sort((a,b)=>mix(roll+a*131)-mix(roll+b*131))
  const result:Plan[]=homes.map((p,i)=>({at:p,yaw:0,kind:favourites[i]![2]!}))
  if(spots.length>=4){
   // Two pairs, one pair and two loners, or everybody for themselves.
   const pairs=pairings[roll%3]!,meeting=[2,1,1,2,0,1][(roll>>>4)%6]!,lead=(roll>>>8)%2
   let take=0
   for(let k=0;k<2;k++){
    const pair=pairs[(k+lead)%2]!
    if(k<meeting){
     const c=spots[order[take++]!]!,turn=(roll>>>(10+k*3))%6*Math.PI/6,dx=.86*Math.cos(turn),dz=.86*Math.sin(turn)
     for(const [side,i] of pair.entries()){
      const s=side?1:-1
      result[i]={at:{x:c.x+s*dx,z:c.z+s*dz},yaw:Math.atan2(-s*dx,-s*dz),kind:'meet',friend:pair[1-side]!}
     }
    }else for(const i of pair){
     // Now and then anybody feels like fishing.
     const kind=mix(roll+i*17)%5?favourites[i]![mix(roll+i*53)%3]!:'fish'
     if(kind==='fish'&&bank&&!result.some(p=>p.at===bank))result[i]={at:bank,yaw:Math.atan2(water!.x-bank.x,water!.z-bank.z),kind}
     else{const at=spots[order[take++]!]!;result[i]={at,yaw:mix(roll+i)%628/100,kind:kind==='fish'&&id!=='ice'?'look':kind}}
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
  const pace=Math.max(walkPace*.85,total/48),go=1.5+i*1.1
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
 return {life,talks,spots,bank,homes,clear:dry,back:(a:Point,b:Point)=>route(a,b,dry)}
}
const cache=new Map<string,ReturnType<typeof village>>()
export function islandLife(id:Exclude<Region,'home'>,seed:number){
 const key=id+'/'+seed
 let here=cache.get(key)
 if(!here){if(cache.size>12)cache.clear();here=village(id,seed);cache.set(key,here)}
 return here
}
