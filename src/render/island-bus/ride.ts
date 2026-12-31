import * as T from 'three'
import {rise,span} from '../../world/harbor/harbor.ts'
import {walkingGround} from '../../world/travel/journey.ts'
import {busOn,slopeWait} from '../../world/island-bus/lines/course.ts'
import {friendRides,type Friend} from '../../world/island-bus/lines/friends.ts'
import {lines} from '../../world/island-bus/lines/plan.ts'
import {bayDoor,bayDriver,doorOf,setHome,stopName,stopPosts,talkReach,tripsFrom,type Trip} from '../../world/island-bus/lines/stops.ts'
import {makeWay,onBridge,setBridgeBusy} from '../../world/island-bus/lines/traffic.ts'
import {ticketSpot} from '../../world/island-bus/lines/depot.ts'
import type {Place} from '../../world/island-bus/lane.ts'
import {stepFrom} from '../../world/island-bus/meet.ts'
import {inBus,petPlace,riderSeat} from '../../world/island-bus/seats.ts'
import {fitPet,minibus,type Passenger,type Pet} from '../island-wide/passengers.ts'
import {lineBus,type LineBus} from './line-bus.ts'
import {riderFit} from './fit.ts'
import {busFleet,type Look} from './fleet.ts'
import {busChoice} from './choice.ts'

