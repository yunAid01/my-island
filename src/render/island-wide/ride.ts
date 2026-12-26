import * as T from 'three'
import {walkingGround} from '../../world/journey.ts'
import type {Pose} from '../../world/pair.ts'
import {coachInside} from './tunnel.ts'
import {onPlatform,railClock} from '../../world/island-rail/footing.ts'
import {carAt,coachFloor} from '../../world/island-rail/seats.ts'
import {stopPoint,stops} from '../../world/island-rail/stops.ts'
import {coachOffsets,trainAt,waitFor} from '../../world/island-rail/timetable.ts'
import {seatPassenger} from './passengers.ts'

type Action={label:string,run:()=>void}
type Actor=Parameters<typeof seatPassenger>[0]
type Trip={players:readonly Actor[],active:number,role:number,live:boolean,peer:Pose|null,free:boolean,seconds:number,t:number}
// Getting on and off. Everybody has a seat of their own by role, so four
// friends always sit face to face in the first coach. Two players at one
// keyboard travel together.
export function trainRide(notice:(text:string)=>void){
 let on=false,stop:number|undefined,seat=0,nearest:number|undefined
 const seated=[false,false],last=new T.Vector3(),aim=new T.Vector3()
 const now=()=>trainAt(railClock()??0)
 const time=()=>railClock()??0
 function alight(actor:Actor,role:number){
  const p=stopPoint(stops[stop!]!,(role-1.5)*1.1,-1.15)
  actor.root.position.set(p.x,walkingGround('home',0,p.x,p.z)??actor.root.position.y,p.z);actor.root.rotation.y=stops[stop!]!.ry+Math.PI
 }
 return {
  riding:()=>on,seated:(i:number)=>seated[i]!,
  nearby(x:number,z:number,before:()=>void):Action|undefined{
   if(railClock()===undefined)return undefined
   const train=now()
   if(on){
    const at=train.stop
    if(at===undefined)return {label:'다음은 '+stops[train.next]!.name,run:()=>notice(stops[train.next]!.name+'까지 '+Math.ceil(train.left)+'초 남았어.')}
    return {label:stops[at]!.name+'에 내리기',run:()=>{if(now().stop!==at)return;stop=at;on=false;notice(stops[at]!.name+'에 내렸어!')}}
   }
   const i=onPlatform(x,z)
   if(i===undefined)return undefined
   if(train.stop===i)return {label:'섬 순환 열차 타기',run:()=>{
    if(now().stop!==i)return
    before();on=true;last.set(x,0,z);seated.fill(false);notice('출발하면 다음은 '+stops[train.next]!.name+'이야.')
   }}
   const wait=Math.max(5,Math.ceil(waitFor(i,time())/5)*5)
   return {label:'열차 약 '+wait+'초 뒤 도착',run:()=>notice(stops[i]!.name+'에 열차가 약 '+wait+'초 뒤에 들어와.')}
  },
  // Runs after the walking step, so the coach has the last word on where a
  // passenger is. Any other journey simply takes them off the train.
  carry({players,active,role,live,peer,free,seconds,t}:Trip){
   const me=players[active]!,p=me.root.position
   if(on&&seated[active]&&(!free||Math.hypot(p.x-last.x,p.z-last.z)>1)){
    on=false
    const y=free?null:walkingGround('home',0,p.x,p.z)
    if(y!==null)p.y=y
   }
   const mine=(i:number)=>on&&(i===active||!live)
   players.forEach((actor,i)=>{
    const owner=live?role:i
    if(stop!==undefined&&(i===active||!live))alight(actor,owner)
    const theirs=live&&i!==active&&!!peer?.rail
    seated[i]=mine(i)||theirs
    if(!seated[i])return
    seatPassenger(actor,theirs?peer!.role:owner,seconds,t+i*.46)
    if(i===active){last.copy(actor.root.position);seat=owner}
   })
   stop=undefined
   document.getElementById('game')?.classList.toggle('railRide',on)
  },
  // Inside the cliff the view cuts to a place under the hill and looks in from
  // the side. Whatever lies nearer than the coach is left out, as in a doll's house.
  frame(lens:T.Camera){
   const d=trainAt(time()).distance+coachOffsets[1],within=on&&coachInside(d-coachOffsets[1])
   if(!(lens instanceof T.PerspectiveCamera))return
   const back=lens.aspect<1?7.6:4.6,near=within?back-1.5:nearest??lens.near
   nearest??=lens.near
   if(lens.near!==near){lens.near=near;lens.updateProjectionMatrix()}
   if(!within)return
   const car=carAt(d),bay=seat%4<2?-1.3:1.3,s=Math.sin(car.yaw),c=Math.cos(car.yaw)
   const local=(v:T.Vector3,x:number,y:number,z:number)=>v.set(car.x+x*c+z*s,car.y+coachFloor+y,car.z-x*s+z*c)
   local(lens.position,-back,1.75,bay+.5);lens.lookAt(local(aim,0,.72,bay))
  }
 }
}
