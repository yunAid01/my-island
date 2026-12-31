import type * as T from 'three'
import {railJoiner} from '../island-rail/parts.ts'
import type {IslandId} from '../../world/land/islands.ts'
import {lookouts} from '../../world/land/lookouts.ts'
import {retreats} from '../../world/travel/retreat.ts'
import {metres} from './metres.ts'

const wood:Partial<Record<IslandId,readonly [number,number]>>={ice:[0xdfeef6,0x8fb6cf],sky:[0xfff3d8,0xd9b58a],moon:[0xc9c2ee,0x7f78b8],deep:[0xf3d5cf,0x5fa8a6],lava:[0xa9756a,0x5b3f49]}
/** One mesh for all benches of an island: a half log to sit on, a slatted back and a pot of flowers. */
export function lookoutBenches(parent:T.Object3D,id:IslandId,seed:number){
 const k=railJoiner(5077),[seat,leg]=wood[id]??[0xd2955a,0x7a4d33],trim=retreats[id].color
 for(const b of lookouts(id,seed))k.within(b.x,b.y,b.z,{ry:b.yaw},()=>{
  for(const s of [-1,1]){k.box(leg,s*.62,.02,.02,.16,.84,.46);k.box(leg,s*.62,.68,-.26,.11,.66,.09,{rx:-.16})}
  for(let i=0;i<3;i++)k.box(seat,0,.47,-.15+i*.19,1.62,.085,.175,undefined,.07)
  for(let i=0;i<2;i++)k.box(seat,0,.69+i*.2,-.265-i*.032,1.56,.15,.06,{rx:-.16},.07)
  for(const s of [-1,1])k.ball(trim,s*.62,1.03,-.32,.075)
  k.pot(0xc9764a,0x5fa355,trim,1.08,.05,1.15)
 })
 const root=metres(parent);root.name='lookout-benches'
 if(k.triangles())root.add(k.bake('lookout-benches'))
}
