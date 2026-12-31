import type {Joiner} from '../parts/house-kit.ts'
import {parkBenches,parkTables} from '../../world/homestead/park-plan.ts'
const oak=0xb67c4c,cream=0xfff3d8,green=0x779e72
export function hillPicnic(k:Joiner,level:number){
 for(const [i,[x,z]] of parkTables.entries()){
  // Low checkered picnic blanket, basket and shared wooden table.
  for(let a=0;a<6;a++)for(let b=0;b<4;b++)k.box((a+b)%2?cream:i%3?0xb3cfa2:0xe7aa8b,x+(a-2.5)*.55,level+.025,z+(b-1.5)*.55,.55,.035,.55)
  k.box(oak,x,level+.72,z,2.4,.15,1.1,undefined,.04)
  for(const u of [-.84,.84])for(const v of [-.38,.38])k.box(0x906041,x+u,level+.35,z+v,.13,.69,.13)
  for(const v of [-1,1])k.box(oak,x,level+.38,z+v,2.3,.12,.38,undefined,.03)
  k.box(0xd6a96e,x+.65,level+.91,z,.43,.27,.32,undefined,.045)
  k.tube(0x98663e,.035,[[x+.45,level+1.04,z],[x+.65,level+1.21,z],[x+.85,level+1.04,z]],7)
  for(const u of [-.5,-.05]){k.box(cream,x+u,level+.82,z,.29,.035,.29,undefined,.02);k.ball(0xe2a55d,x+u,level+.89,z,.11,.055,.1)}
 }
 // Seat boards end at .42 m, the height a resting friend sits at.
 for(const [x,z,ry] of parkBenches)k.within(x,level,z,{ry},()=>{
  for(const u of [-.78,.78])k.box(green,u,.17,.05,.17,.36,.5,undefined,.025)
  for(const v of [-.15,.07,.29])k.box(oak,0,.37,v,2,.09,.2,undefined,.02)
  for(const u of [-.85,.85])k.box(green,u,.62,-.3,.08,.72,.08,{rx:-.12})
  for(const y of [.68,.88])k.box(oak,0,y,-.27-(y-.68)*.12,2,.15,.07,{rx:-.12},.02)
 })
}
export {shoreDescent} from './shore-stairs.ts'