type Voyage={players:readonly Passenger[],active:number,role:number,live:boolean,free:boolean,t:number}
type Home={owner:number,from:T.Vector3}
export type Folk=()=>readonly {x:number,z:number}[]
const hopTime=.65,hip=.4,sitting=.55
const hellos=['어서 타! 안전벨트는 꼭 매고.','출발할게, 꽉 잡아!','오늘은 바람이 좋아. 창문 열고 가자!','복슬 버스, 부릉부릉 출발!']
// Talk to a driver, or call a bus at any stop, and pick where to go; friends
// aboard are placed from their own pose.
export function busRide(home:T.Object3D,notice:(text:string)=>void,folk:Folk=()=>[]){
 const air=new T.Group();air.name='island-buses';air.scale.set(1/span,1/rise,1/span);home.add(air)
 const fleet=busFleet(air),friends=friendRides(),sizes=riderFit(),choice=busChoice(),eye=new T.Vector3(),view=new T.Frustum(),ball=new T.Sphere(undefined,3.5)
 let on:number|undefined,leaving:{since:number,i:number}|undefined,since=0,now=0,last=0,hello=0,looked=false,told=false,mine=(_:number)=>true,party:Home[]=[]
 const seen=(p:Place)=>{ball.center.set(p.x,p.y+1,p.z);return !looked||Math.hypot(p.x-eye.x,p.z-eye.z)<75&&view.intersectsSphere(ball)}
 const buses:LineBus[]=lines.map((_,i)=>lineBus(i,seen,folk))
 const say=(text:string)=>notice('복슬 기사님: '+text)
 const same=(f:Friend,b:LineBus)=>{
  const c=b.course;if(!c||f.course.line!==c.line)return false
  const p=busOn(f.course,f.d),q=b.place();return Math.hypot(p.x-q.x,p.z-q.z)<9&&Math.cos(p.yaw-q.yaw)>.3
 }
 const placeOf=(f:Friend)=>on!==undefined&&same(f,buses[on]!)?buses[on]!.place():busOn(f.course,f.d)
 const busOf=(role:number):Place|undefined=>{
  if(on!==undefined&&party.some(m=>m.owner===role))return buses[on]!.place()
  const f=friends.of(role);return f&&placeOf(f)
 }
 minibus.pet=(role,index)=>{const p=busOf(role);return p&&inBus(p,petPlace(role,index))}
 minibus.seat=(actor,role,t)=>{
  const {position:p,rotation}=actor.root,f=friends.track(role,p.x,p.z,rotation.y,t)
  if(!f)return false
  sit(actor,role,placeOf(f),t);return true
 }
 function sit(actor:Passenger,role:number,bus:Place,t:number,u=1){
  const q=inBus(bus,riderSeat(role));actor.restPose(t)
  actor.root.position.set(q.x,q.y-hip*sizes.fit(actor.root,u),q.z);actor.root.rotation.set(0,q.yaw,0)
 }
 function board(i:number){on=i;since=now;told=false;party=[];leaving=undefined;say(hellos[hello++%hellos.length]!)}
 function stop(){if(on!==undefined)buses[on]!.release();on=undefined;leaving=undefined;party=[]}
 // Trips from a bay start at once, or where a friend's bus of that line still stands.
 const start=(trip:Trip,before:()=>void)=>{before();const i=trip.course.line,b=buses[i]!;b.depart(trip.course,trip.d,0);board(i)}
 const call=(trip:Trip,where:string,before:()=>void)=>{before();const b=buses[trip.course.line]!;b.come(trip);say(where+'(으)로 갈게. '+lines[trip.course.line]!.num+'번을 기다려 줘!')}
 return {
  riding:()=>on!==undefined||!!leaving,choosing:choice.open,build:fleet.build,
  nearby(x:number,z:number,before:()=>void){
   if(leaving)return undefined
   if(on!==undefined){
    const b=buses[on]!,next=b.next()
    if(next&&next.d<b.goal-1)return {label:stopName(next.id)+'에서 내리기',run:()=>{b.goal=next.d;say(stopName(next.id)+'에서 내려 줄게!')}}
    return {label:stopName(b.goalName())+'(으)로 가는 중',run:()=>say(stopName(b.goalName())+'까지 금방이야!')}
   }
   for(let i=0;i<buses.length;i++){
    const b=buses[i]!
    if(b.open()&&b.trip){const p=b.place();if(Math.hypot(x-p.x,z-p.z)<5)return {label:lines[i]!.num+'번 타기 · '+stopName(b.goalName()),run:()=>{if(!b.open())return;before();b.leave();board(i)}}}
   }
   for(let i=0;i<buses.length;i++){
    const him=bayDriver(i),door=bayDoor(i),{num,base}=lines[i]!
    if(Math.hypot(x-him.x,z-him.z)>talkReach-.6&&Math.hypot(x-door.x,z-door.z)>1.3)continue
    if(!buses[i]!.home())return {label:num+'번은 운행 중',run:()=>say('조금만 기다려 줘, 금방 돌아올게!')}
    return {label:'복슬 기사님께 말 걸기 · '+num+'번',run:()=>choice.offer(num+'번 어디로 갈까요?',tripsFrom(base,i),trip=>{if(buses[i]!.home())start(trip,before)},before)}
   }
   if(Math.hypot(x-ticketSpot.x,z-ticketSpot.z)<2)return {label:'버스 노선 보기',run:()=>choice.offer('어디로 갈까요?',tripsFrom('terminal'),trip=>{if(buses[trip.course.line]!.home())start(trip,before);else say('그 버스는 운행 중이야. 조금만 기다려 줘!')},before)}
   const post=stopPosts().find(p=>Math.hypot(x-p.x,z-p.z)<talkReach-.5)
   if(!post)return undefined
   if(buses.some(b=>post.lines.includes(b.line)&&b.coming()===post.id))return {label:'버스가 오고 있어요',run:()=>say('금방 갈게, 조금만 기다려 줘!')}
   return {label:'복슬 버스 부르기',run:()=>choice.offer(stopName(post.id)+'에서 어디로 갈까요?',tripsFrom(post.id).filter(t=>post.lines.includes(t.course.line)),trip=>{if(post.id===lines[trip.course.line]!.base&&buses[trip.course.line]!.home())start(trip,before);else call(trip,stopName(post.id),before)},before)}
  },
  carry({players,active,role,live,free,t}:Voyage){
   const dt=Math.min(.25,Math.max(0,t-last)),me=players[active]!,p=me.root.position;now=last=t;sizes.settle()
   if((on!==undefined||leaving)&&!free)stop()
   mine=i=>i===active||!live;friends.tick(t)
   if(on!==undefined&&!party.length)party=players.flatMap((a,i)=>mine(i)?[{owner:live?role:i,from:a.root.position.clone()}]:[])
   const riding=friends.riding().map(([,f])=>f),walker=on===undefined&&free?p:undefined
   const where=(f:Friend)=>makeWay(busOn(f.course,f.d),[...riding.filter(o=>o!==f).map(o=>busOn(o.course,o.d)),...buses.flatMap(b=>b.trip?[b.lane()]:[])])
   buses.forEach((b,i)=>{
    const others=[...riding.filter(f=>!same(f,b)).map(f=>busOn(f.course,f.d)),...buses.flatMap((o,k)=>k!==i&&o.trip?[o.lane()]:[])]
    const event=b.tick(dt,walker,others,on===i)
    if(event==='gate'&&!told){told=true;say('기차가 지나가면 바로 출발할게!')}
    if(event==='there'&&on===i){on=undefined;leaving={since:t,i}}
    setHome(i,b.home()&&!riding.some(f=>f.course.line===i&&!f.course.back&&f.d<3))
   })
   const over=(k:number)=>riding.some(f=>f.course.bridge?.[0]===k&&onBridge(f.course,f.d))||buses.some(b=>b.trip&&b.course!.bridge?.[0]===k&&onBridge(b.course!,b.trip.d))
   for(let k=0;k<=slopeWait;k++)setBridgeBusy(k,over(k))
   const at=on??leaving?.i,into=on!==undefined?T.MathUtils.smoothstep(t-since,0,hopTime):leaving?1-T.MathUtils.smoothstep(t-leaving.since,.15,.15+hopTime):0
   if(at!==undefined){
    const bus=buses[at]!.place();let n=0
    players.forEach((actor,i)=>{
     if(!mine(i)||!party[n])return
     const {owner,from}=party[n]!,r=actor.root
     if(leaving){const b=buses[at]!,o=b.home()||b.course!.back&&b.goal>b.course!.total-1?bayDoor(at):doorOf(bus,exitSide(bus)),k=n*1.1,s=Math.sin(o.yaw),c=Math.cos(o.yaw);from.set(o.x-s*k,o.y,o.z-c*k)}
     sit(actor,owner,bus,t,into)
     if(into<1){r.position.lerpVectors(from,r.position,into);r.position.y+=Math.sin(Math.PI*into)*.8}
     if(leaving&&into<.5)r.rotation.y=bus.yaw+Math.PI
     n++
    })
    if(leaving&&into===0){leaving=undefined;party=[]}
   }else if(free){
    // Nobody is ever driven through.
    const ground=(x:number,z:number)=>walkingGround('home',0,x,z)
    for(const bus of [...riding.map(where),...buses.flatMap(b=>b.trip?[b.place()]:[])]){
     const to=stepFrom(bus,p,(x,z)=>ground(x,z)!==null)
     if(to)p.set(to.x,ground(to.x,to.z)!,to.z)
    }
   }
   const wave=(at:Place)=>Math.hypot(p.x-at.x,p.z-at.z)<9?1:0
   buses.forEach((b,i)=>{const at=b.place(),away=!b.trip&&riding.some(f=>f.course.line===i);fleet.draw(i,away?undefined:{line:i,at,metres:b.trip?.d??0,speed:b.trip?.v??0,push:b.push,post:b.trip?doorOf(at,-1):bayDriver(i),aboard:b.aboard,wave:wave(at)},t,dt,eye)})
   // Friends driven elsewhere have a bus of their own, one for each company.
   const apart:Look[]=[]
   for(const f of riding){
    const at=where(f);if(on!==undefined&&same(f,buses[on]!)||apart.some(l=>Math.hypot(l.at.x-at.x,l.at.z-at.z)<4))continue
    apart.push({line:f.course.line,at,metres:f.d,speed:f.v,push:0,post:doorOf(at,-1),aboard:1,wave:wave(at)})
   }
   for(let k=0;k<3;k++)fleet.draw(buses.length+k,apart[k],t,dt,eye)
   fleet.counter(t,dt,eye)
   if(on!==undefined)document.getElementById('game')?.classList.add('railRide')
  },
  // The pets of whoever is aboard take the seats across.
  pets(teams:readonly {pets:readonly Pet[]}[],t:number,dt:number,away:(root:Pet['root'])=>boolean){
   const aboard=new Set<T.Object3D>()
   if(on!==undefined&&now-since>.25){
    let n=0;const bus=buses[on]!.place()
    teams.forEach((team,i)=>{
     if(!mine(i)||!party[n])return
     const owner=party[n++]!.owner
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
/** The side of a halted bus with firm ground under it. */
const exitSide=(bus:Place)=>[1,-1].find(s=>{const o=doorOf(bus,s);return walkingGround('home',0,o.x,o.z)!==null})??1
