import type {Joiner} from '../house-kit.ts'
import {coastDescent,descentY,parkBenches,parkTables} from '../../world/homestead/hill-park.ts'
const stone=[0xe4d8be,0xd7c9b1,0xece3d4],oak=0xb67c4c,cream=0xfff3d8,green=0x779e72
export function hillPicnic(k:Joiner,level:number){
 for(const [i,[x,z]] of parkTables.entries()){
  // Low checkered picnic blanket, basket and shared wooden table.
  for(let a=0;a<6;a++)for(let b=0;b<4;b++)k.box((a+b)%2?cream:i?0xb3cfa2:0xe7aa8b,x+(a-2.5)*.55,level+.025,z+(b-1.5)*.55,.55,.035,.55)
  k.box(oak,x,level+.72,z,2.4,.15,1.1,undefined,.04)
  for(const u of [-.84,.84])for(const v of [-.38,.38])k.box(0x906041,x+u,level+.35,z+v,.13,.69,.13)
  for(const v of [-1,1])k.box(oak,x,level+.38,z+v,2.3,.12,.38,undefined,.03)
  k.box(0xd6a96e,x+.65,level+.91,z,.43,.27,.32,undefined,.045)
  k.tube(0x98663e,.035,[[x+.45,level+1.04,z],[x+.65,level+1.21,z],[x+.85,level+1.04,z]],7)
  for(const u of [-.5,-.05]){k.box(cream,x+u,level+.82,z,.29,.035,.29,undefined,.02);k.ball(0xe2a55d,x+u,level+.89,z,.11,.055,.1)}
 }
 for(const [x,z] of parkBenches){
  for(const u of [-.78,.78])k.box(green,x+u,level+.24,z,.19,.48,.52,undefined,.025)
  for(const v of [-.16,.07,.3])k.box(oak,x,level+.51,z+v,2,.09,.21,undefined,.02)
  for(const y of [.84,1.04])k.box(oak,x,level+y,z-.35,2,.15,.08,undefined,.02)
  for(const u of [-.85,.85])k.box(green,x+u,level+.78,z-.33,.08,.65,.08)
 }
}
export function shoreDescent(k:Joiner){
 const {x,half,top,end}=coastDescent,n=34,run=(top-end)/n,rx=-Math.atan2(descentY(top)-descentY(end),top-end)
 for(let i=0;i<n;i++){
  const z=top-(i+.5)*run,y=descentY(z)
  for(const side of [-1,0,1])k.box(stone[(i+side+3)%3]!,x+side*1.18,y+.045,z,1.12,.085,run+.02,{rx},.018)
 }
 for(const side of [-1,1]){
  const u=x+side*(half+.12)
  for(let i=0;i<=10;i++){const z=top-(top-end)*i/10,y=descentY(z);k.pole(cream,u,y+.43,z,.065,.86);k.ball(cream,u,y+.9,z,.09)}
  for(const h of [.44,.73])k.tube(oak,.045,[[u,descentY(top)+h,top],[u,descentY(end)+h,end]],7)
 }
 // The landing faces unblocked open water; no rail across the fishing edge.
}
