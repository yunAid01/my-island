import * as T from 'three'
import {parkBerth,ship,type Berth} from '../../world/cruise/route.ts'
import {shipAt,swell} from '../../world/cruise/timetable.ts'
import {liner} from './liner.ts'

// Three sisters share one set of shapes: one waits for 꾸버랜드, two go round.
export function fleet(root:T.Object3D){
 const ships=[0,1,2].map(i=>{const m=liner('island-liner-'+i);root.add(m);return m})
 const place=(m:T.Object3D,at:Berth,y:number,t:number,i:number)=>{m.position.set(at.x,y,at.z);m.rotation.set(.004*Math.sin(t*.6+i),at.yaw,.007*Math.sin(t*.8+i*2),'YXZ')}
 return {ships,
  tick(seconds:number){
   for(const i of [0,1]){const s=shipAt(i,seconds);place(ships[i]!,s,ship.sea+swell(i,seconds),seconds,i)}
   place(ships[2]!,parkBerth,ship.sea+swell(2,seconds),seconds,2)
  }
 }
}
