import * as T from 'three'
import {joiner,type Joiner} from '../parts/house-kit.ts'
import {blue,lampPost,lamps,stone,type Lamps} from '../harbor-town/masonry.ts'
import {group} from '../pets/toys.ts'
import {daisy} from '../flowers/flower-models.ts'
import {wallSign} from '../shops/shop-room.ts'
import {crown,greens,lathe,mushroom} from './plants.ts'

// The insect house is a ladybird sitting among honeycombs: a red spotted dome
// for a back, a dark head with bright eyes for a porch, cells that glow.
const red=0xe4473f,ink=0x3a2c36,cream=stone.white,honey=0xf5b63c,comb=0xffd978,wax=0xd98f26
const wide=3.3,tall=2.75,eaves=2.45,round=new T.SphereGeometry(1,24,8)
// The body sits back from the porch so the face stands clear of the shell.
const back=-.7
const on=(k:Joiner,turn:number,down:number,build:()=>void)=>{
 // Stand on the shell: turn round it, then lean by the slope of the dome there.
 const y=tall*Math.cos(down),r=wide*Math.sin(down)
 k.within(0,eaves+y,0,{ry:turn},()=>k.within(0,0,r,{rx:Math.atan2(Math.sin(down)/wide,Math.cos(down)/tall)},build))
}
function hex(k:Joiner,c:number,x:number,y:number,z:number,r:number,d:number,turn=0){
 const g=new T.CylinderGeometry(r,r,d,6);g.rotateX(Math.PI/2);k.put(g,c,x,y,z,{rz:turn},.04);g.dispose()
}
function shell(k:Joiner,glow:Lamps){
 k.stones(stone.warm,0,0,.35,7.4,.34,6.9,1,.6,stone.shade)
 lathe(k,cream,0,.3,0,[[wide-.18,0],[wide-.1,.3],[wide-.14,eaves-.3],[0,eaves-.3]],40)
 lathe(k,blue.roof,0,.3,0,[[wide-.05,0],[wide+.02,.08],[wide+.02,.42],[wide-.1,.5]],40)
 const body=new T.SphereGeometry(1,44,18,0,Math.PI*2,0,Math.PI/2);body.scale(wide+.34,tall,wide+.34);k.put(body,red,0,eaves,0,undefined,0,p=>.84+.2*p.y/tall);body.dispose()
 lathe(k,0xb8322f,0,eaves-.16,0,[[wide-.2,0],[wide+.36,.02],[wide+.4,.14],[wide+.3,.24]],44)
 // The seam between the wing cases, and seven spots on each.
 for(let i=0;i<15;i++){const d=.04+i*.1;for(const a of [0,Math.PI])on(k,a,d,()=>k.box(ink,0,.27,0,.1,.12,.4))}
 for(const s of [-1,1])for(const [a,d,r] of [[.62,.62,.5],[1.35,.5,.42],[1.12,1.08,.56],[1.95,1.02,.5],[2.35,.56,.42],[2.7,1.12,.46],[.78,1.22,.3]] as const)on(k,s*a,d,()=>{const g=round.clone();g.scale(r,.17,r);k.put(g,ink,0,.27,0,undefined,0);g.dispose();k.ball(0x6d5866,-r*.3,.43,-r*.25,r*.24,.02,r*.15)})
 // Rounded windows of honeycomb between ribs of timber.
 for(const a of [-2.3,-1.65,-1.02,1.02,1.65,2.3])k.within(0,0,0,{ry:a},()=>{
  for(const [x,y] of [[-.4,1.2],[.4,1.2],[0,1.88]] as const){hex(k,wax,x,y,wide-.16,.45,.22,Math.PI/6*0);hex(k,cream,x,y,wide-.11,.37,.2)}
 })
 for(const a of [-2.3,-1.65,-1.02,1.02,1.65,2.3])for(const [x,y] of [[-.4,1.2],[.4,1.2],[0,1.88]] as const){const g=new T.CylinderGeometry(.33,.33,.04,6);g.rotateX(Math.PI/2);g.translate(x,y,wide+.01);glow.add(g,0,0,back,a);g.dispose()}
}
function head(k:Joiner,glow:Lamps){
 // The porch: a dark round head with a doorway for a smile.
 const z=3.35
 k.within(0,0,z,{},()=>{
  const g=new T.SphereGeometry(1,34,18,0,Math.PI*2,0,Math.PI*.5);g.scale(1.72,1.55,1.05);k.put(g,ink,0,1.95,-.35,undefined,0,p=>.95+.35*Math.max(0,p.y/1.5));g.dispose()
  for(const s of [-1,1]){
   k.box(ink,s*1.32,1.05,-.3,.62,2.1,1.05);k.box(0x57434f,s*1.32,.45,.25,.66,.22,.06);k.pole(gold,s*1.32,2.0,.27,.09,.04,{rx:Math.PI/2})
   // Eyes with a highlight, rosy cheeks, curling feelers with gold tips.
   k.ball(0xfffdf6,s*.74,2.72,.48,.36,.4,.16,{rx:-.3,ry:s*.25});k.ball(0x2b2028,s*.69,2.7,.62,.2,.25,.08,{rx:-.3,ry:s*.25});k.ball(0xffffff,s*.69-.07,2.8,.7,.075,.085,.03)
   k.ball(0xf58d86,s*1.24,2.32,.36,.2,.12,.07,{ry:s*.5})
   k.tube(ink,.07,[[s*.5,3.3,-.2],[s*.78,3.95,.05],[s*1.25,4.3,.2],[s*1.62,4.12,.25],[s*1.55,3.84,.25]],8);k.ball(gold,s*1.53,3.82,.26,.15)
  }
  k.tube(0xf7b0a4,.035,[[-.3,2.32,.7],[0,2.2,.73],[.3,2.32,.7]],6)
  // Round-topped double door of honey-coloured wood.
  k.box(ink,0,1.1,-.35,2.4,2.2,.8);k.box(wax,0,1.02,.08,1.95,2.05,.12);for(const s of [-1,1]){k.box(honey,s*.46,1.04,.16,.86,1.94,.08);hex(k,wax,s*.46,1.38,.2,.31,.06);k.ball(ink,s*.12,.98,.23,.06);for(let i=0;i<3;i++)hex(k,comb,s*.46+(i-1)*.22,.42,.2,.1,.04)
   const g=new T.CylinderGeometry(.24,.24,.03,6);g.rotateX(Math.PI/2);glow.add(g,s*.46,1.38,z+.245);g.dispose()}
  for(let i=0;i<3;i++)k.box(stone.white,0,.06+.09*i,.95-.24*i,2.5-.2*i,.13,.42)
 })
}
const gold=0xf2b63f
// Stacks of cells grow on both sides, some lit, some still sealed with wax.
function honeycomb(k:Joiner,glow:Lamps,side:number){
 const r=.62,cells=[[0,0],[1,0],[2,0],[0,1],[1,1],[0,2]] as const
 for(const [i,[c,row]] of cells.entries()){
  const x=side*(4.35+(c+row*.5)*r*1.76),y=.72+row*r*1.52,z=.9-.35*c-.2*row,d=2.6-.3*c-.35*row
  hex(k,honey,x,y,z-d/2+.4,r,d);hex(k,wax,x,y,z+.42,r*.86,.05);hex(k,comb,x,y,z+.44,r*.74,.06)
  if(i%3===1){k.ball(0xffc83d,x,y,z+.5,.2,.15,.15);for(const e of [-1,1])k.ball(ink,x+e*.09,y,z+.53,.035,.13,.12);for(const e of [-1,1])k.ball(0xf4fbff,x+e*.07,y+.17,z+.48,.13,.06,.08,{rz:e*.6});for(const e of [-1,1])k.ball(ink,x+e*.05,y+.03,z+.66,.025)}
  else{const g=new T.CylinderGeometry(r*.6,r*.6,.04,6);g.rotateX(Math.PI/2);glow.add(g,x,y,z+.475);g.dispose()}
 }
 k.ball(comb,side*4.35,.12,1.6,.3,.09,.2);for(let i=0;i<4;i++)k.ball(honey,side*(4.1+i*.55),.35-.05*i,1.5-.2*i,.07,.2,.07)
}
function caterpillar(k:Joiner,x:number,z:number){
 for(let i=0;i<7;i++){const y=.42+.16*Math.sin(i*1.35),u=x-i*.5,c=[0x9fd457,0x74c06a][i%2]!;k.ball(c,u,y,z-.12*Math.cos(i),.4,.4,.37);k.ball(0xffd95a,u,y+.36,z,.09);for(const s of [-1,1])k.ball(0xf08a4a,u,.1,z+s*.2,.1,.11,.09)}
 k.ball(0xf4d35e,x+.56,.72,z,.47,.45,.42);for(const s of [-1,1]){k.ball(ink,x+.72+s*.02,.82,z+.2+s*.15,.075,.1,.06);k.tube(ink,.025,[[x+.6,1.1,z+s*.14],[x+.68,1.38,z+s*.2],[x+.86,1.48,z+s*.24]],5);k.ball(red,x+.88,1.48,z+s*.24,.07)}
 k.ball(0xf58d86,x+.74,.62,z+.36,.1,.06,.05);k.box(red,x+.42,1.16,z,.42,.06,.42);k.pole(red,x+.42,1.3,z,.17,.3)
}
export function ladybirdHouse(site:T.Group){
 const g=group(site);g.scale.setScalar(1.08)
 const k=joiner(1409),glow=lamps();k.within(0,0,back,{},()=>shell(k,glow));head(k,glow);honeycomb(k,glow,-1);honeycomb(k,glow,1);caterpillar(k,-3.7,3.35)
 // Toadstools, giant daisies and grass at the feet of the walls.
 for(const [x,z,s,c] of [[3.5,3.3,1.15,0xf08a4a],[4.2,3.6,.8,0xf4c542],[4.75,3.1,1,0xd95f8c]] as const)mushroom(k,x,0,z,s,c)
 for(const [x,z,h,c] of [[5.4,3.2,2.1,0xffffff],[6.1,3.4,1.6,0xffb3cf],[-6.1,2.9,2.2,0xffffff],[-5.5,3.1,1.6,0xc7a6f0]] as const){k.pole(0x4c9a4e,x,h/2,z,.045,h);daisy(k,c,x,h,z+.05,4);k.within(x,.05,z,{},()=>crown(k,greens,0,0,0,4,.9,.13,.8,.2))}
 for(let i=0;i<14;i++){const a=.9+i*.35,x=(wide+.55)*Math.sin(a),z=(wide+.55)*Math.cos(a);crown(k,greens,x,.02,z+back,4,.55,.07,1,.2)}
 for(const s of [-1,1])lampPost(k,glow,s*2.6,4.25)
 g.add(k.bake('ladybird-house'));glow.light(g,0xffd98a,.12)
 wallSign(g,'꾸익 곤충원',1.7,.34,0,1.75,3.8,['#fffaf0','#e9b44a','#23508a']).name='insect-sign'
}
