import type * as T from 'three'
import {weatherClock} from '../../world/sky/island-weather.ts'
import {rise,span} from '../../world/harbor/harbor.ts'
import {group} from '../pets/toys.ts'
import {bridgeCount,capeBridge} from './bridges.ts'
import {hamletWalls,homePlot} from './plots.ts'
import {railway} from './railway.ts'
import {trainRide} from './ride.ts'
import {homeRoad} from './roads.ts'
import {campfire} from './campfire.ts'

// The wider island goes up one piece a frame once the game is running: first
// the roads home, then the line, its stations and at last the train.
export function wideIsland(home:T.Object3D,notice:(text:string)=>void){
 const root=group(home);root.name='wide-island';root.scale.set(1/span,1/rise,1/span)
 const tide={value:0}
 const rails=railway(root),ride=trainRide(notice)
 let fire:((t:number)=>void)|undefined
 const jobs=[
  ...Array.from({length:bridgeCount()},(_,i)=>()=>{root.add(capeBridge(i,tide))}),
  ...[0,1,2,3].flatMap(role=>[()=>{root.add(homeRoad(role))},()=>{root.add(homePlot(role))}]),
  ()=>{root.add(hamletWalls())},()=>{fire=campfire(root)}
 ]
 return {ride,tide,
  build(){const next=jobs.shift();if(next){next();return true}return rails.build()},
  tick(t:number,seconds:number,p:{x:number,y:number,z:number}){tide.value=seconds%weatherClock;fire?.(t);rails.tick(t,seconds,p,ride.riding())}
 }
}
