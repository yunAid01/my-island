import {Quaternion,type Object3D} from 'three'
import {annexNearStop,annexStops,crossingClosed,safeCrossingExit,expansionGround} from '../world/island-rail/expansion.ts'
import {boardRail,railTime,railSeat,type RailTrip} from '../world/island-rail/service.ts'
import {expansionRailView} from '../render/island-rail/expansion-view.ts'
export function islandRailway(home:Object3D,reset:()=>void,notice:(s:string)=>void,identity:()=>number,actor:()=>{root:Object3D,ridePose:(t:number,inverse:Quaternion,sit?:number)=>void},dismount:()=>void,capture:()=>void){
 const view=expansionRailView(home),identityPose=new Quaternion(),game=document.getElementById('game')
 let now=0,trip:RailTrip|undefined,seatActor:Object3D|undefined
 const busy=()=>!!trip
 function leave(){
  if(!trip)return
  const stop=annexStops.find(s=>s.id===trip!.to)!
  const {x,z}=stop.goal
  seatActor?.position.set(x,expansionGround(x,z)!,z)
  trip=undefined;seatActor=undefined;game?.classList.remove('railRide');reset();capture();notice(stop.name+'에 도착했어요!')
 }
 function place(t:number){
  if(!trip||!seatActor)return
  const frame=railTime(now)
  if(frame.stop?.id===trip.to||frame.next.id!==trip.to&&frame.stop?.id!==trip.from){leave();return}
  const p=railSeat(frame.distance,trip.role)
  seatActor.position.set(p.x,p.y,p.z);seatActor.rotation.y=p.yaw
  actor().ridePose(t,identityPose)
 }
 return {busy,place,
  blocked:(x:number,z:number)=>crossingClosed(railTime(now).distance,x,z),
  tick(time:number,t:number){
   now=time;const p=actor().root.position;view.tick(time,p)
   const exit=!trip&&safeCrossingExit(railTime(now).distance,p.x,p.z)
   if(exit){p.set(exit.x,expansionGround(exit.x,exit.z)!,exit.z);reset();notice('기차가 지나갈 때까지 건널목 밖에서 기다려요.')}
   place(t)
  },
  nearby(x:number,z:number){
   if(trip)return
   const stop=annexNearStop(x,z)
   if(!stop)return
   const ready=railTime(now).stop?.id===stop.id
   return {label:ready?stop.name+' · 기차 타기':stop.name+' · 기차 기다리기',run(){
    if(!ready){notice('조다현 기관사가 기차를 몰고 오는 중이에요. 잠시만 기다려 주세요.');return}
    const next=boardRail(now,identity(),stop)
    if(!next)return
    capture();reset();dismount();trip=next;seatActor=actor().root;game?.classList.add('railRide');place(now);notice('다음 역에서 내릴게요.')
   }}
  }}
}
