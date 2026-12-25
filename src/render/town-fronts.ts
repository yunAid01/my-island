import * as T from 'three'
import {ground,rise,span} from '../world/journey.ts'
import {town,type TownKey} from '../world/new-town.ts'
import {group,shape} from './toys.ts'
import {joiner,slope} from './house-kit.ts'
import {litGlass} from './window-glow.ts'
import {wallSign,type Kit} from './shop-room.ts'
import {block,carveOut,melt,sculpt,type Field} from './soft-form.ts'
import {mix} from './animal-crew.ts'
import {aquariumFront} from './harbor-town/aquarium-front.ts'

// The outsides of the exchange, the pet shop, the mine and its shop. Each is
// baked into one mesh, plus its lit glass and one painted sign.
const wood=0x7b4a33,dark=0x4b3029,gold=0xe8b14a,snow=0xf6fcff
const pane=new T.BoxGeometry(1,1,1),disc=new T.CylinderGeometry(1,1,1,28)
const glass=(g:T.Group,x:number,y:number,z:number,w:number,h:number)=>litGlass(shape(g,pane,0xffdf9c,x,y,z,w,h,.04),0xffd98a)
const turned=(k:Kit,c:number,x:number,y:number,z:number,rows:readonly (readonly [number,number])[],segments=20)=>{
 const g=new T.LatheGeometry(rows.map(([r,h])=>new T.Vector2(r,h)),segments);k.put(g,c,x,y,z);g.dispose()
}
function windowFrame(k:Kit,c:number,x:number,y:number,z:number,w:number,h:number,bars=1){
 for(const s of [-1,1]){k.box(c,x+s*(w/2+.045),y,z,.1,h+.18,.12);k.box(c,x,y+s*(h/2+.045),z,w+.18,.1,.12)}
 for(let i=1;i<=bars;i++)k.box(c,x-w/2+w*i/(bars+1),y,z,.045,h,.07)
 k.box(c,x,y+h*.16,z,w,.045,.07);k.box(c,x,y-h/2-.12,z+.06,w+.32,.07,.2)
}
// The two-pointed head of a pickaxe, socket at the origin, points left and right.
export function pickHead(k:Kit,c:number,x:number,y:number,z:number,s:number,edge=c){
 const cut=new T.Shape();cut.moveTo(-.52,-.17);cut.quadraticCurveTo(-.2,.1,0,.11);cut.quadraticCurveTo(.2,.1,.52,-.17);cut.quadraticCurveTo(.18,-.03,.08,-.05);cut.lineTo(-.08,-.05);cut.quadraticCurveTo(-.18,-.03,-.52,-.17)
 const g=new T.ExtrudeGeometry(cut,{depth:.05,bevelEnabled:true,bevelSize:.018,bevelThickness:.022,bevelSegments:2,curveSegments:10});g.translate(0,0,-.025);g.scale(s,s,s)
 k.put(g,c,x,y,z,undefined,0,p=>Math.abs(p.x)>.36*s?1.28:1);g.dispose();k.box(edge,x,y+.03*s,z,.17*s,.21*s,.15*s)
}
// A golden acorn, the exchange's own coin.
export function coin(k:Kit,x:number,y:number,z:number,s:number){
 const plate=new T.CylinderGeometry(s,s,.09,30),rim=new T.TorusGeometry(s*.93,.05,8,34)
 k.put(plate,0xf2c65f,x,y,z,{rx:Math.PI/2},0);k.put(rim,0xd6983a,x,y,z+.04,undefined,0);plate.dispose();rim.dispose()
 const nut=new T.LatheGeometry([[0,-.42],[.09,-.36],[.27,-.14],[.32,.08],[.3,.16],[0,.16]].map(([r,h])=>new T.Vector2(r!*s,h!*s)),18)
 nut.scale(1,1,.42);k.put(nut,0xb9743a,x,y-.02*s,z+.055);nut.dispose()
 const cap=new T.LatheGeometry([[.37,.1],[.39,.17],[.33,.32],[.18,.42],[.06,.45],[.05,.58],[0,.58]].map(([r,h])=>new T.Vector2(r!*s,h!*s)),18)
 cap.scale(1,1,.46);k.put(cap,0x7a4a2b,x,y-.02*s,z+.055);cap.dispose()
}
function exchange(g:T.Group){
 const k=joiner(71),w=2.72,stone=0xf0dfbd,trim=0xd9bd8c,roof=[0x2f7a66,0x286b59,0x3b8c76]
 k.stones(0xbfae90,0,0,0,6.05,.34,4.05,2,.55,0x7d6d58)
 for(let i=0;i<3;i++)k.box(0xe3d0a8,0,.06+.12*i,2.3-.2*i,2.7-.18*i,.13,.42,undefined,.03)
 k.box(stone,0,1.62,-.42,w*2,2.6,2.7,undefined,0)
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
 k.within(-2.45,.34,2.25,{ry:.28,rx:-.12},()=>{k.box(wood,0,.5,0,.86,.98,.07);k.box(0x2d4a45,0,.52,.04,.72,.8,.03)
  for(let j=0;j<4;j++){k.box(0xf5efdc,-.18,.8-j*.17,.06,.24,.035,.01);k.box(j%2?0x7db4e8:0xf08a78,.16,.8-j*.17,.06,.16,.05,.01)}})
 k.pot(0xd9bd8c,0x4d9450,0xffc55f,2.5,2.3,1.35)
 k.box(gold,0,2.6,1.86,1.96,.52,.05);for(const s of [-1,1])k.pole(gold,s*.7,2.86,1.86,.018,.12)
 g.add(k.bake('exchange-building'))
 for(const s of [-1,1]){glass(g,s*1.76,1.72,.93,.9,1.34);glass(g,s*.36,1.82,1.075,.44,.86)}
 wallSign(g,'꾸익 거래소',1.86,.42,0,2.6,1.9,['#2b7a66','#e8b14a','#fff4d8'])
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
// A crag that rises out of the lawn: rounded shoulders on three ledges, worn
// grooves down the sides, moss where it is flat and snow on the crown.
const stoneSkin=new T.MeshStandardMaterial({vertexColors:true,roughness:.94})
function crag(){
 const groove:Field=(x,y,z)=>.045*Math.sin(Math.atan2(z,x)*13+Math.sin(y*2.1)*1.4)*Math.min(1,Math.max(0,y))+.05*Math.sin(x*1.9+z*2.3+y*1.3)
 const mass=melt(.34,
  block(-.2,.75,-.35,3.75,.95,2.35,.6),block(.3,2.0,-.75,2.85,.75,1.75,.6),block(-.55,3.15,-1.0,1.75,.6,1.15,.55),
  block(0,1.5,1.25,1.95,1.55,.95,.4),block(-3.1,.7,.9,1.0,.8,1.15,.45,.2),block(3.1,.55,.75,.95,.7,1.1,.4,-.15),block(2.35,1.55,-.2,1.2,.6,1.35,.45))
 const worn:Field=(x,y,z)=>mass(x,y,z)+groove(x,y,z)
 const rock=carveOut(worn,block(0,.9,2.2,1.15,1.35,1.7,.12),.06)
 const flat=(x:number,y:number,z:number)=>{const e=.12;return (rock(x,y+e,z)-rock(x,y-e,z))/(2*e)}
 const paint=(x:number,y:number,z:number)=>{
  // Strata in two close greys, warmer towards the foot.
  const band=.5+.5*Math.sin(y*5.2+.8*Math.sin(x*1.1)+.6*Math.cos(z*1.3))
  let c=mix(0x938b99,0xb2a8ab,band*.8);c=mix(c,0xa08f80,Math.max(0,.75-y))
  const up=flat(x,y,z)
  return up>.55?mix(c,y>2.4?snow:0x86b562,(up-.55)*6):c
 }
 // The sculpting table is three and a half units wide, so it is made at a third.
 const n=3,small=(x:number,y:number,z:number)=>rock(x*n,y*n,z*n)/n
 const mesh=new T.Mesh(sculpt([{form:small,paint:(x,y,z)=>paint(x*n,y*n,z*n),cell:.046}]).scale(n,n,n),stoneSkin);mesh.castShadow=mesh.receiveShadow=true
 return mesh
}
export function gem(k:Kit,c:number,x:number,y:number,z:number,s:number,turn={},lean=0){
 const g=new T.CylinderGeometry(.34,.42,1,6,1),tip=new T.ConeGeometry(.34,.5,6)
 tip.translate(0,.75,0)
 for(const part of [g,tip]){part.scale(s,s*1.1,s);k.put(part,c,x,y,z,{...turn,rz:lean},.05,(_,n)=>.82+.36*Math.max(0,n.x*.5+n.y*.6));part.dispose()}
}
function mine(g:T.Group){
 const rock=crag();rock.name='mine-crag';g.add(rock)
 const k=joiner(113),z=2.56
 // The mouth: darkness first, then posts, lintel and planks behind them.
 k.box(0x1d1a24,0,1.12,1.0,2.5,2.5,.3,undefined,0)
 for(const s of [-1,1]){
  k.box(wood,s*1.22,1.22,z,.34,2.62,.36,{rz:s*-.05});k.box(0x8f5a3b,s*1.2,1.2,z+.4,.26,2.4,.28,{rz:s*-.05});k.box(wood,s*.93,2.12,z+.06,.17,.8,.2,{rz:s*.78})
  k.stones(0x9b929c,s*1.68,0,z-.05,.62,1.0,.9,3,.34,0x4d4852);k.stones(0xa79ea5,s*2.12,0,z+.02,.42,.55,.7,2,.3,0x4d4852);k.box(0xb8b0b6,s*1.68,1.03,z-.05,.7,.1,.98);k.box(0xb8b0b6,s*2.14,.58,z+.02,.5,.09,.78)
 }
 k.box(0x8f5a3b,0,2.52,z+.06,3.35,.36,.46,{rz:.012});k.box(wood,0,2.8,z+.02,2.9,.22,.62);k.box(snow,0,2.95,z+.02,2.75,.1,.58)
 for(const x of [-1.22,1.22])k.ball(0x4c5259,x,2.52,z+.31,.055)
 // Rails run out of the dark to a buffer; the loaded cart waits on them.
 for(let i=0;i<10;i++)k.box(0x6d4a34,0,.05,z-1.2+i*.24,1.12,.07,.13,{ry:.04*Math.sin(i*2)},.1)
 for(const s of [-1,1])k.box(0x8a929b,s*.36,.12,z-.1,.06,.07,2.5)
 gem(k,0xb183e0,-2.95,.3,z-.25,.62,{},.25);gem(k,0xc79bee,-2.62,.2,z-.05,.42,{},-.3);gem(k,0x9a6bd0,-3.3,.2,z-.1,.4,{},.5)
 gem(k,0xe2506c,2.35,1.95,1.25,.4,{rx:.5},-.3);gem(k,0xf07f92,2.62,1.9,1.2,.27,{rx:.6},-.6);gem(k,0x77c9d8,-1.55,2.95,1.35,.36,{rx:.3},.25);gem(k,0x9ddbe6,-1.85,2.85,1.3,.24,{rx:.4},.6)
 for(const s of [-1,1]){k.pole(0x4a3b36,s*1.2,2.2,z+.62,.016,.3);k.cone(0x4a3b36,s*1.2,2.06,z+.62,.13,.12);k.pole(0x4a3b36,s*1.2,1.8,z+.62,.085,.035)}
 k.box(wood,0,2.6,z+.42,2.22,.58,.05)
 g.add(k.bake('mine-portal'))
 for(const s of [-1,1])litGlass(shape(g,disc,0xffcb55,s*1.2,1.92,z+.62,.078,.19,.078),0xffcb55,.3,1.5)
 const cart=oreCart(131);cart.position.set(3.1,.02,z+.55);cart.rotation.y=-.5;cart.scale.setScalar(.86);g.add(cart)
 wallSign(g,'반짝이 광산',2.1,.46,0,2.6,z+.46,['#6f4630','#e8b14a','#fff0cd'])
}
// Riveted tub on four spoked wheels, heaped with ore.
export function oreCart(seed:number){
 const k=joiner(seed),steel=0x6f7a86
 for(const s of [-1,1]){
  k.box(steel,s*.46,.66,0,.07,.62,1.24,{rz:-s*.16});k.box(steel,0,.66,s*.6,.94,.62,.07,{rx:s*.14})
  k.box(0xc97f42,s*.52,.98,0,.1,.09,1.42);k.box(0xc97f42,0,.98,s*.67,1.1,.09,.1)
  for(let i=-2;i<=2;i++)k.ball(0xc3ccd0,s*.515,.72,i*.25,.028)
  for(const e of [-1,1]){const w=new T.TorusGeometry(.17,.045,7,18);k.put(w,0x454b54,s*.36,.2,e*.36,{ry:Math.PI/2});w.dispose();for(let j=0;j<4;j++)k.pole(0x59616b,s*.36,.2,e*.36,.018,.32,{rx:j*Math.PI/4});k.ball(0x8a929b,s*.4,.2,e*.36,.05)}
  k.pole(0x59616b,0,.2,s*.36,.03,.74,{rz:Math.PI/2})
 }
 k.box(0x59616b,0,.38,0,.74,.07,1.1)
 const ore=[0x4a4751,0x5b5762,0xc98b5a,0x8f8a94,0xf2c65f,0x4a4751]
 for(let i=0;i<24;i++){const a=i*2.4,r=.075*Math.sqrt(i);k.box(ore[i%6]!,Math.cos(a)*r*.95,1.0+.16*(1-i/24)+.03*k.roll(),Math.sin(a)*r*1.45,.22,.18,.2,{rx:a,ry:a*1.3},.14)}
 gem(k,0xe2506c,.12,1.12,.16,.2,{ry:.4},.5)
 const m=k.bake('ore-cart');return m
}
const builders:Record<TownKey,(g:T.Group)=>void>={exchange,pets,mineshop,mine,aquarium:aquariumFront}
export function townFront(home:T.Object3D,key:TownKey){
 const s=town[key],root=group(home,s.x/span,(ground('home',0,s.x,s.z+s.d+.4)??0)/rise,s.z/span)
 root.scale.set(1/span,1/rise,1/span);root.name='town-'+key
 builders[key](root)
 return root
}
