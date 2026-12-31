import * as T from 'three'
import {seatFloor,swingAngle,swingFeet,type ParkSeat} from '../../../world/homestead/park-seats.ts'
import {restSeatAt,restSeats,seatReach} from '../../../world/homestead/rest-seats.ts'
import {parkSwings} from '../../../world/homestead/park-plan.ts'
import {settle} from '../../../world/homestead/sea-bench.ts'
import {lendGown,returnGown} from '../../bathhouse/wear.ts'
import {givesWay,type Spot} from '../../../world/homestead/seat-manners.ts'
import type {Actor} from '../rest.ts'
import {bathers,seatGuests} from '../../residents/life/bath-seats.ts'
import {seaBenchView} from '../sea-bench-view.ts'
import type {Pet} from '../../island-wide/passengers.ts'

type Trip={players:readonly Actor[],active:number,free:boolean,seconds:number,t:number}
// Where the park swing's ropes hang, left and right of the rider.
const ropes=.76
// Sitting down in the hill park and round the two campfires. Swings answer to whoever is on them.
export function parkRest(home:T.Object3D,friends:()=>readonly Spot[],swings:()=>readonly T.Object3D[],me=()=>0){
 let seat:ParkSeat|undefined,leaving:ParkSeat|undefined,last=0,began=0,mix=0
 const eye=new T.Vector3(),aim=new T.Vector3(),turn=new T.Quaternion()
 const reach=parkSwings.flatMap(()=>[.02,.02]),bench=seaBenchView(home)
 let seats:(ParkSeat|undefined)[]=[]
 seatGuests(()=>seat?[...friends(),seat]:friends())
 const taken=(s:ParkSeat)=>[...friends(),...bathers()].some(p=>restSeatAt(p.x,p.z)===s)
 const free=(x:number,z:number,like=(_:ParkSeat)=>true,reach:(s:ParkSeat)=>number=seatReach)=>restSeats.map(s=>({s,d:Math.hypot(x-s.x,z-s.z)})).filter(o=>o.d<reach(o.s)&&like(o.s)&&!taken(o.s)).sort((a,b)=>a.d-b.d).map(o=>o.s)
 const stand=()=>{leaving=seat;seat=undefined}
 const place=(actor:Actor,s:ParkSeat,seconds:number,t:number)=>{
  if(s.bath)lendGown(actor.root,'towel')
  const angle=s.swing===undefined?0:swingAngle(seconds,s.swing,reach[s.swing]!),feet=swingFeet(angle),p=actor.root.position
  p.set(s.x,s.swing===undefined?s.y??seatFloor:feet.y,s.swing===undefined?s.z:s.z+feet.z)
  actor.restPose(t,s.swing===undefined?'lap':ropes);actor.root.rotation.set(angle,s.yaw,0)
 }
 return {
  sitting:()=>!!seat,
  nearby(x:number,z:number,before:()=>void){
   if(seat)return {label:seat.bath?'탕에서 나오기':seat.swing===undefined?'일어나기':'그네에서 내리기',run:stand}
   const near=free(x,z)[0]
   return near&&{label:near.swing!==undefined?'그네 타기':near.sea?'앉아서 바다 보기':near.fire?'불가에 앉기':near.bath?'탕에 들어가기':'앉아서 쉬기',run:()=>{before();seat=near;began=last}}
  },
  carry({players,active,free:on,seconds,t}:Trip){
   const dt=Math.min(.1,Math.max(0,t-last));last=t
   const own=players[active]!
   if(seat&&!on)seat=undefined
   // Two sat down at once: the later number takes the next place, or gets up.
   const ahead=seat?givesWay(t-began,me(),friends(),p=>restSeatAt(p.x,p.z)===seat):0
   if(seat&&ahead){const old=seat,all=free(old.x,old.z,s=>(s.swing===undefined)===(old.swing===undefined)&&s.bath===old.bath&&s.sea===old.sea,()=>old.sea?7:4),next=all[Math.min(ahead,all.length)-1];if(next){seat=next;began=t}else stand()}
   if(leaving){const s=leaving;leaving=undefined;if(on){const to=s.out??{x:s.x+Math.sin(s.yaw)*.95,z:s.z+Math.cos(s.yaw)*.95};own.root.position.set(to.x,s.y===undefined||s.y>seatFloor?seatFloor:0,to.z);own.root.rotation.set(0,s.yaw,0)}}
   seats=players.map((a,i)=>{
    if(i===active)return seat
    const p=a.root.position,found=restSeatAt(p.x,p.z)
    return a.root.visible&&found&&Math.abs(p.y-(found.y??seatFloor))<.8?found:undefined
   })
   for(const i of reach.keys()){const goal=seats.some(s=>s?.swing===i)?.42:.02;reach[i]=reach[i]!+(goal-reach[i]!)*Math.min(1,dt*.7)}
   seats.forEach((s,i)=>{if(s)place(players[i]!,s,seconds,t);if(!s?.bath)returnGown(players[i]!.root,'towel')})
   swings().forEach((g,i)=>{g.rotation.x=swingAngle(seconds,i,reach[i]!)})
   mix=seat?.fire?T.MathUtils.smoothstep(t-began,0,1.3):seat?.sea?settle(t-began):0
   bench.tick(t,seat?.sea?mix:0)
  },
  // Pets of whoever rests on the sea bench climb up beside them.
  pets:(teams:readonly {pets:readonly Pet[]}[],t:number,dt:number,away:(root:Pet['root'])=>boolean)=>bench.pets(seats,teams,t,dt,away),
  // Over the shoulder and into the flames; the plaza's tall tree stays behind.
  frame(lens:T.Camera){
   if(seat?.sea){bench.frame(lens,seat,mix);return}
   if(!seat?.fire||!(lens instanceof T.PerspectiveCamera))return
   const a=Math.sin(seat.yaw),b=Math.cos(seat.yaw),tall=lens.aspect<1,far=tall?6.4:4.8,side=tall?1.9:3.7,ground=(seat.y??0)>seatFloor?seatFloor:0
   eye.set(seat.x-a*far-b*side,ground+(tall?4.8:3.7),seat.z-b*far+a*side);aim.set(seat.fire.x,ground+.95,seat.fire.z);turn.copy(lens.quaternion)
   lens.position.lerp(eye,mix);lens.lookAt(aim);lens.quaternion.copy(turn.slerp(lens.quaternion,mix))
  }
 }
}
