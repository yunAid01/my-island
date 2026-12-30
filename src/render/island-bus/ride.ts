import * as T from 'three'
import {rise,span} from '../../world/harbor/harbor.ts'
import {walkingGround} from '../../world/travel/journey.ts'
import {railClock} from '../../world/island-rail/footing.ts'
import {gateAhead} from '../../world/island-bus/crossing.ts'
import {friendRides,type Friend} from '../../world/island-bus/friends.ts'
import {busAt,onBusRoad,tripLength,type Place,type Way} from '../../world/island-bus/lane.ts'
import {nearerStand,roadAhead,stepFrom} from '../../world/island-bus/meet.ts'
import {busRoads} from '../../world/island-bus/road.ts'
import {inBus,petPlace,riderSeat} from '../../world/island-bus/seats.ts'
import {bridgeHeld,busName,callName,doorOf,doorPlace,driverPlace,setBridgeBusy,setWaiting,standPlace,stationNames,talkReach} from '../../world/island-bus/stand.ts'
import {arrived,drive,newTrip} from '../../world/island-bus/trip.ts'
import {fitPet,minibus,type Passenger,type Pet} from '../island-wide/passengers.ts'
import {callStop,type Bus} from './call.ts'
import {riderFit} from './fit.ts'
import {passersby,type Folk} from './passersby.ts'
import {busFleet,type Look} from './fleet.ts'

