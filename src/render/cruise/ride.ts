import * as T from 'three'
import {walkingGround} from '../../world/travel/journey.ts'
import {ashore,waitingAt,onFrontPier,passengerOf,portNames,shipClock,waitingPet,waitingSeat} from '../../world/cruise/ports.ts'
import {aboard,callAt,petSeat,riderSeat,shipAt,type Place,type Port} from '../../world/cruise/timetable.ts'
import type {Deck} from '../../world/cruise/deck-pose.ts'
import {peerMotion} from '../../world/social/peer-motion.ts'
import {ship} from '../../world/cruise/route.ts'
import {islandView,type Look} from './island-view.ts'
import {viewChoice} from './view-choice.ts'
import {quayView} from './quay-view.ts'
import {onFoot} from './on-foot.ts'
import {strollers} from './strollers.ts'
import {fitPet,minibus,type Passenger} from '../island-wide/passengers.ts'
import type {trainRide} from '../island-wide/ride.ts'

type Train=ReturnType<typeof trainRide>
type Trip=Parameters<Train['carry']>[0]
type Teams=Parameters<Train['pets']>[0]
const hip=.4,petSize=.8
// Round the island by ship. Like the train, everyone has a place of their own
// by role and the shared clock says where the ship is. Whoever comes too early
// waits at the harbour. Everyone may get up and walk about; friends then hear
// where on the deck they are, so nobody slides as the ship turns.
export function cruiseRide(notice:(text:string)=>void){
 let on:number|Port|undefined,left:Port|undefined,told='',mine=(_:number)=>true,role=0,live=false,me=0,lens:T.Camera|undefined
 const view=quayView(),shore=islandView(),choice=viewChoice(),last=new T.Vector3(),now=()=>shipClock()??0,owner=(i:number)=>live?role:i
 const crowd=strollers(now),feet=onFoot(crowd,now)
 const place=(who:number,at:number|Port):Place=>{if(typeof at==='string')return waitingSeat(at,who);const q=riderSeat(who);return aboard(at,now(),{...q,y:q.y-hip})}
 function sit(actor:Passenger,who:number,at:number|Port,t:number){
  const p=place(who,at);actor.restPose(t)
  actor.root.position.set(p.x,p.y,p.z);actor.root.rotation.set(0,p.yaw,0)
  crowd.rest(who,typeof at==='number'?at:'pier')
 }
 // Friends: their own pose tells whether they wait, sail, or ride something else.
 const seats=new Map<number,number|Port|'pier'>(),motions=new Map<number,{deck:Deck,pose:{x:number,z:number,yaw:number,rail:true},move:ReturnType<typeof peerMotion>}>(),before={...minibus}
 minibus.seat=(actor,who,t)=>{
  const p=actor.root.position,deck=actor.root.userData.deck as Deck|undefined
  if(deck){
   // On a pier the pose itself says it all; on board only the place on deck does.
   if(deck[3]<0){motions.delete(who);seats.set(who,'pier');crowd.walk(who,'pier',p);return true}
   const [x,z,yaw,i]=deck,known=motions.get(who),m=known??{deck,pose:{x,z,yaw,rail:true},move:peerMotion()}
   if(known&&known.deck!==deck){known.deck=deck;known.pose={x,z,yaw,rail:true}}else if(!known)motions.set(who,m)
   const q=m.move(m.pose,t),w=aboard(i,now(),{x:q.x,y:ship.deck,z:q.z,yaw:q.yaw})
   p.set(w.x,w.y,w.z);actor.root.rotation.set(0,w.yaw,0);actor.root.userData.stride=q.step
   seats.set(who,i);crowd.walk(who,i,{x:q.x,y:ship.deck,z:q.z});return true
  }
  motions.delete(who)
  const at=waitingAt(p)??passengerOf(p,now())
  if(at===undefined){seats.delete(who);crowd.gone(who);return before.seat?.(actor,who,t)??false}
  seats.set(who,at);sit(actor,who,at,t);return true
 }
 const bench=(who:number,index:number,at:number|Port|'pier'):Place=>typeof at==='number'?petSeat(who,index):waitingPet(at==='pier'?'hill':at,who,index)
 const petPlace=(who:number,index:number,at:number|Port|'pier')=>crowd.pet(who,index,bench(who,index,at))??(typeof at==='number'?aboard(at,now(),bench(who,index,at)):bench(who,index,at))
 minibus.pet=(who,index)=>{const at=on!==undefined&&who===(live?role:me)?on:seats.get(who);return at===undefined?before.pet?.(who,index):petPlace(who,index,at)}
 function off(){on=undefined;feet.stop();for(const who of live?[role]:[0,1])crowd.gone(who)}
 function land(port:Port){left=port;off();notice(portNames[port]+'에 내렸어!')}
 const next=(port:Port)=>portNames[port==='hill'?'front':'hill']
 // Straight aboard if a ship lies there, otherwise to the bench.
 function go(port:Port,prepare:()=>void){
  prepare();const {ship:i,wait}=callAt(port,now());off();on=wait>0?port:i;last.set(NaN,0,0);told=wait>0?'':port
  notice(wait>0?'배가 '+Math.ceil(wait)+'초 뒤에 들어와. 걸어 다니며 기다려도 돼!':'유람선에 탔어! 갑판을 걸어 다녀도 돼. 다음은 '+next(port)+'야.')
 }
 const embarked=(port:Port)=>(i:number)=>{told=port;on=i;notice('유람선에 탔어! 갑판을 걸어 다녀도 돼. 다음은 '+next(port)+'야.')}
 const cast=(port:Port)=>feet.board(port,owner(me),embarked(port))
 const sitDown={label:'의자에 앉기',run:()=>feet.stop()}
 return {
  frame:(camera:T.Camera,look:Look={yaw:0,pitch:0})=>{
   if(shipClock()===undefined)return
   lens=camera
   if(on===undefined||on==='front')view(camera,last,on==='front'&&!feet.at(),now())
   const vessel=typeof on==='number'?shipAt(on,now()):undefined
   choice.show(!!vessel);shore(camera,last,vessel,now(),look,choice.outside(),feet.at())
  },
  riding:()=>on!==undefined,
  /** The keys move whoever waits or sails here, not on the island. */
  steer(x:number,z:number){if(on===undefined)return {x,z};feet.push(x,z);return {x:0,z:0}},
  /** Metres walked in the last frame, for the legs. */
  stride:feet.stride,
  /** What friends hear of somebody on foot. */
  deck:():Deck|undefined=>on===undefined?undefined:feet.packet(on),
  /** From the terminal: straight aboard, or to the bench until the next ship. */
  embark(prepare:()=>void){
   if(shipClock()!==undefined)go('hill',prepare)
  },
  nearby(x:number,z:number,prepare:()=>void){
   if(shipClock()===undefined)return undefined
   if(feet.boarding())return undefined
   if(typeof on==='string'){
    const port=on,{wait,left}=callAt(port,now())
    if(wait<=0)return {label:'유람선 타기 · '+Math.ceil(left)+'초 뒤 출발',run:()=>{if(!cast(port))notice('이 배는 곧 떠나. 다음 배를 타자!')}}
    if(feet.byChair(owner(me),port))return sitDown
    return {label:'그만 기다리기 · 약 '+Math.ceil(wait)+'초',run:()=>land(port)}
   }
   if(on!==undefined){
    const at=shipAt(on,now()),name=portNames[at.port??at.next],i=on
    if(at.port)return {label:name+'에 내리기',run:()=>{const p=shipAt(i,now()).port;if(p)land(p)}}
    if(feet.byChair(owner(me),i))return sitDown
    return {label:'다음은 '+name,run:()=>notice(name+'까지 '+Math.ceil(at.left)+'초 남았어. 바다 구경하자!')}
   }
   if(!onFrontPier(x,z))return undefined
   const {wait}=callAt('front',now())
   return {label:wait>0?'유람선 기다리기 · 약 '+Math.ceil(wait)+'초':'유람선 타기',run:()=>go('front',prepare)}
  },
  carry({players,active,role:r,live:l,free,t}:Trip){
   role=r;live=l;me=active;mine=i=>i===active||!l
   const hero=players[active]!,p=hero.root.position
   if(on!==undefined&&(!free||Math.hypot(p.x-last.x,p.z-last.z)>2.5)){
    off();const y=free?null:walkingGround('home',0,p.x,p.z);if(y!==null)p.y=y
   }
   if(typeof on==='string'){
    // A ship lies here: walk aboard, unless one is busy walking elsewhere.
    if(!feet.boarding()&&callAt(on,now()).left>11&&feet.idle(t)&&cast(on))notice('배가 들어왔어! 유람선에 타자.')
   }else if(on!==undefined){
    const port=shipAt(on,now()).port??''
    if(port&&port!==told)notice(port==='front'?portNames.front+'에 도착! 여기서 내려도 되고, 그대로 한 바퀴 돌아도 돼.':portNames.hill+'에 도착! 한 바퀴 다 돌았어. 더 타도 좋아.')
    told=port||'sea'
   }
   if(on!==undefined&&feet.tick(on,owner(active),t,lens)==='inland'){off();notice('기다리기를 그만뒀어. 배를 타려면 다시 와 줘!')}
   players.forEach((actor,i)=>{
    if(!mine(i))return
    if(left!==undefined){const q=ashore(left,owner(i));actor.root.position.set(q.x,walkingGround('home',0,q.x,q.z)??p.y,q.z);actor.root.rotation.set(0,q.yaw,0)}
    if(on===undefined)return
    const q=i===active?feet.place(on):undefined
    if(q){actor.root.position.set(q.x,q.y,q.z);actor.root.rotation.set(0,q.yaw,0)}else sit(actor,owner(i),on,t)
   })
   left=undefined;last.copy(p)
   if(on!==undefined)document.getElementById('game')?.classList.add('railRide')
  },
  pets(teams:Teams,t:number,dt:number,away:Parameters<Train['pets']>[3]){
   const party=new Set<T.Object3D>(),at=on
   if(at!==undefined)teams.forEach((team,i)=>{if(mine(i))team.pets.forEach((pet,k)=>{
    if(away(pet.root))return
    const p:Place&{step?:number}=petPlace(owner(i),k,at);fitPet(pet.root,petSize);pet.root.position.set(p.x,p.y,p.z);pet.root.rotation.set(0,p.yaw,0);pet.move(t+k*.68,p.step??0,dt);party.add(pet.root)
   })})
   return (root:Parameters<typeof away>[0])=>party.has(root)||away(root)
  }
 }
}
