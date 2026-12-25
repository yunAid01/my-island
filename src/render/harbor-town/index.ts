import type * as T from 'three'
import {rise,span} from '../../world/harbor.ts'
import {tallShip as berth} from '../../world/harbor-town/quay.ts'
import {group} from '../toys.ts'
import {domeRow} from './houses.ts'
import {landmarks} from './landmarks.ts'
import {lamps} from './masonry.ts'
import {quayMasonry} from './quay.ts'
import {tallShip} from './tall-ship.ts'

const deck=-.56
// The white harbour goes up in five short steps, one a frame, after the island
// itself is already running. `tick` only rocks the ship.
export function harborTown(home:T.Object3D){
 const root=group(home,0,deck/rise,0),glow=lamps()
 root.scale.set(1/span,1/rise,1/span);root.name='white-harbor'
 let ship:T.Object3D|undefined
 const jobs=[()=>quayMasonry(root,glow),()=>domeRow(root,glow),()=>landmarks(root,glow),()=>{glow.light(root)},()=>{ship=tallShip(root);ship.position.set(berth.x,-1.4,berth.z);ship.rotation.y=Math.PI/2-.04}]
 return {
  build(){const next=jobs.shift();next?.();return !!next},
  tick(t:number,p:{x:number,z:number}){
   if(!ship)return
   const near=Math.hypot(p.x-berth.x,p.z-berth.z)<75
   if(near){ship.position.y=-1.4+.07*Math.sin(t*.8);ship.rotation.z=.018*Math.sin(t*.62);ship.rotation.x=.012*Math.sin(t*.8+1)}
  }
 }
}
