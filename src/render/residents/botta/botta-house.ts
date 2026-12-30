import * as T from 'three'
import {bottaCenter,bottaHomes} from '../../../world/residents/botta/botta-village.ts'
import {lamps} from '../../grand-station/kit.ts'
import {joiner,type Joiner} from '../../parts/house-kit.ts'
import {wallSign} from '../../shops/shop-room.ts'
import {group} from '../../pets/toys.ts'
import {parking} from './botta-car.ts'
import {litGlass} from '../../parts/window-glow.ts'

// 보따 하우스: one two-storey home where four friends live together. One front
// door, one flat roof, four bedroom windows in their own colours, and on top
// the great knotted 보따리 it is named after. Their 티볼리
// has a parking space of its own beside it.
type Home=typeof bottaHomes[number]
const white=0xfff8ec,cream=0xffefcf,wood=0x8e5a3c,leaf=0x5fae55,glow=0xffe6ae,brick=0xe2644a
const blooms=[0xff6f9f,0xffd04f,0xffffff,0xa98be8],rooms=[-3.15,-1.1,1.1,3.15],butter=0xffdc8a,centre=-1.15
const dark=(c:number,k:number)=>new T.Color(c).multiplyScalar(k).getHex()
function pane(g:T.Group,x:number,y:number,z:number,w:number,h:number){const m=new T.Mesh(new T.BoxGeometry(w,h,.05));m.position.set(x,y,z);litGlass(m,glow,.12,1);g.add(m)}
function flowers(k:Joiner,x:number,y:number,z:number,w:number,n:number,from:number){
 k.box(wood,x,y,z,w,.18,.24);for(let i=0;i<n;i++){const u=x+((i+.5)/n-.5)*w*.92;k.ball(leaf,u,y+.13,z,.1,.09,.12);k.ball(blooms[(i+from)%4]!,u,y+.23+.04*(i%2),z+.04,.075)}
}
// A bedroom: shutters, awning and flower box in its owner's colours.
function bedroom(k:Joiner,g:T.Group,h:Home,i:number){
 const y=3.74,z=1.62;pane(g,0,y,z,.72,.92)
 k.box(white,0,y+.5,z+.02,.88,.1,.12);k.box(white,0,y-.5,z+.04,.94,.1,.2);k.box(white,0,y,z+.03,.05,.92,.05);k.box(white,0,y,z+.03,.72,.05,.05)
 for(const s of [-1,1]){k.box(h.roof,s*.52,y,z,.25,.96,.07);for(let j=0;j<4;j++)k.box(dark(h.roof,.82),s*.52,y-.3+j*.2,z+.04,.19,.05,.03)}
 k.valance([h.accent,white],0,y+.55,z+.42,1.3,7,.15);k.box(h.accent,0,y+.62,z+.2,1.3,.06,.46,{rx:.32});flowers(k,0,y-.64,z+.16,1,6,i)
}
function living(k:Joiner,g:T.Group,x:number){
 pane(g,x,1.42,1.5,1.95,1.25);for(const s of [-1,1])k.box(white,x+s*1.02,1.42,1.53,.12,1.48,.16)
 for(const s of [-1,1])k.box(white,x,1.42+s*.68,1.53,2.16,.12,.18)
 for(const u of [-.32,.32])k.box(white,x+u,1.42,1.54,.05,1.25,.05);k.box(white,x,1.72,1.54,1.95,.05,.05);flowers(k,x,.62,1.68,2,11,x>0?1:3)
}
// A plain square house, soft at the edges: one white box and a yellow one on
// top, a flat roof to lie on, and a single front door for everybody.
function house(k:Joiner,g:T.Group){
 k.stones(0xd8c3a4,0,0,0,8.5,.28,3.2,1,.6,0x84776a)
 k.box(cream,0,1.42,0,8.3,2.4,3,undefined,.01);k.box(butter,0,3.75,0,8.55,2.3,3.22,undefined,.01)
 k.box(white,0,2.62,.02,8.68,.13,3.36);k.box(white,0,4.92,0,8.78,.2,3.44);k.box(0xd9a45f,0,5.01,0,8.4,.06,3.06)
 for(const s of [-1,1]){k.box(white,s*4.29,5.14,0,.2,.34,3.44);k.box(white,0,5.14,s*1.62,8.78,.34,.2)}
 // Upright cedar slats behind the door, a square canopy and the name.
 for(let i=0;i<15;i++)k.box(i%2?0xc98d5c:0xb97b4c,-1.12+i*.16,1.42,1.53,.14,2.36,.07)
 for(const s of [-1,1]){k.box(0x4f9a8a,s*.33,1.14,1.6,.64,1.76,.09);pane(g,s*.33,1.42,1.66,.36,.68);k.box(dark(0x4f9a8a,.8),s*.33,.66,1.66,.4,.42,.03);k.ball(0xf0c04f,s*.08,1.1,1.69,.05);k.box(white,s*.72,1.14,1.6,.12,1.88,.14)}
 k.box(white,0,2.08,1.6,1.56,.12,.14);k.box(0xe2d3b4,0,.14,1.86,2.3,.26,.5);k.box(brick,0,2.44,1.92,2.7,.16,.8);for(const s of [-1,1])k.box(wood,s*1.22,1.3,2.18,.09,2.2,.09)
 for(const s of [-1,1])living(k,g,s*2.72)
 // Up on the roof: a rail, a water tank, and a sunbed.
 for(const s of [-1,1])for(let i=0;i<7;i++)k.box(white,s*4.25,5.5,-1.5+i*.5,.05,.44,.05);for(const s of [-1,1])k.box(white,s*4.25,5.74,0,.07,.06,3.2)
 k.pole(0x7fc7e0,3.1,5.55,-.7,.55,1);k.pole(0x5fa9c6,3.1,6.09,-.7,.58,.12);k.ball(0x5fa9c6,3.1,6.15,-.7,.5,.16,.5)
 k.box(0xff9f7d,-3,5.24,.1,.7,.12,1.5);k.box(0xfff1d8,-3,5.42,-.65,.7,.1,.5,{rx:.7})
 lamps(g,0xffe2a0,[[-1.02,1.8,1.72],[1.02,1.8,1.72]],.1,.35,1.7)
 wallSign(g,'보따 하우스',2.1,.5,0,2.78,2.02,['#fff8ec','#e2644a','#7a3b2c'])
}
// The bundle sits on the flat roof, tied with two long ears.
function bundle(k:Joiner){
 k.within(0,-.42,-.1,{rz:-.05},()=>{
 const cloth=0xf0607f,spot=0xffe7b0
 k.loft(cloth,[[5.45,.5,.5],[5.6,.78,.7],[5.95,.98,.86],[6.35,.9,.8],[6.65,.55,.5],[6.82,.2,.2]],3,a=>1+.035*Math.cos(a*9))
 for(let i=0;i<14;i++){const a=i*2.4,y=5.75+(i%4)*.23,r=[.86,.96,.93,.72][i%4]!;k.ball(spot,r*Math.sin(a),y,r*.88*Math.cos(a),.1,.1,.06,{ry:a})}
 k.ball(cloth,0,6.92,0,.24,.2,.24);for(const s of [-1,1]){k.ball(cloth,s*.46,7.12,.02,.42,.2,.17,{rz:s*.45});k.ball(0xd9476a,s*.5,7.1,.12,.26,.1,.09,{rz:s*.45});k.ball(cloth,s*.3,6.72,.3,.12,.3,.08,{rz:s*.5})}
 })
}
// The washing line has a shirt for each of them.
function yard(k:Joiner){
 for(let i=0;i<5;i++){const x=-8.45+i*.565;k.box(white,x,.42,1.94,.17,.74,.05);k.cone(white,x,.86,1.94,.11,.16)}for(const y of [.28,.6])k.box(white,-7.3,y,1.9,2.6,.08,.05)
 for(const x of [-8.72,8.72]){for(let i=0;i<7;i++){const z=1.8-i*.6;k.box(white,x,.42,z,.05,.74,.17);k.cone(white,x,.86,z,.11,.16)}for(const y of [.28,.6])k.box(white,x,y,0,.05,.08,3.8)}
 for(const x of [-8.45,-5.75])k.pole(wood,x,1.05,-.7,.06,2.1)
 k.tube(0xefe6d2,.018,[[-8.45,2.02,-.7],[-7.1,1.88,-.7],[-5.75,2.02,-.7]])
 for(const [i,h] of bottaHomes.entries()){const x=-8.03+i*.62;k.box(h.roof,x,1.56,-.7,.4,.54,.05);for(const s of [-1,1])k.box(h.roof,x+s*.24,1.7,-.7,.18,.2,.05,{rz:-s*.5});k.box(h.accent,x,1.5,-.67,.28,.12,.03)}
 k.box(0x8a5d3d,-7.1,.1,.85,2.4,.16,1);for(let i=0;i<8;i++){const x=-8+(i%4)*.6,z=.6+(i/4|0)*.5;k.ball(i%2?0x6fbf5c:0x4d9450,x,.3,z,.17,.15,.17);if(i%3===0)k.ball(brick,x+.1,.36,z+.12,.07)}
}
export function bottaHouse(root:T.Group){
 const shared=group(root,bottaCenter.x,0,bottaCenter.z-2.9),home=group(shared,centre,0,0),k=joiner(577),out=joiner(587);shared.name='botta-shared-house'
 house(k,home);bundle(k);yard(out);parking(out,shared,5.95)
 for(const [i,h] of bottaHomes.entries()){
  const room=group(home,rooms[i]!,0,0);room.name='botta-house-'+h.id // stable name, now a bedroom
  k.within(rooms[i]!,0,0,{},()=>bedroom(k,room,h,i))
 }
 home.add(k.bake('botta-hall'));shared.add(out.bake('botta-yard'))
 return shared
}