type Voyage={players:readonly Passenger[],active:number,role:number,live:boolean,free:boolean,t:number}
type Home={owner:number,from:T.Vector3}
const level=new T.Quaternion(),hopTime=.65,hip=.4,sitting=.55
const hellos=['어서 타! 안전벨트는 꼭 매고.','출발할게, 꽉 잡아!','오늘은 바람이 좋아. 창문 열고 가자!','복슬 버스, 부릉부릉 출발!']
// Talking to 복슬이 at a lay-by gets you driven to the station and back. The buses wait
// on whichever side you are; friends aboard are placed from their own pose.
export function busRide(home:T.Object3D,notice:(text:string)=>void,folk:Folk=()=>[]){
 const air=new T.Group();air.name='island-buses';air.scale.set(1/span,1/rise,1/span);home.add(air)
 const fleet=busFleet(air),roads=busRoads(),buses:Bus[]=roads.map(()=>({way:1,push:0,aboard:0}))
 const friends=friendRides(),sizes=riderFit(),people=passersby(folk),eye=new T.Vector3(),view=new T.Frustum(),ball=new T.Sphere(undefined,3.5)
 let on:number|undefined,leaving:{since:number,i:number}|undefined,since=0,now=0,last=0,hello=0,looked=false,told=false,mine=(_:number)=>true,party:Home[]=[]
 const placeOf=(i:number,b=buses[i]!)=>b.trip?busAt(i,b.way,b.trip.d):standPlace(i,b.way)
 const toward=(i:number,way:Way)=>way>0?busName(i):stationNames[i]!
 const together=(f:Friend)=>on===f.i&&buses[f.i]!.way===f.way&&Math.abs(buses[f.i]!.trip!.d-f.d)<9
 const busOf=(role:number):Place|undefined=>{
  if(on!==undefined&&party.some(m=>m.owner===role))return placeOf(on)
  const f=friends.of(role)
  return f?together(f)?placeOf(on!):busAt(f.i,f.way,f.d):undefined
 }
 minibus.pet=(role,index)=>{const p=busOf(role);return p&&inBus(p,petPlace(role,index))}
 minibus.seat=(actor,role,t)=>{
  const {position:p,rotation}=actor.root,f=friends.track(role,p.x,p.z,rotation.y,t)
  if(!f)return false
  sit(actor,role,together(f)?placeOf(on!):busAt(f.i,f.way,f.d),t)
  return true
 }
 function sit(actor:Passenger,role:number,bus:Place,t:number,u=1){
  const q=inBus(bus,riderSeat(role));actor.ridePose(t,level)
  actor.root.position.set(q.x,q.y-hip*sizes.fit(actor.root,u),q.z);actor.root.rotation.set(0,q.yaw,0)
 }
 function board(i:number,d:number,before:()=>void,called=false){
  before();on=i;since=now;told=false;party=[];leaving=undefined;Object.assign(buses[i]!,{trip:{...newTrip(),d},called,off:undefined});notice('복슬 기사님: '+hellos[hello++%hellos.length]!)
 }
 function stop(){if(on!==undefined){const b=buses[on]!;if(b.trip&&b.trip.d<tripLength(roads[on]!.length)/2)b.trip=undefined;on=undefined}leaving=undefined;party=[]}
 const seen=(p:Place)=>{ball.center.set(p.x,p.y+1,p.z);return !looked||Math.hypot(p.x-eye.x,p.z-eye.z)<75&&view.intersectsSphere(ball)}
 // An empty bus comes over to the side you are on: out of sight at once, else by road.
 function follow(i:number,p:T.Vector3){
  const b=buses[i]!,here=standPlace(i,b.way),there=standPlace(i,-b.way as Way),a=Math.hypot(here.x-p.x,here.z-p.z),c=Math.hypot(there.x-p.x,there.z-p.z)
  if(nearerStand(b.way,b.way>0?a:c,b.way>0?c:a)===b.way)return
  if(!seen(here)&&!seen(there))b.way=-b.way as Way
  else if(Math.min(a,c)<40)b.trip=newTrip()
 }
 const calls=callStop(notice,(i,way,d)=>seen(busAt(i,way,d)))
 return {
  riding:()=>on!==undefined||!!leaving,build:fleet.build,
  nearby(x:number,z:number,before:()=>void){
   if(leaving)return undefined
   if(on!==undefined){
    const b=buses[on]!,to=toward(on,b.way);if(!b.off&&(calls.open(b,on)||calls.ahead(b,on,true)<Infinity))return {label:callName+'에서 내리기',run:()=>{b.off=true;notice('복슬 기사님: '+callName+'에서 내려 줄게!')}}
    return {label:to+'으로 가는 중',run:()=>notice('복슬 기사님: '+to+'까지 금방이야!')}
   }
   for(let i=0;i<buses.length;i++){
    const b=buses[i]!,f=friends.on(i),way=f&&f.d<2.5?f.way:b.way
    const call=calls.nearby(b,i,{x,z},!!f,way=>toward(i,way),d=>board(i,d,before,true));if(call)return call
    if(b.trip||f&&f.d>=2.5)continue
    const him=driverPlace(i,way),door=doorPlace(i,way)
    if(Math.hypot(x-him.x,z-him.z)>talkReach&&Math.hypot(x-door.x,z-door.z)>1.7)continue
    return {label:f?'버스 같이 타기':'복슬 기사님께 말 걸기 · '+toward(i,way),run:()=>{if(buses[i]!.trip)return;buses[i]!.way=way;board(i,f?.d??0,before)}}
   }
   return undefined
  },
  carry({players,active,role,live,free,t}:Voyage){
   const dt=Math.min(.25,Math.max(0,t-last)),me=players[active]!,p=me.root.position;now=last=t;sizes.settle()
   if((on!==undefined||leaving)&&!free)stop()
   mine=i=>i===active||!live;friends.tick(t)
   const road=on===undefined&&free?onBusRoad(p.x,p.z):undefined
   if(on!==undefined&&!party.length)party=players.flatMap((a,i)=>mine(i)?[{owner:live?role:i,from:a.root.position.clone()}]:[])
   buses.forEach((b,i)=>{
    const f=friends.on(i),r=roads[i]!
    if(f&&on!==i){b.trip=undefined;b.way=f.d>tripLength(r.length)/2?-f.way as Way:f.way}
    else if(!b.trip)follow(i,p)
    if(b.trip){
     const v=b.trip.v,held=b.trip.d<.1&&bridgeHeld(i),ahead=on!==i&&road?.i===i?roadAhead(r,b.way,b.trip.d,road):Infinity,gate=gateAhead(i,r,b.way,b.trip,railClock()),crowd=people(i,r,b.way,b.trip,placeOf(i),dt)
     b.trip=held&&b.trip.wait<=dt?{...b.trip,wait:dt}:drive(r,b.way,b.trip,dt,Math.min(ahead,gate,crowd,calls.ahead(b,i,on===i)))
     calls.halt(b,i,on===i)
     if(on===i&&b.off&&calls.open(b,i)){on=undefined;leaving={since:t,i}}
     if(on===i&&gate<.3&&b.trip.v<.4&&!told){told=true;notice('복슬 기사님: 기차가 지나가면 바로 출발할게!')}
     b.push+=((dt?(b.trip.v-v)/dt/5:0)-b.push)*Math.min(1,dt*6)
     if(arrived(r,b.trip)){b.trip=b.called=b.off=undefined;b.way=-b.way as Way;if(on===i){on=undefined;leaving={since:t,i}}}
    }else b.push*=Math.exp(-dt*5)
    b.aboard=T.MathUtils.clamp(b.aboard+(b.trip||f?1:-1)*dt/.7,0,1)
    setWaiting(i,b.trip||f?undefined:b.way);setBridgeBusy(i,!!(b.trip||f))
   })
   const at=on??leaving?.i,into=on!==undefined?T.MathUtils.smoothstep(t-since,0,hopTime):leaving?1-T.MathUtils.smoothstep(t-leaving.since,.15,.15+hopTime):0
   if(at!==undefined){
    const bus=placeOf(at);let n=0
    players.forEach((actor,i)=>{
     if(!mine(i)||!party[n])return
     const {owner,from}=party[n]!,r=actor.root
     if(leaving){const o=buses[at]!.trip?doorOf(bus):doorPlace(at,buses[at]!.way),k=n*1.1,s=Math.sin(o.yaw),c=Math.cos(o.yaw);from.set(o.x-s*k,o.y,o.z-c*k)}
     sit(actor,owner,bus,t,into)
     if(into<1){r.position.lerpVectors(from,r.position,into);r.position.y+=Math.sin(Math.PI*into)*.8}
     if(leaving&&into<.5)r.rotation.y=bus.yaw+Math.PI
     n++
    })
    if(leaving&&into===0){leaving=undefined;party=[]}
   }else if(free){
    // Nobody is ever driven through.
    const ground=(x:number,z:number)=>walkingGround('home',0,x,z)
    for(let i=0;i<buses.length;i++){
     const f=friends.on(i),bus=f?busAt(i,f.way,f.d):buses[i]!.trip&&placeOf(i),to=bus&&stepFrom(bus,p,(x,z)=>ground(x,z)!==null)
     if(to)p.set(to.x,ground(to.x,to.z)!,to.z)
    }
   }
   let spare:Look|undefined
   buses.forEach((b,i)=>{
    const f=friends.on(i),apart=f&&!(b.trip&&together(f)),look=(at:Place,way:Way,metres:number,speed:number):Look=>({at,metres,speed,push:b.push,post:driverPlace(i,b.trip||f?way:b.way),aboard:b.aboard,
     wave:Math.hypot(p.x-at.x,p.z-at.z)<9?1:0})
    if(apart&&b.trip)spare=look(busAt(i,f.way,f.d),f.way,f.d,f.v)
    fleet.draw(i,f&&!b.trip?look(busAt(i,f.way,f.d),f.way,f.d,f.v):look(placeOf(i),b.way,b.trip?.d??0,b.trip?.v??0),t,dt,eye)
   })
   fleet.draw(buses.length,spare,t,dt,eye);fleet.counter(t,dt,eye)
   if(on!==undefined)document.getElementById('game')?.classList.add('railRide')
  },
  // The pets of whoever is aboard take the seats across.
  pets(teams:readonly {pets:readonly Pet[]}[],t:number,dt:number,away:(root:Pet['root'])=>boolean){
   const aboard=new Set<T.Object3D>()
   if(on!==undefined&&now-since>.25){
    let n=0
    teams.forEach((team,i)=>{
     if(!mine(i)||!party[n])return
     const owner=party[n++]!.owner,bus=placeOf(on!)
     team.pets.forEach((pet,k)=>{if(away(pet.root))return;const q=inBus(bus,petPlace(owner,k));fitPet(pet.root,sitting);pet.root.position.set(q.x,q.y,q.z);pet.root.rotation.set(0,q.yaw,0);pet.move(t+k*.68,0,dt);aboard.add(pet.root)})
    })
   }
   return (root:Pet['root'])=>aboard.has(root)||away(root)
  },
  frame(lens:T.Camera){
   lens.updateMatrixWorld();view.setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(lens.projectionMatrix,lens.matrixWorldInverse));lens.getWorldPosition(eye);looked=true
  }
 }
}
