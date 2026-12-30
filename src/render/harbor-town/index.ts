import type * as T from 'three'
import {rise,span} from '../../world/harbor/harbor.ts'
import {tallShip as berth} from '../../world/harbor-town/quay.ts'
import {group} from '../pets/toys.ts'
import {flagRow} from './flag-row.ts'
import {domeRow} from './houses.ts'
import {landmarks} from './landmarks.ts'
import {greatLighthouse} from './lighthouse.ts'
import {lamps} from './masonry.ts'
import {quayMasonry} from './quay.ts'
import {tallShip} from './tall-ship.ts'
import {waveTallShip} from './tall-ship-cloth.ts'

const deck=-.56
// The white harbour goes up in seven short steps, one a frame, after the island
// itself is already running. `tick` only rocks the
// ship, waves the flags and turns the lighthouse beams.
export function harborTown(home:T.Object3D){
 const root=group(home,0,deck/rise,0),glow=lamps()
 root.scale.set(1/span,1/rise,1/span);root.name='white-harbor'
 let ship:T.Object3D|undefined,shine:((t:number)=>void)|undefined,wave:((t:number)=>void)|undefined
 let quayReady=false
 const buildQuay=()=>{if(quayReady)return false;quayMasonry(root,glow);quayReady=true;return true}
 const jobs=[()=>domeRow(root,glow),()=>landmarks(root,glow),()=>{shine=greatLighthouse(root,glow)},()=>{wave=flagRow(root)},()=>{glow.light(root)},()=>{ship=tallShip(root);ship.position.set(berth.x,-1.4,berth.z);ship.rotation.y=Math.PI/2-.04}]
 return {
  buildQuay,
  build(){if(buildQuay())return true;const next=jobs.shift();next?.();return !!next},
  tick(t:number,p:{x:number,z:number}){
   shine?.(t)
   if(p.z>70)wave?.(t)
   if(!ship)return
   const near=Math.hypot(p.x-berth.x,p.z-berth.z)<75
   if(near){ship.position.y=-1.4+.07*Math.sin(t*.8);ship.rotation.z=.018*Math.sin(t*.62);ship.rotation.x=.012*Math.sin(t*.8+1);waveTallShip(ship,t)}
  }
 }
}
