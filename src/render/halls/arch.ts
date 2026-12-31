import type {Joiner} from '../parts/house-kit.ts'
import {wingDoor} from '../../world/halls/own-rooms.ts'
import {bead} from './parts.ts'
import {roseHead} from './heads.ts'
// The doorway from a public hall into one's own: an open pair of glazed doors
// under a bow of roses, set into the right-hand wall.
export function wingArch(k:Joiner,warm=false){
 const frame=warm?0xe9a63a:0xfdfaf2,back=warm?0x9a6a2c:0x6fae8c,pane=warm?0xffe9b0:0xc9f0e4,sill=warm?0x8a5c40:0x5fae7f
 k.within(wingDoor.x,0,wingDoor.z,{ry:-Math.PI/2},()=>{
  k.box(back,0,1.15,-.16,1.5,2.3,.05);k.box(warm?0xffe3a0:0xbfeedd,0,1.2,-.12,1.3,2.1,.04)
  for(const s of [-1,1]){k.box(frame,s*.8,1.2,0,.14,2.4,.2);k.box(sill,s*.8,.12,0,.2,.24,.26)
   k.within(s*.72,0,.02,{ry:s*1.05},()=>{k.box(frame,-s*.31,1.12,0,.62,2.16,.05);for(const y of [.62,1.55])k.box(pane,-s*.31,y,0,.48,.74,.07);k.ball(0xe8b14a,-s*.54,1.08,.05,.045)})}
  k.box(frame,0,2.4,0,1.86,.16,.24);k.box(0xcdb58c,0,.02,.22,1.5,.05,.5)
  for(let i=0;i<15;i++){const u=i/14*2-1,x=u*1.02,y=2.5+.16*(1-u*u)-(Math.abs(u)>.8?(Math.abs(u)-.8)*2.4:0),z=.12+.05*(i%2);bead(k,i%2?0x5fa650:0x7cc35a,[x,y,z],.15,.8);if(i%2)roseHead([0xff8fab,0xffd45c,0xffffff][i%3]!)(k,[x,y+.05,z+.1],.12,1)}
 })
}
