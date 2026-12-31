import type * as T from 'three'
import {boardWay,door,kerb,stageAt,type Way} from '../../world/island-bus/boarding.ts'
import type {Place} from '../../world/island-bus/lane.ts'
import {bayPlace} from '../../world/island-bus/lines/course.ts'
import {cushion,petPlace} from '../../world/island-bus/seats.ts'
import {walkingGround} from '../../world/travel/journey.ts'
import {doorSide} from './passage.ts'

// What one sees of friends getting on and off: their own pose brings them to
// the door and in, so only the bus, its doors and their pets are added here.
type Spot={x:number,z:number}
/** The left and the right door: open for whoever is on the way through. */
export function wantedDoors(bus:Place,speed:number,own:readonly T.Object3D[],friends:readonly T.Object3D[],driver?:Spot):[boolean,boolean]{
 if(speed>.2)return [false,false]
 const s=Math.sin(bus.yaw),c=Math.cos(bus.yaw),open:[boolean,boolean]=[false,false]
 const look=(p:Spot,reach:number)=>{const x=p.x-bus.x,z=p.z-bus.z,u=x*c-z*s;if(Math.abs(x*s+z*c-door.z)<1.3&&Math.abs(u)>.5&&Math.abs(u)<reach)open[u>0?0:1]=true}
 for(const o of own)look(o.position,2.3);for(const o of friends)if(o.visible)look(o.position,1.25);if(driver)look(driver,2.1)
 return open
}
/** Pets of a friend who has just sat down come in after them. */
export function friendPets(){
 const from=new Map<number,{at:number,last:number,ways:Map<number,Way>}>()
 return {
  seen(role:number,speed:number,t:number){
   const f=from.get(role);if(f&&t-f.last<1.5){f.last=t;return}
   from.set(role,{at:speed<.3?t:-99,last:t,ways:new Map()})
  },
  at(role:number,index:number,bus:Place,t:number):Place|undefined{
   const f=from.get(role);if(!f||t-f.at>2.6)return undefined
   let w=f.ways.get(index)
   if(!w){
    const side=doorSide(bus,kerb(bus,-1)),k=kerb(bus,side),o=kerb(bus,side,2),on=(q:Place)=>({x:q.x,y:walkingGround('home',0,q.x,q.z)??q.y,z:q.z})
    f.ways.set(index,w=boardWay(on(o),[on(k)],bus,side,petPlace(role,index),cushion,3))
   }
   const s=stageAt(w,t-f.at-.2*index);return s.done?undefined:{x:s.x,y:s.y,z:s.z,yaw:s.yaw,pitch:0}
  }
 }
}
type Bus={line:number,at:Place,metres:number,speed:number}
const stay=3.2
/** A friend's bus stays at the stop while they step down, except in a bay, where its own stands. */
export function partings(){
 const all=new Map<string,Bus&{seen:number}>()
 return (now:readonly Bus[],t:number):Bus[]=>{
  for(const b of now){const bay=bayPlace(b.line);if(Math.hypot(b.at.x-bay.x,b.at.z-bay.z)>5)all.set(b.line+'',{...b,seen:t});else all.delete(b.line+'')}
  const left:Bus[]=[]
  for(const [key,b] of all)if(t-b.seen>stay||t<b.seen)all.delete(key);else if(b.seen<t&&b.speed<1.5&&!now.some(o=>o.line===b.line))left.push({...b,speed:0})
  return left
 }
}
