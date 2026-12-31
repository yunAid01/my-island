import * as T from 'three'
import {railJoiner,turned,cut} from '../island-rail/parts.ts'
import {firedStone} from '../parts/material-grain.ts'
import {bead,loop,pebble,rock} from '../parts/soft-shapes.ts'
import type {Joiner} from '../parts/house-kit.ts'
import {hedge,planter,steppingStone,topiary} from './pieces/garden.ts'

// Low pieces for the home islands. Every post runs on below the lawn, so a
// fence down a bank still stands in the earth.
const deep=-.5,white=0xfff8ea,cream=0xf1e4cb,wood=0xd9a56e,honey=0xe6bb86,bark=0xa9744a,sawn=0xf0cd97,rope=0xe9d6a6
const {sin,cos,PI}=Math,flat={rz:PI/2}
function post(k:Joiner,c:number,x:number,h:number,r:number){
 turned(k,c,x,0,0,[[r,deep],[r*1.28,.02],[r*1.28,.09],[r,.13],[r,h-.12],[r*1.42,h-.09],[r*1.42,h-.045],[r*.7,h-.02]],10)
 bead(k,c,x,h+.035,0,r*1.12,r*1.05,r*1.12,2)
}
// Rounded pales, taller towards the posts, so the top runs in soft waves.
function pale(k:Joiner,c:number,x:number,h:number,w:number,z:number,foot=-.12){
 const s=new T.Shape();s.moveTo(-w,foot);s.lineTo(w,foot);s.lineTo(w,h-.13);s.quadraticCurveTo(w*.95,h-.045,0,h);s.quadraticCurveTo(-w*.95,h-.045,-w,h-.13);s.closePath()
 k.within(x,0,0,{},()=>cut(k,c,s,z,.045,.03,3))
}
function picket(k:Joiner){
 for(const x of [-.8,.8])post(k,white,x,.82,.066)
 for(const y of [.2,.49])k.box(cream,0,y,-.035,1.56,.08,.045)
 for(let i=0;i<6;i++){const x=-.6+i*.24;pale(k,white,x,.66+.34*x*x,.085,-.012);for(const y of [.2,.49])bead(k,0xd8c4a0,x,y,.036,.014,.014,.01,0)}
}
function logs(k:Joiner){
 for(const x of [-.8,.8]){
  turned(k,bark,x,0,0,[[.115,deep],[.12,.02],[.1,.12],[.095,.8],[.08,.84]],9);turned(k,sawn,x,0,0,[[.083,.835],[.075,.86],[0,.865]],9)
  loop(k,0xc98f58,x,.863,0,.045,.007,{rx:PI/2})
  for(const y of [.3,.63])for(const d of [-.022,.022])turned(k,rope,x,y+d,0,[[.099,-.02],[.117,0],[.099,.02]],9)
 }
 for(const [y,r,b] of [[.3,.055,-.018],[.63,.058,.02]] as const)k.tube(wood,r,[[-.8,y,0],[-.3,y+b,.012],[.3,y-b*.6,-.012],[.8,y,0]],7)
}
// Field stones set right through the wall, small ones packed under a capping.
function dryStone(k:Joiner){
 k.box(0x8f8779,0,.04,0,1.5,1.08,.3);k.box(0xcfc7b8,0,-.25,0,1.6,.5,.4)
 const tones=[0xe6dfd1,0xd2cabc,0xf1ebdf,0xc9c6bd]
 const courses=[[.05,.23,[.46,.34,.48,.32]],[.27,.2,[.3,.5,.36,.44]],[.455,.18,[.42,.3,.5,.38]]] as const
 courses.forEach(([y,h,widths],j)=>{let x=-.8;widths.forEach((w,i)=>{rock(k,tones[(i*3+j)%4]!,x+w/2,y+h/2-.03,0,w-.008,h+.012,.46+.035*sin(i*2.3+j),{power:4.5,rough:.05});x+=w})})
 let x=-.8;for(const [i,w] of [.56,.48,.56].entries()){k.box([0xf4eee2,0xeae2d3,0xf1e9db][i]!,x+w/2,.655,0,w-.012,.09,.52,undefined,.02);x+=w}
 for(const [x,z] of [[-.45,.235],[.38,-.235],[.1,.24]] as const)bead(k,0x9dbd6a,x,.6,z,.1,.025,.03,1)
}
function iron(k:Joiner){
 const c=0x4b5a64,gold=0xe8b650
 for(const x of [-.8,.8]){k.box(c,x,.23,0,.075,1.5,.075);k.box(c,x,.04,0,.12,.12,.12);k.box(c,x,.97,0,.11,.04,.11);bead(k,gold,x,1.045,0,.06,.06,.06,2)}
 for(const y of [.13,.6,.8])k.box(c,0,y,0,1.56,.04,.035)
 for(let i=1;i<8;i++){
  const x=-.8+i*.2,h=i%2?.93:.86
  k.pole(c,x,(h+.02)/2,0,.014,h-.02);k.cone(gold,x,h+.055,0,.032,.12);bead(k,gold,x,h,0,.026,.02,.026,0)
  loop(k,i%2?gold:c,x-.1,.7,0,.07,.011)
 }
 loop(k,c,.7,.7,0,.07,.011)
}
function bamboo(k:Joiner){
 for(let i=0;i<9;i++){
  const x=-.8+i*.2,h=.98+.09*cos(i*PI/4),c=i%2?0xcdca78:0xb9c464,r=.052
  turned(k,c,x,0,0,[[r,deep],[r,.22],[r*1.16,.235],[r,.25],[r*1.12,.6],[r*.93,h]],8)
  turned(k,0xf3e9b4,x,0,0,[[r*.94,h-.002],[r*.6,h+.006],[r*.55,h-.05],[0,h-.05]],8)
 }
 for(const y of [.36,.8]){
  for(const s of [-1,1])k.pole(0xc79a5c,0,y,s*.066,.024,1.6,flat)
  for(let i=0;i<9;i+=2)for(const s of [-1,1])k.box(0x5b4634,-.8+i*.2,y,s*.092,.022,.085,.016,{rz:s*.75})
 }
}
// The two leaves stand open, clear of the way through.
function gate(k:Joiner){
 for(const x of [-1.38,1.38]){
  turned(k,white,x,0,0,[[.12,deep],[.16,.02],[.16,.12],[.115,.17],[.105,.96],[.165,1],[.165,1.07],[.09,1.11]],12);bead(k,white,x,1.2,0,.115,.11,.115,2)
  k.within(x,0,0,{ry:Math.sign(x)*(PI/2-.12)},()=>{
   const s=-Math.sign(x)
   for(const y of [.2,.62]){k.box(cream,s*.5,y,.03,.8,.075,.04);k.box(0x59636a,s*.2,y,.056,.22,.03,.012)}
   k.box(cream,s*.5,.41,.03,.8,.06,.035,{rz:s*.47})
   for(let i=0;i<5;i++)pale(k,i%2?honey:wood,s*(.16+i*.17),.96-.05*i,.074,-.03,.07)
   bead(k,0xe8b650,s*.84,.5,.06,.03,.03,.03,1)
  })
 }
 for(const [i,x] of [-.5,0,.5].entries())pebble(k,[0xe6dfd1,0xf1ebdf,0xd9d1c3][i]!,x,.03*(i%2?-1:1),.46,.4,.03,12)
}
// Flags of different size, fitted into one square that meets its neighbours.
function paving(k:Joiner){
 k.box(0xb5ad9c,0,-.05,0,1.2,.11,1.2)
 for(const [i,[x,z,w,d]] of ([[-.34,-.38,.5,.42],[.25,-.38,.68,.42],[-.4,.12,.38,.56],[.02,.02,.44,.36],[.42,.05,.34,.42],[.21,.41,.76,.36],[-.4,.5,.38,.18]] as const).entries())k.box([0xe9e3d6,0xd9d2c4,0xf3eee3,0xcfcbc1][i%4]!,x,-.02,z,w-.03,.13,d-.03,undefined,.03)
}
function boards(k:Joiner){
 for(const z of [-.42,.42])k.box(0x8c5f3b,0,-.05,z,1.18,.08,.09)
 for(let i=0;i<4;i++){
  const z=-.45+i*.3
  k.box([wood,0xe2b27c,0xcf9a63,0xdcaa73][i]!,0,.002,z,1.192,.085,.282,undefined,.04)
  for(const x of [-.5,.5])for(const d of [-.07,.07])bead(k,0x8c6a4a,x,.045,z+d,.014,.008,.014,0)
 }
}
function crate(k:Joiner){
 k.box(0x6d482d,0,.31,0,.56,.58,.56)
 for(let a=0;a<4;a++)k.within(0,0,0,{ry:a*PI/2},()=>{
  for(let j=0;j<3;j++)k.box([0xc9935c,0xd6a26a,0xbf8850][(j+a)%3]!,0,.135+j*.19,.29,.6,.172,.04,undefined,.05)
  k.box(honey,0,.32,.316,.72,.075,.025,{rz:a%2?-.69:.69})
  for(const y of [.05,.6])k.box(honey,0,y,.322,.7,.1,.05)
  k.box(honey,.318,.325,.318,.085,.65,.085)
  for(const y of [.05,.6])for(const x of [-.27,.27])bead(k,0x59636a,x,y,.348,.018,.018,.01,0)
 })
 for(let i=0;i<4;i++)k.box([0xd6a26a,0xc9935c][i%2]!,-.225+i*.15,.635,0,.14,.05,.56,undefined,.05)
 for(const s of [-1,1])k.tube(rope,.018,[[s*.35,.47,-.12],[s*.39,.38,-.06],[s*.39,.38,.06],[s*.35,.47,.12]],5)
}
const makers:Record<number,(k:Joiner)=>void>={0:picket,1:logs,2:dryStone,3:hedge,4:iron,5:bamboo,6:gate,18:paving,19:boards,20:steppingStone,21:planter,22:topiary,23:crate}
// Stone, clay and leaves take the pored finish; the other one draws wood fibres.
const mineral=new Set([2,3,18,20,22])
export function lowPiece(code:number){
 const make=makers[code]
 if(!make)return
 const k=railJoiner(701+code);make(k)
 const mesh=k.bake('isle-build-'+code)
 if(mineral.has(code))mesh.material=firedStone
 return mesh
}
