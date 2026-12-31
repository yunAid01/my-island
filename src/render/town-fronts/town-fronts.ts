import {glasshouse} from '../plaza-gardens/glasshouse.ts'
import {ladybirdHouse} from '../plaza-gardens/ladybird-house.ts'
import {bathFront} from '../bathhouse/front.ts'
import {cameraHouse} from '../photo-house/front.ts'
import * as T from 'three'
import {ground,rise,span} from '../../world/travel/journey.ts'
import {town,type TownKey} from '../../world/plaza/new-town.ts'
import {group,shape} from '../pets/toys.ts'
import {joiner,slope} from '../parts/house-kit.ts'
import {litGlass} from '../parts/window-glow.ts'
import {wallSign} from '../shops/shop-room.ts'
import {aquariumFront} from '../harbor-town/aquarium-front.ts'
import {turned,snow,coin,gold,windowFrame,wood,glass,dark,pickHead,disc} from './parts.ts'
import {hammerFront} from '../hammer-shop/front.ts'
import {mine} from './mine.ts'
import {exchangeWings} from './exchange-wings.ts'
import {exchangeRear} from './exchange-rear.ts'
export {oreCart} from './mine.ts'
export {pickHead,coin,gem} from './parts.ts'
function exchange(site:T.Group){
 const g=group(site);g.scale.setScalar(2)
 const k=joiner(71),w=2.72,stone=0xf0dfbd,trim=0xd9bd8c,roof=[0x2f7a66,0x286b59,0x3b8c76]
 exchangeWings(k,stone,trim)
 k.stones(0xbfae90,0,0,0,6.05,.34,4.05,2,.55,0x7d6d58)
 for(let i=0;i<3;i++)k.box(0xe3d0a8,0,.06+.12*i,2.3-.2*i,3.82-.2*i,.13,.42,undefined,.03)
 // The masonry reaches the eaves; the cornice is seated on the wall
 // rather than leaving a hollow gap below the roof.
 k.box(stone,0,1.76,-.42,w*2,2.86,2.7,undefined,0)
 k.box(trim,0,3.11,-.42,w*2+.14,.18,2.84)
 k.box(trim,0,3.2,-.42,w*2+.26,.08,2.93)
 // The rear and side elevations have the same masonry and framed glazing.
 for(const side of [-1,1]){
  k.within(side*(w+.008),0,-.42,{ry:side*Math.PI/2},()=>{
   k.box(0x9cbab4,0,1.76,.035,1.04,1.28,.08)
   windowFrame(k,trim,0,1.76,.1,1.04,1.28)
   for(const end of [-1,1])for(let row=0;row<8;row++)k.box(row%2?0xe3cda3:0xead7b0,end*1.18,.5+row*.32,.035,row%2?.32:.44,.29,.09)
  })

 }
 exchangeRear(k,trim)
 // Courses of dressed stone on the corners.
 for(const s of [-1,1])for(let j=0;j<8;j++)k.box(j%2?0xe3cda3:0xead7b0,s*(w-.16),.5+j*.32,.93,j%2?.46:.62,.29,.09,undefined,.03)
 for(const s of [-1,1])for(let j=0;j<8;j++)k.box(j%2?0xe3cda3:0xead7b0,s*(w+.01),.5+j*.32,.7,.07,.29,j%2?.4:.56,undefined,.03)
 // Four columns carry the porch: base, gently swelling shaft, collar and cap.
 for(const x of [-2.36,-1.02,1.02,2.36]){
  k.box(trim,x,.42,1.52,.5,.17,.5)
  turned(k,0xfff3d9,x,.5,1.52,[[0,0],[.22,0],[.23,.06],[.185,.12],[.19,.8],[.165,1.98],[.2,2.03],[.2,2.09],[.16,2.12],[.24,2.24],[0,2.24]])
  k.box(trim,x,2.79,1.52,.52,.1,.52)
 }
 k.box(stone,0,2.99,1.5,5.55,.32,.52);k.box(trim,0,3.17,1.52,5.75,.1,.66);k.box(trim,0,2.86,1.52,5.6,.05,.6)
 for(let i=0;i<23;i++)k.box(trim,-2.64+i*.24,3.08,1.79,.11,.09,.06)
 // One roof: the ridge runs back from the pediment.
 const line=slope(2.98,1.34,6,.06)
 k.within(0,0,.12,{},()=>{k.gable({line,y:3.2,half:1.95,fill:stone,wall:1.72,trim:trim,colors:roof,tile:'square',step:.34});k.snow(snow,line,3.2,1.95,.2,false)})
 coin(k,0,3.82,1.93,.42)
 for(const s of [-1,1])for(let j=0;j<3;j++)k.ball(0x6f9f5c,s*(.62+j*.2),3.62-.03*j,1.91,.13,.055,.03,{rz:s*(.5-.2*j)})
 // Double door under a stepped lintel, brass handles.
 k.box(trim,0,1.62,.95,1.7,2.34,.12);for(const s of [-1,1]){
  k.box(0x1f6a58,s*.36,1.42,1.02,.68,1.94,.1);k.box(0x2b8069,s*.36,.82,1.075,.48,.5,.04);k.pole(gold,s*.1,1.35,1.11,.022,.42)
  windowFrame(k,trim,s*1.76,1.72,.95,.92,1.36);for(let j=0;j<5;j++)k.ball(j%2?0xe8736a:0xffd36a,s*1.76-.4+j*.2,.98+.04*(j%2),1.14,.075);k.box(wood,s*1.76,.86,1.12,1.14,.17,.24);for(let j=0;j<8;j++)k.ball(0x5b9a55,s*1.76-.46+j*.13,.95,1.13,.09,.06,.08)
 }
 // The morning's prices are chalked up beside the steps; a brass bell above.
 // The menu stays on the solid veranda, on a real A-frame easel.
 k.within(-2.69,.34,1.87,{},()=>{
  for(const x of [-.25,.25]){
   k.box(wood,x,.39,.035,.065,.8,.07,{rx:-.08})
   k.box(wood,x,.39,-.045,.065,.8,.07,{rx:.08})
  }
  k.box(wood,0,.48,.065,.64,.76,.07);k.box(0x2d4a45,0,.49,.105,.54,.64,.03)
  for(let j=0;j<4;j++){k.box(0xf5efdc,-.13,.72-j*.145,.128,.18,.028,.01);k.box(j%2?0x7db4e8:0xf08a78,.12,.72-j*.145,.128,.13,.04,.01)}
 })
 k.within(2.75,.335,1.79,{},()=>k.pot(0xd9bd8c,0x4d9450,0xffc55f,0,0,.95))
 k.box(gold,0,2.6,1.86,2.56,.59,.05);for(const s of [-1,1])k.pole(gold,s*.7,2.86,1.86,.018,.12)
 g.add(k.bake('exchange-building'))
 for(const s of [-1,1]){glass(g,s*1.76,1.72,.93,.9,1.34);glass(g,s*.36,1.82,1.075,.44,.86)}
 wallSign(g,'꾸익 거래소',2.46,.49,0,2.6,1.9,['#2b7a66','#e8b14a','#fff4d8'])
}
function pets(g:T.Group){
 const k=joiner(83),w=1.72,wall=0xffe3dc,trim=0xfff7ea,rose=0xd9628a,roof=[0xe98aa5,0xdf7896,0xf2a3b8]
 k.stones(0xd8b8a4,0,0,0,4.0,.26,3.5,2,.42,0x8d6a5e)
 k.box(0xf0d6c0,0,.1,1.86,1.3,.18,.4)
 k.within(0,0,-.12,{},()=>k.clapboard(wall,.24,2.62,w,1.36,10,0xc79a92))
 for(const s of [-1,1])for(const z of [-1.44,1.22])k.box(trim,s*w,1.56,z,.17,2.7,.17)
 const line=slope(1.98,1.52,6,.34)
 k.within(0,0,-.1,{},()=>{k.gable({line,y:2.84,half:1.72,fill:wall,wall:1.44,trim,colors:roof,tile:'round',step:.3});k.snow(snow,line,2.84,1.72,.18,false)})
 // Two lop ears grow out of the ridge, lined in pink.
 for(const s of [-1,1]){
  k.tube(0xfff4ea,.2,[[s*.28,4.18,.62],[s*.5,4.74,.6],[s*.86,4.93,.62],[s*1.16,4.6,.66],[s*1.2,4.12,.7]],12)
  k.ball(0xfff4ea,s*1.2,4.06,.7,.2,.24,.2)
  k.tube(0xf3b0b0,.09,[[s*.62,4.78,.76],[s*.88,4.8,.79],[s*1.07,4.55,.83],[s*1.12,4.2,.87]],8)
 }
 // Awning, door with a small pet door, and the display window.
 k.valance([rose,trim],0,2.42,1.8,3.5,14,.23);k.box(rose,0,2.56,1.52,3.56,.08,.66,{rx:.32});k.box(trim,0,2.7,1.24,3.6,.12,.12)
 k.box(trim,-.86,1.26,1.27,1.06,2.02,.1);k.box(0x3f8a84,-.86,1.2,1.33,.86,1.86,.08);k.ball(gold,-.54,1.16,1.4,.05)
 k.box(trim,-.86,.56,1.38,.46,.52,.04);k.box(0x2f6d68,-.86,.55,1.4,.36,.42,.04)
 windowFrame(k,trim,.78,1.5,1.28,1.3,1.28)
 k.box(wood,.78,.72,1.42,1.6,.18,.34);for(let j=0;j<7;j++){k.ball(0x5b9a55,.12+j*.22,.86,1.42,.12,.09,.12);k.ball([0xffffff,0xf7a9c0,0xffd36a][j%3]!,.12+j*.22,.95,1.47+.05*(j%2),.06)}
 // Plush toys behind the glass and a bone-shaped bench outside.
 for(const [x,c,e] of [[.42,0xfff4e6,0xe3c9b6],[.84,0xd9a066,0x8a5a36],[1.2,0xb7c7d8,0x7f93aa]] as const){k.ball(c,x,1.02,1.26,.14,.16,.09);k.ball(c,x,1.26,1.27,.13,.12,.09);for(const s of [-1,1])k.ball(e,x+s*.1,1.36,1.27,.045,.06,.03)}
 k.pot(0xf7c4cf,0x4d9450,0xff9ab2,-1.72,1.72,1.15);k.pot(trim,0x4d9450,0xffd36a,1.78,1.74,1.05)
 // Paw sign on the gable.
 k.ball(rose,0,3.3,1.4,.27,.22,.05);for(const [x,y] of [[-.28,3.55],[-.1,3.68],[.1,3.68],[.28,3.55]] as const)k.ball(rose,x,y,1.4,.08,.1,.05)
 g.add(k.bake('pet-shop-building'))
 glass(g,.78,1.5,1.24,1.28,1.26);glass(g,-.86,1.66,1.375,.5,.62)
 wallSign(g,'몽실 펫 숍',1.9,.34,0,2.94,1.44,['#fff5e6','#d9628a','#8c3a5a'])
}
function mineshop(g:T.Group){
 const k=joiner(97),w=1.92,oak=0xa9703f,roof=[0x6f7f8f,0x627182,0x8090a0]
 k.stones(0x8f8a84,0,0,0,4.4,.3,3.5,2,.46,0x4a4541)
 for(let i=0;i<6;i++)k.box(i%2?0xb78150:0xa9723f,-1.6+i*.64,.32,1.45,.62,.07,.62)
 k.within(0,0,-.2,{},()=>{k.box(0x5d3d2a,0,1.45,0,w*2-.14,2.4,2.5);k.logs(oak,0xe3b87c,.3,7,.17,w,1.24)})
 const line=slope(1.95,1.02,5,.12)
 k.within(0,0,.1,{},()=>{k.gable({line,y:2.82,half:2.25,fill:oak,wall:1.86,trim:wood,colors:roof,tile:'square',step:.36,turn:true});k.snow(snow,line,2.82,2.25,.2,true)})
 for(const s of [-1,1]){k.pole(wood,s*1.9,1.6,1.62,.09,2.5);k.box(wood,s*1.66,2.62,1.62,.1,.56,.1,{rz:s*.75})}
 k.box(wood,0,2.84,1.62,4.3,.17,.18)
 k.box(dark,-.7,1.24,1.2,.98,1.9,.12);for(let i=0;i<4;i++)k.box(0x8a5a36,-1.02+i*.215,1.22,1.27,.2,1.78,.06);for(const y of [.72,1.78])k.box(0x4c5259,-.7,y,1.31,.86,.08,.03);k.ball(0xc3ccd0,-.4,1.22,1.33,.05)
 windowFrame(k,wood,.82,1.55,1.16,.98,.86)
 // Crossed pickaxes over the door, a rack of ore below the window.
 for(const s of [-1,1])k.within(0,3.36,1.98,{rz:s*.72},()=>{k.pole(0xb07a45,0,0,s*.05,.042,1.2);pickHead(k,0x8f9aa6,0,.5,s*.05,1)})
 k.crate(0xb57f4b,.42,.36,1.5,.42,.1);k.crate(0xc08a55,.98,.36,1.52,.42,-.08)
 for(const [x,c] of [[.42,0x3f3d47],[.98,0xc98b5a]] as const)for(let i=0;i<6;i++){const a=i*2.4;k.box(c,x+.1*Math.cos(a),.8+.05*(i%2),1.5+.1*Math.sin(a),.15,.13,.14,{rx:a,ry:a*1.7},.16)}
 k.barrel(0xa9744a,0x5a666a,1.72,1.45,.68)
 k.stones(0x9a928a,1.32,3.2,-.55,.52,1.1,.52,5,.26,0x4a4541);k.box(0x6b645e,1.32,4.33,-.55,.64,.09,.64);k.box(snow,1.32,4.4,-.55,.58,.08,.58)
 k.pole(0x4a3b36,-1.72,2.46,1.62,.02,.34);k.cone(0x4a3b36,-1.72,2.32,1.62,.14,.13);k.pole(0x4a3b36,-1.72,2.04,1.62,.09,.04)
 k.box(wood,.55,2.42,2.1,2.0,.54,.05);for(const s of [-1,1])k.pole(dark,.55+s*.7,2.72,2.1,.016,.12)
 g.add(k.bake('mine-shop-building'))
 glass(g,.82,1.55,1.12,.96,.84);const lamp=shape(g,disc,0xffcb55,-1.72,2.16,1.62,.085,.2,.085);litGlass(lamp,0xffcb55,.12,1.3)
 wallSign(g,'곡괭이 상회',1.9,.44,.55,2.42,2.14,['#e9c48c','#7b4a33','#4b3029'])
}
const builders:Record<TownKey,(g:T.Group)=>void>={exchange,pets,mineshop,mine,aquarium:aquariumFront,garden:glasshouse,insectarium:ladybirdHouse,studio:cameraHouse,hammers:hammerFront,sauna:bathFront}
export function townFront(home:T.Object3D,key:TownKey){
 const s=town[key],root=group(home,s.x/span,(ground('home',0,s.x,s.z+s.d+.4)??0)/rise,s.z/span)
 root.scale.set(1/span,1/rise,1/span);root.name='town-'+key
 builders[key](root)
 return root
}
