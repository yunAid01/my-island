import type * as T from 'three'
import {group} from './toys.ts'
import {joiner} from './house-kit.ts'
import {wallSign} from './shop-room.ts'

// The plot kept for the shared annex: a white picket fence open to the lane,
// pegs and string where the walls will stand, and timber waiting under a sheet.
const white=0xfff8ec,oak=0xb9814f,wide=4.1,deep=3.2
export function annexLot(parent:T.Object3D,x:number,z:number){
 const root=group(parent,x,0,z),k=joiner(1187)
 const pickets=(ax:number,az:number,bx:number,bz:number)=>{
  const long=Math.hypot(bx-ax,bz-az),n=Math.round(long/.34),ry=-Math.atan2(bz-az,bx-ax)
  for(const y of [.24,.5])k.box(white,(ax+bx)/2,y,(az+bz)/2,long,.07,.05,{ry})
  for(let i=0;i<=n;i++){const px=ax+(bx-ax)*i/n,pz=az+(bz-az)*i/n,post=!i||i===n;k.box(white,px,post?.42:.34,pz,post?.17:.13,post?.84:.66,post?.17:.06,{ry});if(post)k.ball(0xf2b84b,px,.9,pz,.1)}
 }
 pickets(-wide,-deep,wide,-deep)
 for(const s of [-1,1]){pickets(s*wide,-deep,s*wide,deep);pickets(s*1.5,deep,s*wide,deep)}
 // String between four pegs shows how large the house will be.
 for(const s of [-1,1])for(const e of [-1,1])k.pole(oak,s*2.2,.18,e*1.5-.4,.045,.42)
 for(const e of [-1,1]){k.box(0xf4d37a,0,.3,e*1.5-.4,4.4,.025,.025);k.box(0xf4d37a,e*2.2,.3,-.4,.025,.025,3)}
 k.woodpile(oak,0xe6bd84,-3.2,-2.2);k.woodpile(oak,0xe6bd84,-2.3,-2.4,.12);k.crate(0xc08a55,3.2,0,-2.3,.55,.2)
 for(const s of [-1,1]){
  k.box(0x7a5238,s*2.8,.09,deep-.45,2.1,.18,.5)
  for(let i=0;i<9;i++){const px=s*2.8-.88+i*.22,pz=deep-.45+.09*Math.sin(i*2.4);k.ball(0x5f9f63,px,.24,pz,.13,.12,.13);k.ball([0xff8fab,white,0xffd04f][i%3]!,px,.38+.03*(i%2),pz+.05,.075)}
 }
 for(const s of [-1,1])k.box(oak,s*.72,.62,1.6,.1,1.24,.1)
 k.box(oak,0,.98,1.6,1.9,.8,.07);root.add(k.bake('annex-lot'))
 wallSign(root,'별채가 들어설 자리',1.74,.62,0,.98,1.65,['#fff8ec','#b9814f','#7a4a2c'])
 return root
}
