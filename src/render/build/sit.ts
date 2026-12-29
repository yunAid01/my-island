import * as T from 'three'
import {builtSeatAt,builtSeats,type BuiltSeat} from '../../world/build/places.ts'
import {swingShape} from '../../world/build/works.ts'
import type {Actor} from '../highland/rest.ts'
import {keepTime,push,swayAngle} from './sway.ts'

type Spot={x:number,z:number}
type Trip={players:readonly Actor[],active:number,free:boolean,seconds:number,t:number}
const upright=new T.Quaternion(),{bar}=swingShape
const same=(a:BuiltSeat,b:BuiltSeat)=>Math.hypot(a.x-b.x,a.z-b.z)<.05&&Math.abs(a.y-b.y)<.05
// Sitting on what 꾸익 건설 built: swings, the hot spring and the tower's look-out.
export function builtRest(friends:()=>readonly Spot[]){
 let seat:BuiltSeat|undefined,leaving=false,last=0,began=0,mix=0
 const from=new T.Vector3(),eye=new T.Vector3(),aim=new T.Vector3(),turn=new T.Quaternion(),posed=new Set<Actor>()
 function place(actor:Actor,s:BuiltSeat,t:number){
  const p=actor.root.position,angle=s.swing===undefined?0:swayAngle(s),back=-bar*Math.sin(angle)
  p.set(s.x+back*Math.sin(s.yaw),s.swing===undefined?s.y:s.floor+bar*(1-Math.cos(angle)),s.z+back*Math.cos(s.yaw))
  // Standing at the rail needs no pose of its own.
  if(!s.view)actor.ridePose(t,upright)
  actor.root.rotation.set(angle,s.yaw,0,'YXZ');posed.add(actor)
 }
 return {
  sitting:()=>!!seat,
  nearby(x:number,z:number,before:()=>void){
   if(seat)return {label:seat.view?'내려가기':seat.swing!==undefined?'그네에서 내리기':'일어나기',run:()=>{leaving=true}}
   const near=builtSeats().map(s=>({s,d:Math.hypot(x-s.x,z-s.z)})).filter(o=>o.d<(o.s.view?4.2:o.s.swing===undefined?2:1.45)&&!friends().some(p=>builtSeatAt(p.x,p.z)===o.s)).sort((a,b)=>a.d-b.d)[0]?.s
   return near&&{label:near.label,run:()=>{before();seat=near;began=last;from.set(NaN,0,0)}}
  },
  carry({players,active,free,seconds,t}:Trip){
   const dt=Math.min(.1,Math.max(0,t-last)),me=players[active]!;last=t;keepTime(seconds)
   if(seat){
    if(Number.isNaN(from.x))from.copy(me.root.position)
    // Rebuilt somewhere else, or gone: whoever sat there is on their feet again.
    seat=builtSeats().find(s=>same(s,seat!))
    if(!seat||!free||leaving){if(free)me.root.position.copy(from);seat=undefined}
   }
   leaving=false
   const held=new Map<Actor,BuiltSeat>()
   players.forEach((a,i)=>{
    const p=a.root.position,s=i===active?seat:a.root.visible?builtSeatAt(p.x,p.z):undefined
    if(s&&(i===active||Math.abs(p.y-s.y)<.8))held.set(a,s)
   })
   for(const s of builtSeats())if(s.swing!==undefined)push(s,[...held.values()].includes(s),dt)
   for(const a of posed)if(!held.has(a)){a.root.rotation.set(0,a.root.rotation.y,0,'XYZ');posed.delete(a)}
   held.forEach((s,a)=>place(a,s,t))
   mix=seat?.view?T.MathUtils.smoothstep(t-began,0,1.4):0
  },
  // From the look-out: past the shoulder, over the island and out to the sea.
  frame(lens:T.Camera){
   if(!seat?.view||!(lens instanceof T.PerspectiveCamera))return
   const a=Math.sin(seat.yaw),b=Math.cos(seat.yaw),tall=lens.aspect<1,side=seat.view*(tall?2.1:4),out=tall?-3:-2.4,far=tall?1.6:3.6
   eye.set(seat.x+a*out+b*side,seat.y+2.1,seat.z+b*out-a*side);aim.set(seat.x+a*far,seat.y+.6,seat.z+b*far)
   turn.copy(lens.quaternion);lens.position.lerp(eye,mix);lens.lookAt(aim);lens.quaternion.copy(turn.slerp(lens.quaternion,mix))
  }
 }
}
