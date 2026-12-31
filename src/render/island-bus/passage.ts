import type * as T from 'three'
import {boardWay,kerb,stageAt,type Side,type Spot3,type Way} from '../../world/island-bus/boarding.ts'
import {busHalf,busLength,type Place} from '../../world/island-bus/lane.ts'
import {shelterBlocked} from '../../world/island-bus/lines/shelters.ts'
import {busBlocked} from '../../world/island-bus/lines/stops.ts'
import {route} from '../../world/land/footpath.ts'
import type {Passenger} from '../island-wide/passengers.ts'
import {walkingGround} from '../../world/travel/journey.ts'

type Seat={x:number,z:number}
export type Walked=ReturnType<typeof stageAt>&{walked:number}
type Going={way:Way,at:number,back:boolean,last?:Spot3}
const ground=(p:{x:number,z:number},y:number)=>walkingGround('home',0,p.x,p.z)??y
const firm=(p:{x:number,z:number})=>walkingGround('home',0,p.x,p.z)!==null&&!busBlocked(p.x,p.z)
export const sideOf=(bus:Place,p:{x:number,z:number}):Side=>(p.x-bus.x)*Math.cos(bus.yaw)-(p.z-bus.z)*Math.sin(bus.yaw)<0?-1:1
/** A place before the door, `on` metres further out and `back` along the bus. */
export function outside(bus:Place,side:Side,on:number,back:number){
 const spots=[[on,back],[on,-back],[0,back],[0,-back],[on+1,0]].map(([o,b])=>{const k=kerb(bus,side,1.45+o!);return {x:k.x-Math.sin(bus.yaw)*b!,z:k.z-Math.cos(bus.yaw)*b!}})
 return spots.find(q=>firm(q)&&!shelterBlocked(q.x,q.z))??kerb(bus,side)
}
/** The door on the side where somebody stands, unless there is no ground before it. */
export function doorSide(bus:Place,p:{x:number,z:number}):Side{
 const own=sideOf(bus,p)
 return ([own,-own] as Side[]).find(s=>firm(kerb(bus,s)))??own
}
function around(from:Spot3,bus:Place,side:Side):Spot3[]{
 const s=Math.sin(bus.yaw),c=Math.cos(bus.yaw),k=kerb(bus,side)
 const clear=(x:number,z:number)=>{const u=x-bus.x,v=z-bus.z;return (Math.abs(u*c-v*s)>busHalf+.36||Math.abs(u*s+v*c)>busLength/2+.36)&&firm({x,z})&&!shelterBlocked(x,z)}
 const path=route(from,k,clear);return (path.length?path:[k]).map(q=>({x:q.x,y:ground(q,k.y),z:q.z}))
}
/** Draws somebody where they are on the way, walking, or down on the seat. */
export function onFoot(a:Passenger,w:Walked,t:number,dt:number){
 const {position,rotation}=a.root,turn=w.yaw-rotation.y
 position.set(w.x,w.y,w.z);rotation.set(0,rotation.y+Math.atan2(Math.sin(turn),Math.cos(turn))*(1-Math.exp(-dt*12)),0)
 // A clock of its own: the pose of this frame was already drawn standing.
 if(w.sits)a.restPose(t);else a.animate?.(t+5e3,1,false,w.walked)
}
// Everybody on their way in or out of one bus, people and pets alike.
export function passage(){
 const all=new Map<T.Object3D,Going>()
 return {
  busy:()=>all.size>0,going:(root:T.Object3D)=>all.has(root),
  /** From where they stand to their seat; the bus must not move meanwhile. Whoever
   * is far away and does not lead the way is taken to be just coming up. */
  enter(root:T.Object3D,bus:Place,seat:Seat,cushion:number,t:number,hurry?:number,leads=false){
   const {x,y,z}=root.position,side=doorSide(bus,root.position),far=!leads&&Math.hypot(x-bus.x,z-bus.z)>9,k=kerb(bus,side,2.6),from=far?{x:k.x,y:ground(k,k.y),z:k.z}:{x,y,z}
   all.set(root,{way:boardWay(from,around(from,bus,side),bus,side,seat,cushion,hurry),at:t,back:false})
  },
  /** Down again to a place outside. */
  leave(root:T.Object3D,bus:Place,seat:Seat,cushion:number,to:{x:number,z:number},side:Side,t:number){
   const k=kerb(bus,side),end={x:to.x,y:ground(to,k.y),z:to.z}
   all.set(root,{way:boardWay(end,[{x:k.x,y:ground(k,k.y),z:k.z}],bus,side,seat,cushion),at:t,back:true})
  },
  /** Moves one of them on; gone from the list once there. */
  step(root:T.Object3D,t:number):Walked|undefined{
   const g=all.get(root);if(!g||t<g.at&&!g.back)return undefined
   const s=stageAt(g.way,Math.max(0,t-g.at),g.back),walked=g.last?Math.hypot(s.x-g.last.x,s.z-g.last.z):0
   g.last=s;if(s.done)all.delete(root)
   return {...s,walked}
  },
  clear(){all.clear()}
 }
}
