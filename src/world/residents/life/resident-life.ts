import {ground} from '../../travel/journey.ts'
import {along,excursionPass,gap,pass,teaSeats,teaTable,type Path,type Point} from './resident-ground.ts'
export {excursionPass,returnToLife,teaBlocked,teaSeats,teaTable} from './resident-ground.ts'
import {lanes,walkAt} from './neighbor-walk.ts'
import {route} from '../../land/footpath.ts'
import {journey,porches,waysHome,type Journey} from './resident-journeys.ts'
import {cycles,cycleSeconds,meetings,outing,runPace,stroll,trips,walkPace,type Outing,type Place,type Spot} from './resident-outings.ts'

export type Hobby='photo'|'journal'|'inspect'|'pet-talk'
export const isHobby=(kind:string|undefined):kind is Hobby=>kind==='photo'||kind==='journal'||kind==='inspect'||kind==='pet-talk'
type Kind='walk'|'idle'|'tea'|'chat'|'laugh'|'listen'|'wave'|'observe'|'stretch'|'talk'|'hear'|'rest'|'nap'|'run'|'fish'|'swim'|Hobby
// Two interests for each resident, selected by the same excursion choice.
// Never move to a new collision footprint just to play a hobby animation.
const hobbies:readonly (readonly [Hobby,Hobby])[]=[
 ['photo','journal'],['journal','inspect'],['journal','photo'],
 ['inspect','journal'],['pet-talk','photo']
]
const paths=teaSeats.map((seat,i)=>{
 const start=walkAt(lanes[i]!,0)
 const points=[start,...route(start,seat,(x,z)=>pass(x,z)&&teaSeats.every((p,j)=>j===i||Math.hypot(x-p.x,z-p.z)>1.1))]
 const lengths=points.slice(1).map((p,j)=>gap(p,points[j]!))
 return {points,lengths,total:lengths.reduce((a,b)=>a+b,0)}
})
// Two authored garden excursions per resident. Routes are resolved once, not on
// every animation frame; every client walks the same safe path at the same time.
const excursions=[
 [{x:-13.6,z:-2.6},{x:-13,z:1.4}],
 [{x:10.8,z:.8},{x:4.2,z:5}],
 [{x:12.8,z:-5},{x:12.2,z:-1.8}],
 [{x:-9.4,z:-15.4},{x:-13.9,z:-10.4}],
 [{x:9.6,z:-16.2},{x:13.8,z:-9.2}]
] as const
const soloPaths=excursions.map((destinations,i)=>{
 const start=walkAt(lanes[i]!,0)
 return destinations.map(target=>{
  const points=[start,...route(start,target,excursionPass,.12)]
  const lengths=points.slice(1).map((p,j)=>gap(p,points[j]!))
  return {points,lengths,total:lengths.reduce((a,b)=>a+b,0)}
 })
})
function soloLife(i:number,t:number,cycle:number){
 const lane=lanes[i]!,home=walkAt(lane,0),delay=i*2,phase=t-delay
 const second=phase>=60,clock=second?phase-60:phase
 const choice=((cycle+i+Number(second))%2+2)%2,path=soloPaths[i]![choice]!
 const at=(u:number,back:boolean,kind:Kind,speed=0)=>{
  const p=along(path,u,back)
  return {...p,y:ground('home',0,p.x,p.z)??home.y,kind,speed}
 }
 // Stagger two excursions per cycle, with time for looking around, greeting,
 // stretching on the porch and a genuine return home before the next cycle.
 if(path.total>0&&clock>=4&&clock<45){
  const back=clock>=30
  if(clock<20||back){
   const u=back?(clock-30)/15:(clock-4)/16,smooth=u*u*(3-2*u)
   const speed=Math.min(1,path.total*6*u*(1-u)/(back?15:16)/1.2)
   return at(back?1-smooth:smooth,back,'walk',speed)
  }
  const kind:Kind=clock<22?'observe':clock<27?hobbies[i]![choice]!:'wave'
  return at(1,false,kind)
 }
 const kind:Kind=clock>=46&&clock<51?'stretch':clock>=1&&clock<4?'wave':'idle'
 return {...home,kind,speed:0}
}
// Outings use the same checked routes, resolved the first time a cycle needs one.
const outingPaths=new Map<string,Path>()
function pathThrough(i:number,key:string,stops:readonly Spot[]){
 const known=outingPaths.get(key)
 if(known)return known
 const points:Point[]=[walkAt(lanes[i]!,0)]
 for(const stop of stops)points.push(...route(points.at(-1)!,stop,excursionPass,.12))
 const lengths=points.slice(1).map((p,j)=>gap(p,points[j]!))
 const path={points,lengths,total:lengths.reduce((a,b)=>a+b,0)}
 outingPaths.set(key,path)
 return path
}
const setOff=(i:number)=>3+i*1.3
function journeyOf(i:number,cycle:number,plan:Extract<Outing,{at:Spot}>){
 const k=((cycle%cycles)+cycles)%cycles,path=pathThrough(i,k+'/'+i,[plan.at]),travel=path.total/walkPace,go=setOff(i)
 return {path,travel,go,arrive:go+travel,leave:cycleSeconds-2-i*.7-travel}
}
export function meetingWindow(cycle:number,pair:readonly [number,number]){
 const trips=pair.map(i=>journeyOf(i,cycle,outing(i,cycle) as Extract<Outing,{at:Spot}>))
 return {from:Math.max(...trips.map(t=>t.arrive))+1.2,to:Math.min(...trips.map(t=>t.leave))-13}
}
// A shared outing or a visit home runs on its own clock across all its cycles.
type Trip=Extract<Outing,{kind:'trip'}>
type Away=Trip|Extract<Outing,{kind:'home'}>
type Tour={path:Path,go:number,arrive:number,leave:number,out:Journey,back:Journey}
const tours=new Map<number,Tour&{start:number}>()
function tripOf(i:number,cycle:number,plan:Away):Tour{
 const start=(cycle-plan.leg)*cycleSeconds,known=tours.get(i)
 if(known?.start===start)return known
 const path=plan.kind==='home'?pathThrough(i,'home/'+i,[...waysHome[i]!,porches[i]!]):pathThrough(i,'trip/'+plan.place+'/'+i,[...plan.via,plan.at])
 // Time to spare for a train at the crossing on the way back.
 const go=setOff(i),out=journey(path,start+go),leave=cycleSeconds*plan.legs-18-i*.7-path.total/walkPace
 const tour={start,path,go,arrive:go+out.time,leave,out,back:journey(path,start+leave,true)}
 tours.set(i,tour);return tour
}
function tripWindow(cycle:number,pair:readonly [number,number]){
 const both=pair.map(i=>tripOf(i,cycle,outing(i,cycle) as Trip))
 return {from:Math.max(...both.map(b=>b.arrive))+1,to:Math.min(...both.map(b=>b.leave))-4}
}
// Who is standing together talking right now, for anyone passing by.
export type Gathering={members:readonly number[],x:number,z:number,cycle:number,place?:Place}
export function gathering(seconds:number):Gathering[]{
 const cycle=Math.floor(seconds/cycleSeconds),t=seconds-cycle*cycleSeconds
 const talks:Gathering[]=meetings[((cycle%cycles)+cycles)%cycles]!.flatMap(({pair,at})=>{
  if(outing(pair[0],cycle)?.kind!=='meet')return []
  const {from,to}=meetingWindow(cycle,pair)
  return t>=from&&t<to?[{members:pair as readonly number[],x:(at[0].x+at[1].x)/2,z:(at[0].z+at[1].z)/2,cycle}]:[]
 })
 for(const {pair,start,legs,at,place} of trips){
  const k=((cycle%cycles)+cycles)%cycles,leg=k-start
  if(leg<0||leg>=legs||outing(pair[0],cycle)?.kind!=='trip')continue
  const {from,to}=tripWindow(cycle,pair),age=leg*cycleSeconds+t
  if(age>=from&&age<to)talks.push({members:pair,x:(at[0].x+at[1].x)/2,z:(at[0].z+at[1].z)/2,cycle,place})
 }
 const seated=[0,1,2].filter(i=>['tea','chat','listen','laugh'].includes(residentLife(i,seconds).kind))
 return seated.length>1?[...talks,{members:seated,x:teaTable.x,z:teaTable.z,cycle}]:talks
}
export const talkBeat=4.2
function outingLife(i:number,t:number,cycle:number,plan:Outing){
 const home=walkAt(lanes[i]!,0)
 const at=(path:Path,u:number,back:boolean,kind:Kind,speed=0)=>{
  const p=along(path,u,back)
  return {...p,y:ground('home',0,p.x,p.z)??home.y,kind,speed}
 }
 const porch=(kind:Kind)=>({...home,kind,speed:0})
 if(plan.kind==='run'){
  const k=((cycle%cycles)+cycles)%cycles,path=pathThrough(i,k+'/'+i,[...plan.lap,walkAt(lanes[i]!,0)]),lap=path.total/runPace
  // Two laps with a breather on the porch between them.
  for(const start of [8,62])if(t>=start&&t<start+lap){
   const {at:u,pace}=stroll((t-start)/lap,.09);return at(path,u,false,'run',pace)
  }
  return porch(t<8?'stretch':t<62&&t>=8+lap&&t<14+lap?'laugh':t>=62+lap&&t<69+lap?'wave':t>54&&t<62?'stretch':'idle')
 }
 if(plan.kind==='trip'||plan.kind==='home'){
  const {path,go,arrive,leave,out,back}=tripOf(i,cycle,plan),age=plan.leg*cycleSeconds+t
  if(age<go||age>=leave+back.time)return porch('idle')
  if(age<arrive){const {u,pace}=out.at(age-go);return at(path,u,false,'walk',pace)}
  if(age>=leave){const {u,pace}=back.at(age-leave);return at(path,u,true,'walk',pace)}
  if(plan.kind==='home'){
   const beat=Math.floor((age-arrive)/16),kind:Kind=age-arrive<5||age>leave-5?'stretch':plan.night?'nap':(['observe','rest',hobbies[i]![beat&4?1:0]!,'idle'] as const)[beat%4]!
   return {...at(path,1,false,kind),yaw:0}
  }
  const {from,to}=tripWindow(cycle,trips.find(p=>p.place===plan.place)!.pair),here={x:plan.at.x,z:plan.at.z,y:ground('home',0,plan.at.x,plan.at.z)??home.y,speed:0,yaw:Math.atan2(plan.look.x-plan.at.x,plan.look.z-plan.at.z)}
  if(age<from||age>=to)return {...here,kind:'wave' as const}
  if(plan.place==='pond')return {...here,kind:'fish' as const}
  const turn=Math.floor((age-from)/talkBeat)%2===Number(i>plan.friend)?'talk' as const:'hear' as const
  if(plan.place==='picnic')return {...here,kind:turn,picnic:true}
  // Swim a while, then float side by side and chat.
  const beat=Math.floor((age-from)/21)%3
  return {...here,kind:beat?'swim' as const:turn}
 }
 const {path,travel,go,arrive,leave}=journeyOf(i,cycle,plan)
 if(t<go)return porch('idle')
 if(t<arrive){const {at:u,pace}=stroll((t-go)/travel);return at(path,u,false,'walk',pace)}
 if(t>=leave){
  if(t>=leave+travel)return porch('idle')
  const {at:u,pace}=stroll((t-leave)/travel);return at(path,1-u,true,'walk',pace)
 }
 const spot={x:plan.at.x,z:plan.at.z,y:ground('home',0,plan.at.x,plan.at.z)??home.y,speed:0}
 if(plan.kind==='rest'){
  const kind:Kind=t<arrive+2.5?'observe':t>leave-5?'stretch':plan.nap&&t>arrive+16&&t<leave-9?'nap':'rest'
  return {...spot,yaw:plan.yaw,kind}
 }
 const pair=meetings[((cycle%cycles)+cycles)%cycles]!.find(m=>m.pair.includes(i))!.pair,mate=(outing(plan.friend,cycle) as Extract<Outing,{at:Spot}>).at
 const {from,to}=meetingWindow(cycle,pair),yaw=Math.atan2(mate.x-spot.x,mate.z-spot.z)
 // After the talk each shows the friend a hobby, then they wave goodbye.
 const late=((cycle%6)+6)%6>3
 const kind:Kind=t<from||t>=leave-3?'wave':t>=to?hobbies[i]![Number(late)]!:Math.floor((t-from)/talkBeat)%2===pair.indexOf(i)?'talk':'hear'
 return {...spot,yaw,kind}
}
// Fixed paths and clocks mean every client sees the same gathering without
// networking every NPC, and motion is inexpensive after the initial route.
export function residentLife(i:number,seconds:number){
 const cycle=Math.floor(seconds/120),t=((seconds%120)+120)%120,pattern=((cycle%3)+3)%3
 const plan=outing(i,cycle)
 if(plan)return outingLife(i,t,cycle,plan)
 // Every variant returns to its starting porch at the seam, preserving
 // positions on all clients even if they join part way through the cycle.
 if(i>=3||pattern===2||[1,2].includes(i)&&outing(0,cycle)||pattern===1&&(i===2||!!outing(1,cycle)||!!outing(0,cycle))){
  return soloLife(i,t,cycle)
 }
 let point=walkAt(lanes[i]!,Math.sin(Math.PI*t/18)*lanes[i]!.period/2)
 let kind:Kind='walk',speed=point.speed
 const out=[18,23,20][i]!,arrive=[43,58,49][i]!,leave=[80,94,90][i]!,back=[108,119,118][i]!
 if(t>=out&&t<arrive||t>=leave&&t<back){
  const reverse=t>=leave,u=reverse?1-(t-leave)/(back-leave):(t-out)/(arrive-out)
  const p=along(paths[i]!,u,reverse);point={...p,y:ground('home',0,p.x,p.z)??0,speed:.75};speed=.75
 }else if(t>=arrive&&t<leave){
  const p=teaSeats[i]!,beat=Math.floor((t+cycle%7)/4),speaker=((beat%3)+3)%3
  kind=pattern===1?(beat%4===3?'laugh':beat%2===i?'chat':'listen'):beat%4===0?'tea':beat%4===3?'laugh':speaker===i?'chat':'listen'
  point={...p,y:ground('home',0,p.x,p.z)??0,yaw:Math.atan2(teaTable.x-p.x,teaTable.z-p.z),speed:0};speed=0
 }else if(t>=18&&t<out||t>=back){
  point=walkAt(lanes[i]!,0);kind='idle';speed=0
 }
 return {...point,kind,speed}
}
