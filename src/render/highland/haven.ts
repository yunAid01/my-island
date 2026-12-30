import * as T from 'three'
import {highlandLevel} from '../../world/homestead/highland.ts'
import {onDeck,seaSeats,seatAt,tower} from '../../world/homestead/lighthouse.ts'
import type {Pose} from '../../world/talk/pair.ts'
import {group} from '../pets/toys.ts'
import {rise,span} from '../../world/harbor/harbor.ts'
import {gullLetter} from './letter.ts'
import {restAtSea,type Actor} from './rest.ts'
import {seascape} from './seascape.ts'
import {postGull} from './gull.ts'

type Spot={x:number,z:number}
export type Mail={me:()=>number,names:readonly string[],friends:()=>readonly Spot[],open?:(box:number)=>void}
type Trip={players:readonly Actor[],active:number,live:boolean,peer:Pose|null,free:boolean,t:number}
const floor=highlandLevel+tower.height,arrival=2.6,again=32
export function seaHaven(home:T.Object3D,mail:Mail){
 const air=group(home);air.scale.set(1/span,1/rise,1/span)
 const gull=postGull(air),view=seascape(air),paper=gullLetter(mail),eye=new T.Vector3(),aim=new T.Vector3()
 let seat:number|undefined,began=0,last=0,next=0,mix=0,now=0,look=2
 function stand(){if(seat===undefined)return;seat=undefined;gull.leave();leave=true}
 let leave=false
 return {
  sitting:()=>seat!==undefined,
  nearby(x:number,z:number,before:()=>void){
   if(seat!==undefined)return gull.waiting()?{label:'갈매기가 준 편지 펼치기',run:()=>{
    if(!gull.waiting())return
    gull.give();paper.show(()=>{gull.leave();next=now+again},stand)
   }}:{label:'일어나기',run:stand}
   if(!onDeck(x,z))return undefined
   const taken=(s:Spot)=>mail.friends().some(p=>Math.hypot(p.x-s.x,p.z-s.z)<.6)
   const best=seaSeats.map((s,i)=>({i,d:Math.hypot(x-s.x,z-s.z),s})).filter(o=>o.d<1.7&&!taken(o.s)).sort((a,b)=>a.d-b.d)[0]
   return best&&{label:'앉아서 바다 보기',run:()=>{before();seat=best.i;began=now;next=now+arrival}}
  },
  // Has the last word on where somebody resting is, like the train.
  carry({players,active,live,peer,free,t}:Trip){
   const dt=Math.min(.1,Math.max(0,t-last));last=now=t
   const me=players[active]!,p=me.root.position
   if(seat!==undefined&&!free){seat=undefined;gull.leave()}
   if(leave){leave=false;const s=seatAt(p.x,p.z);if(s)p.set(s.x-Math.sin(s.yaw)*.95,floor,s.z-Math.cos(s.yaw)*.95)}
   if(seat!==undefined){
    const s=seaSeats[seat]!;p.set(s.x,floor,s.z);restAtSea(me,t)
    if(t>=next&&!paper.open()){next=Infinity;gull.call(s.x,floor,s.z,s.yaw)}
   }
   if(live&&peer)players.forEach((a,i)=>{if(i!==active)restAtSea(a,t)})
   gull.tick(t,dt)
   mix=seat===undefined?0:Math.min(1,(t-began)/1.5)
   view(t,mix,look)
  },
  // Over the shoulder and out to the horizon.
  frame(lens:T.Camera){
   if(seat===undefined||!(lens instanceof T.PerspectiveCamera))return
   const s=seaSeats[seat]!,a=Math.sin(s.yaw),b=Math.cos(s.yaw),tall=lens.aspect<1,far=tall?6.6:5.9,side=tall?1.1:2.7,w=mix*mix*(3-2*mix)
   eye.set(s.x-a*far-b*side,floor+(tall?3.2:2.7),s.z-b*far+a*side);aim.set(s.x+a*6,floor+(tall?1.5:1.9),s.z+b*6)
   look=Math.atan2(aim.x-eye.x,aim.z-eye.z)
   const turn=lens.quaternion.clone();lens.position.lerp(eye,w);lens.lookAt(aim);lens.quaternion.copy(turn.slerp(lens.quaternion,w))
  }
 }
}
