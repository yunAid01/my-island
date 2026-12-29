import * as T from 'three'
import {parkBerth,ship,type Berth} from '../../world/cruise/route.ts'
import {shipAt,swell} from '../../world/cruise/timetable.ts'
import {furrow} from '../../world/cruise/track.ts'
import {liner} from './liner.ts'
import {wake} from './wake.ts'

// Three sisters share one set of shapes: one waits for 꾸버랜드, two go round.
export function fleet(root:T.Object3D){
 const ships=[0,1,2].map(i=>{const m=liner('island-liner-'+i);root.add(m);return m}),water=ships.map((_,i)=>wake(root,i<2?(t,row)=>furrow(i,t,row):undefined))
 const place=(m:T.Object3D,at:Berth&{speed?:number},y:number,t:number,i:number,push=0)=>{m.position.set(at.x,y,at.z);m.rotation.set(.007*Math.sin(t*.62+i)-.006*push,at.yaw,.014*Math.sin(t*.85+i*2),'YXZ');water[i]!(at,t)}
 return {ships,
  tick(seconds:number){
   for(const i of [0,1]){const s=shipAt(i,seconds);place(ships[i]!,s,ship.sea+swell(i,seconds),seconds,i,s.speed/10)}
   place(ships[2]!,parkBerth,ship.sea+swell(2,seconds),seconds,2)
  }
 }
}
