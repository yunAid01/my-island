import * as T from 'three'
import {rise,span} from '../../world/harbor/harbor.ts'
import {weatherClock} from '../../world/sky/island-weather.ts'
import {shipClock} from '../../world/cruise/ports.ts'
import {shipAt} from '../../world/cruise/timetable.ts'
import {waterparkSwimming} from '../../world/waterpark/waterpark.ts'
import {walkingGround} from '../../world/travel/journey.ts'
import type {Boating} from '../../world/boats/boating.ts'
import {hulls,type Place} from '../../world/boats/hulls.ts'
import {atMooring,berthOf,boardingPlace} from '../../world/boats/moorings.ts'
import {personalBoats,type PersonalCraft} from '../../world/boats/personal-fleet.ts'
import {ashore,gap,giveWay,sail,type Afloat,type Sailing,type Shore} from '../../world/boats/sailing.ts'
import {afloat,fitPet,type Passenger} from '../island-wide/passengers.ts'
import type {trainRide} from '../island-wide/ride.ts'
import {boatFleet,type Crew} from './boat-fleet.ts'

type Train=ReturnType<typeof trainRide>
type Trip=Parameters<Train['carry']>[0]
type Teams=Parameters<Train['pets']>[0]
type Context={notice:(text:string)=>void,boatLook:()=>PersonalCraft,blocked:(x:number,z:number)=>boolean,mail:Crew}
const hop=.65,lost=70,ground=(x:number,z:number)=>waterparkSwimming(x,z)?null:walkingGround('home',0,x,z)
// Your own boat on the sea of the island itself. Step aboard at your mooring,
// steer with the walking keys, and step off wherever the shore is near.
export function boatRide(home:T.Object3D,{notice,boatLook:look,blocked,mail}:Context){
 const root=new T.Group();root.name='island-boats';root.scale.set(1/span,1/rise,1/span);home.add(root)
 const fleet=boatFleet(root,mail),last=new T.Vector3(NaN),from=new T.Vector3(),seat=new T.Vector3()
 let role=-1,live=false,id:PersonalCraft='raft',at:Sailing|undefined,away=false,step:'on'|'sea'|'off'|undefined,since=0,then=0,dt=0,turn=0,actor:Passenger|undefined
 let shore:Shore|undefined,looked=-1,warned=-99,leash=0,pull=1,seconds=0
 const mooring=()=>{const b=berthOf(role,id);at=b&&{...b,speed:0};away=false}
 const atHome=(p:Place)=>{const b=berthOf(role,id);return !!b&&Math.hypot(b.x-p.x,b.z-p.z)<10}
 /** Off the boat for any other reason: never left standing on the water. */
 function drop(){
  const b=boardingPlace(role),p=actor?.root.position
  if(b&&p&&p.distanceTo(last)<.01)p.set(b.x,walkingGround('home',0,b.x,b.z)??p.y,b.z)
  step=undefined;mooring()
 }
 function landing(t:number){
  if(!at)return undefined
  if(t-looked>.2||t<looked){
   looked=t;shore=undefined
   if(atHome(at)){const b=boardingPlace(role)!,y=ground(b.x,b.z);if(y!==null)shore={x:b.x,y,z:b.z}}
   shore??=ashore(at,id,ground,blocked)
  }
  return shore
 }
 const others=():Afloat[]=>fleet.afloat(role)
 const ships=():Afloat[]=>{const c=shipClock();return c===undefined?[]:[0,1].map(i=>({...shipAt(i,c),half:4.2,front:17,back:17}))}
 afloat.seat=(who,boat,rider,t)=>fleet.ride(who,boat.id,rider,seconds,t)
 afloat.pet=(who,index)=>fleet.pet(who,index)
 return {
  riding:()=>!!step,aboard:()=>step==='sea',
  /** What friends need to know: which boat, and where it was left. */
  packet:():Boating|undefined=>role<0||!at?undefined:step==='sea'?{id,on:true}:{id,...(away||step?{at:[at.x,at.z,at.yaw] as const}:{})},
  nearby(x:number,z:number,before:()=>void){
   if(!at)return undefined
   if(step){
    if(step!=='sea')return undefined
    const dry=landing(then)
    if(!dry)return {label:'보트에서 내리기',run:()=>notice('뭍이나 부두에 가까이 대면 내릴 수 있어.')}
    return {label:atHome(at)?'내 선착장에 내리기':'여기에 내리기',run:()=>{if(step!=='sea'||!at)return;step='off';since=then;if(atHome(at))mooring();else away=true;shore=dry;leash=gap(at,id,dry.x,dry.z)+1}}
   }
   const own=atMooring(role,x,z)
   if(!own&&!(away&&gap(at,id,x,z)<leash))return undefined
   return {label:personalBoats[id].name+' 타기',run:()=>{before();if(own)mooring();step='on';since=then;from.set(NaN,0,0);looked=-1;notice('방향키로 몰고, 뭍 가까이에서 내리면 돼!')}}
  },
  carry({players,active,live:l,peer,free,seconds:now,t,x=0,z=0}:Trip){
   const who=mail.me();dt=Math.min(.08,Math.max(0,t-then));then=t;live=l;turn=active;seconds=now%weatherClock
   if(who!==role){if(step)drop();role=who;id=look();mooring()}
   const next=players[active]!,p=next.root.position
   if(step&&(!free||!Number.isNaN(last.x)&&p.distanceTo(last)>2.5)){actor=next;drop()}
   actor=next
   if(!step&&id!==look()){id=look();mooring()}
   if(!step&&away&&at&&Math.hypot(at.x-p.x,at.z-p.z)>lost)mooring()
   if(step==='sea'&&at){
    const was=at.back;at=giveWay(sail(at,id,x,z,dt,others()),id,ships())
    if(at.back&&!was&&t-warned>12){warned=t;notice('여기부터는 먼바다야. 배가 섬 쪽으로 돌아갈게!')}
   }
   else if(at)at.speed*=Math.exp(-3*dt)
   fleet.tick({role,own:at&&{...at,id,moored:!away&&!step},x:p.x,z:p.z,seconds,t,must:!!step})
   const boat=fleet.own(role)
   if(step&&at&&boat){
    boat.place(at,at.speed,seconds,t)
    if(step==='on'&&Number.isNaN(from.x))from.copy(p)
    const u=T.MathUtils.smoothstep(t-since,0,hop)
    if(step!=='off')boat.sit(next,t)
    if(step==='on'){seat.copy(p);p.lerpVectors(from,seat,u);p.y+=Math.sin(Math.PI*u)*.75;if(u===1)step='sea'}
    if(step==='off'&&shore){
     boat.seat(seat);p.set(shore.x,shore.y,shore.z).lerp(seat,1-u);p.y+=Math.sin(Math.PI*u)*.75
     next.root.rotation.set(0,Math.atan2(shore.x-seat.x,shore.z-seat.z),0);if(u===1){p.set(shore.x,shore.y,shore.z);step=undefined}
    }
    if(step)document.getElementById('game')?.classList.add('railRide')
   }
   last.copy(p)
   if(l&&peer?.boat?.on)fleet.ride(peer.role,peer.boat.id,players[1-active]!,seconds,t)
  },
  pets(teams:Teams,t:number,dt:number,elsewhere:Parameters<Train['pets']>[3]){
   const party=new Set<T.Object3D>()
   teams.forEach((team,i)=>{
    const mine=i===turn,who=mine?role:role^1
    if(mine?step!=='sea':!live||!fleet.sailing(who))return
    team.pets.forEach((pet,k)=>{
     if(elsewhere(pet.root))return
     const s=fleet.pet(who,k);if(!s)return
     fitPet(pet.root,s.size);pet.root.position.set(s.x,s.y,s.z);pet.root.rotation.set(0,s.yaw,0);pet.move(t+k*.68,0,dt);party.add(pet.root)
    })
   })
   return (r:Parameters<typeof elsewhere>[0])=>party.has(r)||elsewhere(r)
  },
  // The bigger the boat, the further back the view, so that all of it is seen.
  frame(lens:T.Camera){
   pull=T.MathUtils.damp(pull,step==='sea'?hulls[id].view:1,2.5,dt)
   if(pull<1.002||!actor)return
   seat.copy(actor.root.position);seat.y+=1.26
   lens.position.sub(seat).multiplyScalar(pull).add(seat)
  }
 }
}
