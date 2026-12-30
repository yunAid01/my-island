import * as T from 'three'
import {slope,type Joiner} from '../../parts/house-kit.ts'
import {brass,cut,disc,darkOak,hoop,iron,oak,star,turned} from '../parts.ts'
import {bench,platform,type Look} from './platform.ts'

// 깜깜끝역: the first light after the cliff tunnel. A thick stone lodge with
// star windows under a night-blue roof, and a tower that is one great lantern.
const look:Look={deck:0xb5afb8,edge:0xd8d2d6,post:0x353a5c,cap:0x2f3763,sign:['#2c3560','#f3cd6b','#fff4d2']}
const night=[0x2f3763,0x3d4a80,0x27305a,0x4a5992],rubble=0xa9a2ab
function owl(k:Joiner,x:number,y:number,z:number,ry:number){
 k.within(x,y,z,{ry},()=>{
  turned(k,0x8a6a56,0,0,0,[[.09,0],[.14,.05],[.155,.16],[.14,.27],[.13,.36],[.09,.44],[0,.47]],18);k.ball(0xead9bd,0,.16,.075,.1,.13,.08)
  for(const s of [-1,1]){turned(k,0xf4e7cd,s*.055,.345,.1,[[0,0],[.062,0],[.055,.025],[0,.03]],14,{rx:Math.PI/2});k.ball(0x2c2a31,s*.055,.345,.135,.028);k.cone(0x8a6a56,s*.09,.475,0,.04,.1,{rz:-s*.35});k.ball(0x6f5344,s*.14,.19,-.01,.04,.13,.1,{rz:s*.12});k.ball(0xe3ab49,s*.05,.01,.09,.035,.02,.05)}
  k.cone(0xe3ab49,0,.31,.145,.024,.06,{rx:2.4})
 })
}
export const lanternStation=()=>platform(227,'깜깜끝역','터널 끝에서 만나는 첫 불빛',11,look,-3.75,({k,glow})=>{
 const at=[1.15,-3.2] as const,half=2.2
 k.within(at[0],0,at[1],{},()=>{
  k.stones(rubble,0,0,0,half*2,2.15,2.5,7,.46,0x5b5662);k.box(0xd8d2d6,0,.09,0,half*2+.2,.18,2.7)
  // Buttresses thicken the corners like a mountain hut.
  for(const s of [-1,1])for(const f of [-1,1])k.within(s*half,0,f*1.25,{},()=>{for(let j=0;j<5;j++)k.box([0xb9b2ba,rubble,0x958e99][j%3]!,-s*.02*j,.22+j*.42,-f*.02*j,.5-.05*j,.4,.5-.05*j,undefined,.06)})
  const front=1.26
  // An arched double door with starry strap hinges.
  k.within(-.95,0,front,{},()=>{const d=new T.Shape();d.moveTo(-.55,0);d.lineTo(-.55,1.15);d.absarc(0,1.15,.55,Math.PI,0,true);d.lineTo(.55,0);d.closePath();cut(k,darkOak,d,0,.07)
   for(const s of [-1,1])for(let i=0;i<2;i++)k.box(i?0x7d5438:oak,s*(.13+i*.24),.72-.05*i,.08,.22,1.36-.18*i,.04,undefined,.06)
   for(let i=0;i<9;i++){const a=(i+.5)*Math.PI/9;k.box(i===4?brass:[0xd8d2d6,0xc4bdc6][i%2]!,Math.cos(a)*.68,1.15+Math.sin(a)*.68,.06,.24,.24,.2,{rz:a})}
   for(const s of [-1,1])for(let j=0;j<3;j++)k.box([0xd8d2d6,0xc4bdc6][j%2]!,s*.68,.2+j*.38,.06,.25,.36,.2)
   for(const s of [-1,1])k.pole(brass,s*.08,.72,.12,.025,.18)})
  // Star windows: a deep stone surround with the light set inside.
  for(const [x,y,r] of [[.4,1.25,.3],[1.36,1.25,.3]] as const){k.within(x,y,front,{},()=>{disc(k,0xd8d2d6,0,0,.02,r*1.42,.14);disc(k,0x27305a,0,0,.075,r*1.2,.06);hoop(k,brass,0,0,.105,r*1.2,.022)});glow.flat(star(r*1.05),at[0]+x,y,at[1]+front+.112)}
  // One more star looks back toward the plaza.
  k.within(.2,1.25,-front,{ry:Math.PI},()=>{disc(k,0xd8d2d6,0,0,.02,.5,.14);disc(k,0x27305a,0,0,.075,.42,.06);hoop(k,brass,0,0,.105,.42,.022)});glow.flat(star(.37),at[0]+.2,1.25,at[1]-front-.112,Math.PI)
  // Night-blue roof, scattered with small gilded stars.
  const line=slope(1.85,1.5,6,.32);k.gable({line,y:2.12,half:half+.35,fill:0xcfc6cf,wall:half-.06,trim:0xe3d9c6,colors:night,tile:'round',step:.34,turn:true})
  for(const [u,j] of [[-1.9,3],[-1.1,1.6],[-.2,4.1],[.35,2.2],[1.2,3.4],[1.95,1.5]] as const){const i=Math.floor(j),f=j-i,[r0,y0]=line[i]!,[r1,y1]=line[i+1]!,r=r0+(r1-r0)*f,y=y0+(y1-y0)*f,p=Math.atan2(y0-y1,r1-r0);k.within(u,2.12+y+.12,r+.06,{rx:p-Math.PI/2},()=>{const g=new T.ExtrudeGeometry(star(.13),{depth:.03,bevelEnabled:false});k.put(g,0xf3cd6b,0,0,0);g.dispose()})}
 })
 // The lantern tower, square in stone and eight-sided in glass.
 k.within(-1.95,0,-3.55,{},()=>{
  k.stones(rubble,0,0,0,1.5,3.1,1.5,10,.4,0x5b5662);k.box(0xd8d2d6,0,.1,0,1.7,.2,1.7);k.box(0xd8d2d6,0,3.14,0,1.78,.14,1.78);k.box(darkOak,0,3.25,0,1.6,.1,1.6)
  for(const a of [0,1,2,3])k.within(0,0,0,{ry:a*Math.PI/2},()=>{for(const s of [-1,0,1])k.box(0xc4bdc6,s*.55,2.98,.8,.16,.24,.18)})
  for(let i=0;i<8;i++)k.within(0,0,0,{ry:(i+.5)*Math.PI/4},()=>k.box(iron,0,3.95,.62,.07,1.35,.07));for(const y of [3.36,3.95,4.58])turned(k,y===3.95?brass:iron,0,y,0,[[.6,-.03],[.68,-.03],[.68,.03],[.6,.03]],8)
  k.spire({line:slope(.98,1.15,5,.2),y:4.62,colors:night,tile:'round',step:.3});turned(k,brass,0,5.72,0,[[.09,0],[.05,.08],[.11,.17],[.03,.28],[0,.3]],12)
  k.within(0,6.2,0,{},()=>cut(k,0xf3cd6b,star(.24),-.03,.06))
  k.within(0,1.35,.76,{},()=>{disc(k,0xd8d2d6,0,0,0,.36,.1);disc(k,0x27305a,0,0,.04,.29,.06)})
  // Railing for the lamplighter.
  for(const a of [0,1,2,3])k.within(0,0,0,{ry:a*Math.PI/2},()=>{k.box(brass,0,3.62,.8,1.66,.045,.045);for(const s of [-1,-.33,.33,1])k.pole(iron,s*.8,3.42,.8,.02,.4)})
  owl(k,.52,3.65,.8,.35)
 })
 glow.flat(star(.24),-1.95,1.35,-3.55+.835);const glass=new T.CylinderGeometry(.55,.55,1.16,8);glow.add(glass,-1.95,3.96,-3.55)
 // Hand lanterns wait on a rack for anyone who walks into the dark.
 k.within(3.95,0,-3.9,{},()=>{for(const s of [-1,1])k.box(oak,s*.62,.72,0,.09,1.44,.09);k.box(oak,0,1.42,0,1.42,.09,.12);for(let i=0;i<4;i++){const x=(i-1.5)*.32;k.pole(iron,x,1.31,0,.01,.14);k.cone(brass,x,1.2,0,.1,.1);k.box(brass,x,.92,0,.16,.03,.16);for(const s of [-1,1])k.pole(iron,x+s*.07,1.04,0,.009,.24)}})
 for(let i=0;i<4;i++)glow.box(3.95+(i-1.5)*.32,1.04,-3.9,.11,.2,.11)
 bench(k,4.2,-2.45,1.3,-.25,0x7d5438)
})
