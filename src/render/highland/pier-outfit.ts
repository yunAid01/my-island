import type {Object3D} from 'three'
import {hillPier,hillShelter} from '../../world/homestead/hill-park.ts'
import {brass,cream,darkOak,hoop,iron,panes,railJoiner,turned} from '../island-rail/parts.ts'
import {cover} from '../people/walker-window.ts'

const teal=0x285b5c,paint=0xc84e32,rope=0xe4c48c,oak=0x996038
const half=Math.PI/2
export function pierOutfit(root:Object3D){
 const k=railJoiner(740),glass=panes(),d=hillPier,y=d.y
 const {x,z,w}=hillShelter
 const sx=w*.43,sz=hillShelter.d*.42
 // Eave beams, brackets and a weatherproof copper ridge over the open shelter.
 for(const s of [-1,1]){
  const end=z+s*sz
  k.box(darkOak,x,y+2.45,end,w+.52,.17,.19)
  for(const a of [-1,1]){
   k.box(oak,x+sx*a*.8,y+2.17,end,.133,.84,.15,{rz:a*.78})
   k.box(teal,x+sx*a,y+.41,end,.237,.24,.237)
   k.pole(brass,x+sx*a,y+.4,end+s*.123,.041,.025,{rx:half})
   k.box(teal,x+a*(w*.5+.25)/2,y+2.73,z+s*1.795,w*.5+.4,.15,.115,{rz:-a*.31})
  }
  k.box(0x2d6566,x+s*(w*.5+.27),y+2.36,z,.14,.14,3.75)
  k.pole(brass,x,y+3.075,z+s*1.86,.105,.11,{rx:half})
 }
 // Cross-braced front beam and rubber fenders lashed to the outboard piles.
 const f=d.front
 k.box(darkOak,x-2.7,y-.245,f+.25,10,.25,.22)
 for(const s of [-1,1]){
  const p=16.2+s*4.45
  for(const t of [-1,1])k.box(oak,16.2+s*2.225,y-.665,f+.6+t*.07,4.48,.135,.135,{rz:t*.16})
  for(let j=0;j<3;j++)hoop(k,rope,p,y-.38-j*.084,f+.6,.27,.042,{rx:half})
  hoop(k,iron,p,y-.47,f-.055,.31,.095)
  for(const t of [-1,1])k.tube(rope,.028,[[p+t*.2,y-.23,f-.05],[p+t*.14,y+.08,f+.05],[p,y+.09,f+.13]],5)
  k.pole(iron,p,y+.15,f+.26,.085,.29);k.pole(iron,p,y+.28,f+.26,.055,.46,{rz:half})
 }
 for(const side of [-1,1]){
  const u=side<0?d.left+.09:d.right-.09
  for(const v of [d.back-.24,d.front+1.42]){
   turned(k,teal,u,y,v,[[.14,0],[.13,.2],[.08,.24],[.08,1.36],[.16,1.42]],10)
   k.box(brass,u,y+1.44,v,.37,.09,.37)
   glass.box(u,y+1.67,v,.25,.41,.25)
   k.cone(teal,u,y+1.96,v,.31,.2);k.ball(brass,u,y+2.1,v,.06)
   for(const a of [-1,1])for(const b of [-1,1])k.box(iron,u+.13*a,y+1.67,v+.13*b,.026,.47,.026)
  }
 }
 // Lifebuoy on the railing and a spoked reel beside the bench. Keep the
 // middle of the seaward edge clear of props, all the way to the wheel stop.
 const ringX=d.left+.18,ringZ=f+3.65
 hoop(k,paint,ringX,y+.56,ringZ,.39,.097,{ry:half})
 for(const s of [-1,1]){
  k.box(cream,ringX,y+.56+s*.39,ringZ,.19,.18,.19)
  k.box(cream,ringX,y+.56,ringZ+s*.39,.19,.19,.18)
 }
 const q=x-.7,b=z-.91
 k.box(teal,q,y+.12,b,1.13,.2,.46)
 for(const a of [-1,1]){
  const u=q+a*.43
  k.box(oak,u,y+.49,b,.1,1,.19)
  hoop(k,darkOak,u,y+.61,b,.36,.038,{ry:half})
  for(let j=0;j<4;j++)k.box(brass,u,y+.61,b,.055,.69,.043,{rx:j*Math.PI/4})
 }
 k.pole(iron,q,y+.61,b,.075,1.12,{rz:half})
 for(let j=0;j<9;j++)hoop(k,rope,q-.33+j*.081,y+.61,b,.225,.044,{ry:half})
 for(const h of [.25,1])k.box(teal,x-1,y+h,z+.3,.36,.11,1)
 for(const s of [-1,0,1]){
  const a=x-1,v=z+.3+s*.3
  k.pole(darkOak,a,y+.5,v,.039,.96)
  k.pole(iron,a,y+1.48,v,.022,1.24)
  hoop(k,brass,a-.075,y+.62,v,.102,.023)
  k.ball(s?paint:cream,a,y+2.11,v,.045)
 }
 const model=k.bake('north-pier-outfit')
 cover(model);root.add(model);glass.light(root)
}
