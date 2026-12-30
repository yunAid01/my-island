import * as T from 'three'
import {walkingGround} from '../../world/travel/journey.ts'
import {ashore,waitingAt,onFrontPier,passengerOf,portNames,shipClock,waitingPet,waitingSeat} from '../../world/cruise/ports.ts'
import {aboard,callAt,petSeat,riderSeat,shipAt,type Place,type Port} from '../../world/cruise/timetable.ts'
import {islandView,type Look} from './island-view.ts'
import {viewChoice} from './view-choice.ts'
import {quayView} from './quay-view.ts'
import {fitPet,minibus,type Passenger} from '../island-wide/passengers.ts'
import type {trainRide} from '../island-wide/ride.ts'

type Train=ReturnType<typeof trainRide>
type Trip=Parameters<Train['carry']>[0]
type Teams=Parameters<Train['pets']>[0]
const level=new T.Quaternion(),hip=.4,petSize=.8
// Round the island by ship. Like the train, everyone has a place of their own
// by role and the shared clock says where the ship is, so friends sit together
// without a word to the server. Whoever comes too early waits on the pier.
export function cruiseRide(notice:(text:string)=>void){
 let on:number|Port|undefined,left:Port|undefined,told='',mine=(_:number)=>true,role=0,live=false
 const view=quayView(),shore=islandView(),choice=viewChoice(),last=new T.Vector3(),now=()=>shipClock()??0,owner=(i:number)=>live?role:i
 const place=(q:{x:number,y:number,z:number,yaw:number},who:number,ship:number|Port):Place=>typeof ship==='string'?waitingSeat(ship,who):aboard(ship,now(),{...q,y:q.y-hip})
 function sit(actor:Passenger,who:number,ship:number|Port,t:number){
  const p=place(riderSeat(who),who,ship);actor.ridePose(t,level)
  actor.root.position.set(p.x,p.y,p.z);actor.root.rotation.set(0,p.yaw,0)
 }
 // Friends: their own pose tells whether they wait, sail, or ride something else.
 const seats=new Map<number,number|Port>(),before={...minibus}
 minibus.seat=(actor,who,t)=>{
  const p=actor.root.position,ship=waitingAt(p)??passengerOf(p,now())
  if(ship===undefined){seats.delete(who);return before.seat?.(actor,who,t)??false}
  seats.set(who,ship);sit(actor,who,ship,t);return true
 }
 const petPlace=(who:number,index:number,ship:number|Port)=>typeof ship==='string'?waitingPet(ship,who,index):aboard(ship,now(),petSeat(who,index))
 minibus.pet=(who,index)=>{const ship=seats.get(who);return ship===undefined?before.pet?.(who,index):petPlace(who,index,ship)}
 function land(port:Port){left=port;on=undefined;notice(portNames[port]+'에 내렸어!')}
 // Straight aboard if a ship lies there, otherwise to the bench.
 function go(port:Port,prepare:()=>void){
  prepare();const {ship,wait}=callAt(port,now());on=wait>0?port:ship;last.set(NaN,0,0);told=wait>0?'':port
  notice(wait>0?'배가 '+Math.ceil(wait)+'초 뒤에 들어와. 바다 보며 기다리자!':'유람선에 탔어! 곧 출발해. 다음은 '+portNames[port==='hill'?'front':'hill']+'야.')
 }
 return {
  frame:(lens:T.Camera,look:Look={yaw:0,pitch:0})=>{
   if(shipClock()===undefined)return
   if(on===undefined||on==='front')view(lens,last,on==='front',now())
   const ship=typeof on==='number'?shipAt(on,now()):undefined
   choice.show(!!ship);shore(lens,last,ship,now(),look,choice.outside())
  },
  riding:()=>on!==undefined,
  /** From the terminal: straight aboard, or to the bench until the next ship. */
  embark(prepare:()=>void){
   if(shipClock()!==undefined)go('hill',prepare)
  },
  nearby(x:number,z:number,prepare:()=>void){
   if(shipClock()===undefined)return undefined
   if(typeof on==='string'){const port=on;return {label:'그만 기다리기 · 약 '+Math.ceil(callAt(port,now()).wait)+'초',run:()=>land(port)}}
   if(on!==undefined){
    const at=shipAt(on,now()),name=portNames[at.port??at.next],ship=on
    if(at.port)return {label:name+'에 내리기',run:()=>{const p=shipAt(ship,now()).port;if(p)land(p)}}
    return {label:'다음은 '+name,run:()=>notice(name+'까지 '+Math.ceil(at.left)+'초 남았어. 바다 구경하자!')}
   }
   if(!onFrontPier(x,z))return undefined
   const {wait}=callAt('front',now())
   return {label:wait>0?'유람선 기다리기 · 약 '+Math.ceil(wait)+'초':'유람선 타기',run:()=>go('front',prepare)}
  },
  carry({players,active,role:r,live:l,free,t}:Trip){
   role=r;live=l;mine=i=>i===active||!l
   const me=players[active]!.root.position
   if(on!==undefined&&(!free||Math.hypot(me.x-last.x,me.z-last.z)>2.5)){
    on=undefined;const y=free?null:walkingGround('home',0,me.x,me.z);if(y!==null)me.y=y
   }
   if(typeof on==='string'){const c=callAt(on,now());if(c.wait<=0){told=on;on=c.ship;notice('배가 들어왔어! 유람선에 탔어.')}}
   if(typeof on==='number'){
    const port=shipAt(on,now()).port??''
    if(port&&port!==told)notice(port==='front'?portNames.front+'에 도착! 여기서 내려도 되고, 그대로 한 바퀴 돌아도 돼.':portNames.hill+'에 도착! 한 바퀴 다 돌았어. 더 타도 좋아.')
    told=port||'sea'
   }
   players.forEach((actor,i)=>{
    if(!mine(i))return
    if(left!==undefined){const p=ashore(left,owner(i));actor.root.position.set(p.x,walkingGround('home',0,p.x,p.z)??me.y,p.z);actor.root.rotation.set(0,p.yaw,0)}
    if(on!==undefined)sit(actor,owner(i),on,t)
   })
   left=undefined;last.copy(me)
   if(on!==undefined)document.getElementById('game')?.classList.add('railRide')
  },
  pets(teams:Teams,t:number,dt:number,away:Parameters<Train['pets']>[3]){
   const party=new Set<T.Object3D>(),ship=on
   if(ship!==undefined)teams.forEach((team,i)=>{if(mine(i))team.pets.forEach((pet,k)=>{
    if(away(pet.root))return
    const p=petPlace(owner(i),k,ship);fitPet(pet.root,petSize);pet.root.position.set(p.x,p.y,p.z);pet.root.rotation.set(0,p.yaw,0);pet.move(t+k*.68,0,dt);party.add(pet.root)
   })})
   return (root:Parameters<typeof away>[0])=>party.has(root)||away(root)
  }
 }
}
