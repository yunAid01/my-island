import * as T from 'three'
import {joiner,slope,type Joiner} from '../parts/house-kit.ts'
import {addFacadeHardware} from '../parts/facade-hardware.ts'
import type {Region} from '../../world/land/terrain.ts'
import {litGlass} from '../parts/window-glow.ts'

// One building tradition per island. Within a village the four homes differ in
// roof height, colour, side and in what the owner keeps by the door.
const cream=0xffedc4,brass=0xe0a745,sides=[-1,1]
const pane=new T.BoxGeometry(),disc=new T.CylinderGeometry(1,1,1,20).rotateX(Math.PI/2)
type Lot=T.Group
type Glow=(round:boolean,color:number,x:number,y:number,z:number,w:number,h:number,d?:number)=>void
type Site={k:Joiner,glow:Glow,i:number,s:number}
type Front={door:number,frame:number,glass:number,sill:number,bloom:number,leaf?:number,round?:boolean,shutter?:number,box?:boolean}

function doorway(lot:Lot,k:Joiner,o:Front,s:number){
 const d=joiner(o.door%997)
 for(let j=0;j<5;j++)d.box(o.door,(j-2)*.165,.81+.025*(2-Math.abs(j-2)),1.205,.158,1.6+.05*(2-Math.abs(j-2)),.075,undefined,.07)
 for(const y of [.4,1.24])d.box(o.frame,0,y,1.248,.74,.085,.024)
 d.ball(brass,s*.29,.79,1.27,.052)
 lot.add(d.bake('door'))
 // Door case: posts, a slightly arched head and a worn threshold.
 for(const e of sides)k.box(o.frame,e*.485,.86,1.17,.13,1.72,.2)
 k.box(o.frame,-.27,1.76,1.17,.62,.15,.24,{rz:.09});k.box(o.frame,.27,1.76,1.17,.62,.15,.24,{rz:-.09})
 k.box(o.sill,0,.035,1.3,1.02,.07,.26)
}
function casement({k,glow}:Site,o:Front,x:number){
 const y=1.09,z=1.16
 if(o.round){
  const ring=new T.TorusGeometry(.3,.062,6,20)
  k.put(ring,o.frame,x,y,z+.035);ring.dispose()
  k.pole(o.frame,x,y,z-.1,.31,.2,{rx:Math.PI/2})
  glow(true,o.glass,x,y,z+.02,.27,.27,.03)
  k.box(o.frame,x,y,z+.045,.035,.54,.03);k.box(o.frame,x,y,z+.045,.54,.035,.03)
 }else{
  for(const e of sides){
   k.box(o.frame,x+e*.255,y,z,.07,.78,.14)
   if(o.shutter)for(let j=0;j<2;j++)k.box(o.shutter,x+Math.sign(x)*.33+(j-.5)*.1*Math.sign(x)+.045*Math.sign(x),y,z-.005,.09,.7,.05)
   // Curtains tied back inside the frame.
   k.box(cream,x+e*.185,y+.17,z+.012,.09,.3,.02,{rz:-e*.16})
  }
  k.box(o.frame,x,y+.37,z+.01,.62,.09,.17);k.box(o.frame,x,y,z+.02,.032,.68,.04);k.box(o.frame,x,y+.06,z+.02,.46,.032,.04)
  glow(false,o.glass,x,y,z-.012,.46,.7,.02)
 }
 k.box(o.sill,x,y-.42,z+.06,.68,.065,.26)
 if(o.box===false)return
 k.box(o.sill,x,y-.52,z+.09,.58,.15,.18)
 for(let j=0;j<5;j++){
  const u=x+(j-2)*.12
  k.ball(o.leaf??0x4d8f4b,u,y-.41+.02*(j%2),z+.12,.08,.09,.07)
  if(j%2===0)k.ball(o.bloom,u,y-.34,z+.15,.05)
 }
}
function front(lot:Lot,site:Site,o:Front){
 doorway(lot,site.k,o,-site.s)
 for(const e of sides)casement(site,o,e*.9)
}

// 용암섬: a potter's kiln house of black stone under copper shingles.
function kilnHouse(lot:Lot,a:Site){
 const {k,glow,i,s}=a,copper=[[0xb5533a,0xa24632,0xc4654a],[0xa8623c,0x96532f,0xba7549],[0x8f4350,0x7e3845,0xa3545f],[0xc27a3e,0xad6833,0xd18d4e]][i]!
 k.stones(0x6a5c66,0,0,0,3,1.02,2.32,4)
 k.boards(0x8a5a45,1,1.1,1.44,1.1,.3,0x3a2a2e)
 k.gable({line:slope(1.62,1.32+.12*i,6,.3),y:2.04,half:1.72,fill:0x7a4d3e,wall:1.4,trim:0x43323a,colors:copper,tile:'square',step:.34,turn:i%2===0})
 // The kiln: a swelling stack with fire showing through its vents.
 const x=s*.92,top=3.85+.16*i
 k.within(x,0,-.62,{},()=>{
  k.loft(0x75606a,[[1.9,.46,.4],[2.5,.44,.38],[3.1,.33,.3],[top-.2,.27,.25],[top-.16,.36,.33],[top,.35,.32]],4,()=>1,p=>.9+.14*Math.sin(p.y*19))
  k.stones(0x8b7079,0,top-.12,0,.76,.14,.7,1,.2)
 })
 for(const [y,w] of [[2.78,.2],[3.1,.15]] as const){k.box(0x3a2c33,x,y,-.27,w+.12,.17,.12);glow(false,0xff6a21,x,y,-.215,w,.09,.03)}
 glow(false,0xff6a21,x,top+.03,-.62,.4,.03,.36)
 // Forge corner: anvil on its stump, coal box and hung tongs.
 k.pole(0x6d4632,-s*1.35,.14,1.6,.17,.28);k.box(0x4c4b57,-s*1.35,.36,1.6,.36,.1,.17);k.cone(0x4c4b57,-s*1.35-.24,.37,1.6,.07,.17,{rz:Math.PI/2});k.box(0x4c4b57,-s*1.35,.29,1.6,.15,.08,.12)
 k.crate(0x7b5140,s*1.35,0,1.55,.4,.2)
 for(let j=0;j<7;j++)k.ball(0x342e38,s*1.35+Math.cos(j*2.4)*.1,.41,1.55+Math.sin(j*2.4)*.1,.085,.07,.08)
 glow(true,0xff6a21,s*1.35,.45,1.6,.07,.05,.07)
 front(lot,a,{door:0xb8573a,frame:0x46343a,glass:0xffa03c,sill:0x5d4a50,bloom:0xff8a4a,leaf:0x6d7a4a,shutter:copper[0]})
}

// 하늘섬: a plastered wind tower with a scalloped slate cap and cloth sails.
function windTower(lot:Lot,a:Site){
 const {k,glow,i,s}=a,blue=[[0x5b8fc7,0x4e80b8,0x6e9fd2],[0x49a79c,0x3f968c,0x5fb8ad],[0xa77fbd,0x966fae,0xb893cc],[0xdf8064,0xcd7157,0xeb957b]][i]!
 k.stones(0xc9d3da,0,0,0,2.98,.42,2.36,2,.42,0x8797a5)
 k.loft(0xfff1d8,[[.3,1.42,1.12],[1,1.33,1.12],[1.8,1.26,1.12],[2.5,1.17,1.04]],6,()=>1,p=>.965+.035*Math.sin(p.x*5+p.y*3)*Math.sin(p.z*4))
 // A few bricks where the plaster has worn away.
 for(const [x,y] of [[-1.05,.62],[-.93,.52],[1.08,1.72],[.95,1.82],[-1.0,1.76]] as const)k.box(0xe3b999,x*s,y,1.075,.2,.08,.09,undefined,.1)
 const rise=1.42+.2*i
 k.spire({line:slope(1.7,rise,6,.3),y:2.42,colors:blue,tile:'round',step:.36,flat:.94})
 k.ball(brass,0,2.5+rise,0,.09);k.pole(0x8a5a3c,0,2.72+rise,0,.022,.4);k.box(brass,.1*s,2.82+rise,0,.34,.05,.02);k.cone(brass,.32*s,2.82+rise,0,.07,.14,{rz:-s*Math.PI/2})
 // Sails on a visible shaft and bearing.
 const y=2.86,z=1.62
 k.pole(0x8a5a3c,0,y,1.12,.085,1,{rx:Math.PI/2});k.box(0x8a5a3c,0,y-.14,1.06,.4,.2,.36);k.ball(brass,0,y,z+.05,.12,.12,.09)
 const count=[4,5,3,6][i]!
 for(let j=0;j<count;j++)k.within(0,y,z,{rz:j*Math.PI*2/count+s*.34},()=>{
  k.box(0x8a5a3c,0,.56,0,.05,1.12,.055)
  for(let q=0;q<4;q++)k.box(0x9d6d49,-.12,.4+q*.215,.012,.29,.028,.03)
  k.box(0x9d6d49,-.255,.72,.012,.028,.7,.03)
  k.box(0xfff8e6,-.13,.71,-.012,.23,.64,.014);k.box(blue[0]!,-.13,.98,-.004,.232,.1,.014)
 })
 k.pot(0xe9c9a4,0x7db37a,0xffd964,s*1.35,1.58,1.15);k.pot(0xb9d2e6,0x7db37a,0xfffbef,s*.98,1.72,.85)
 k.box(0x9d6d49,-s*1.3,.3,1.55,.66,.06,.26);for(const e of sides)k.box(0x8a5a3c,-s*1.3+e*.25,.14,1.55,.07,.28,.22)
 front(lot,a,{door:blue[1]!,frame:0x9a6a48,glass:0xffdc82,sill:0xc9d3da,bloom:0xffd964,round:true})
 glow(true,0xffdc82,0,2.24,1.1,.15,.15,.05)
}

// 얼음섬: a log cabin with stacked firewood and a deep cap of snow.
function logCabin(lot:Lot,a:Site){
 const {k,glow,i,s}=a,tint=[[0xa8483d,0x963d35,0xb8584b],[0x51779a,0x456a8c,0x638aac],[0x3f8375,0x357467,0x529486],[0x93698f,0x825b7f,0xa57ca1]][i]!,turn=i%2===0
 k.stones(0x8b98a6,0,0,0,2.98,.3,2.3,1,.38,0x5a6878)
 k.logs(0xa8693f,0xe9bd84,.2,7,.145,1.36,1.02)
 k.box(0x6f452f,0,1.1,0,2.66,1.8,1.98)
 const line=slope(1.7,1.24+.13*i,6,.16)
 k.gable({line,y:2.08,half:1.72,from:3,fill:0x8d5636,wall:1.36,trim:0x74472f,colors:tint,tile:'round',step:.33,turn})
 k.snow(0xf4fbff,line,2.12,1.72,.27,turn)
 for(const e of sides)for(let j=0;j<8;j++){
  const u=(j-3.5)*.43+.07*Math.sin(j*5),h=.1+.13*((j*3+i)%4)/3
  k.cone(0xd3eefb,turn?u:e*1.72,2.03-h/2,turn?e*1.72:u,.033,h,{rx:Math.PI})
 }
 const x=s*.84,top=3.72+.1*i
 k.stones(0x98a3ae,x,1.9,-.62,.5,top-1.9,.5,Math.round((top-1.9)/.2),.26,0x5a6878)
 k.box(0x7c8894,x,top,-.62,.62,.1,.62);k.ball(0xf4fbff,x,top+.05,-.62,.33,.12,.33)
 k.woodpile(0x9b6240,0xe9bd84,-s*1.42,1.6)
 k.ball(0xf4fbff,-s*1.42,.5,1.6,.17,.06,.2)
 // A pair of skis leaning by the window, and a lantern-lit sled runner.
 for(const e of [0,1])k.within(s*(1.3+.13*e),.68,1.36,{rx:-.17,rz:-s*.05},()=>{k.box(tint[0]!,0,0,0,.085,1.36,.03);k.box(tint[0]!,0,.71,.05,.085,.14,.03,{rx:.6})})
 front(lot,a,{door:tint[0]!,frame:0x74472f,glass:0xffd573,sill:0x9b6240,bloom:0xe45850,leaf:0x3f7a58,shutter:tint[1]})
 glow(true,0xffd573,turn?s*-.2:0,turn?2.0:2.62,turn?1.17:1.385,turn?.07:.2,turn?.07:.2,.05)
}

// 아마존: bamboo walls and a shaggy thatched roof hung with gourds.
function bambooLodge(lot:Lot,a:Site){
 const {k,glow,i,s}=a,cane=[0xd8b264,0xc9b05e,0xe0b973,0xb9b365][i]!,straw=[[0xb39a4e,0xa48b45,0xc4ac5d],[0x9c9a4a,0x8a8a40,0xaeaa58],[0xbc9450,0xab8446,0xcca661],[0x8a9a4c,0x7a8a42,0x9cab5a]][i]!
 k.box(0x6a5232,0,1.05,0,2.76,2.1,2.12)
 for(const [half,depth,ry] of [[1.43,1.09,0],[1.43,1.09,Math.PI],[1.09,1.43,Math.PI/2],[1.09,1.43,-Math.PI/2]] as const)k.within(0,0,0,{ry},()=>{
  const n=Math.round(half*2/.15)
  for(let j=0;j<n;j++){
   const x=(j+.5)*half*2/n-half
   k.pole(cane,x,1.05,depth-.03,.071,2.1,undefined,.1)
   if(j%2)k.pole(0x9a7a3e,x,.55+.24*((j*7)%5),depth-.03,.079,.03)
  }
  for(const y of [.24,1.92])k.pole(0x7f5a33,0,y,depth+.05,.045,half*2+.12,{rz:Math.PI/2})
 })
 for(const x of sides)for(const z of sides)k.pole(0x7f5a33,x*1.42,1.1,z*1.08,.115,2.2)
 const rise=1.2+.1*i
 k.gable({line:slope(1.72,rise,5,.42),y:2.06,half:1.78,fill:0x8d7438,wall:1.42,trim:0x6d5230,colors:straw,tile:'straw',step:.3,turn:true})
 if(i%2)k.gable({line:slope(.72,.62,3,.4),y:2.02+rise*.77,half:.95,fill:0x8d7438,wall:.8,trim:0x6d5230,colors:straw,tile:'straw',step:.28,turn:true})
 else for(const e of sides)for(const r of [-.3,.3])k.pole(0x7f5a33,e*1.6,2.12+rise,r*.4,.04,.72,{rx:-Math.sign(r)*.75})
 // Gourds dry under the eaves, and a vine finds its way up one corner.
 for(let j=0;j<=i;j++){
  const x=s*(1.34-j*.17),y=1.72-.08*(j%2)
  k.pole(0x59693a,x,y+.17,1.42,.012,.26);k.ball(j%2?0xe4a03f:0xc75f3f,x,y,1.42,.085,.1,.085);k.ball(j%2?0xe4a03f:0xc75f3f,x,y+.09,1.42,.05,.07,.05)
 }
 for(let j=0;j<11;j++)k.ball(j%3?0x4f8f45:0x78ad4c,-s*(1.44+.07*Math.sin(j*2)),.2+j*.18,1.14+.05*Math.cos(j*3),.13,.1,.06,{rz:j*1.1})
 k.pot(0xb4683f,0x4f9a4b,0xff7a62,s*1.42,1.6,1.25)
 for(let j=0;j<7;j++){const b=j*.9;k.ball(j%2?0x57a04c:0x3f8747,-s*1.4+Math.cos(b)*.17,.29,1.6+Math.sin(b)*.13,.07,.3,.02,{ry:-b,rz:-.62})}
 front(lot,a,{door:0x3f8068,frame:0x7f5a33,glass:0xffcd67,sill:0x8f6a3c,bloom:0xff8d5e,leaf:0x4f9a4b})
}

// 사막: hand-smoothed adobe with a roof terrace, ladder and shade cloth.
function adobeHouse(lot:Lot,a:Site){
 const {k,i,s}=a,clay=[0xf0c48b,0xeab083,0xf2cd9c,0xe09c72][i]!,cloth=[0x2f8f98,0xc85a48,0x4a75a8,0xd8973a][i]!
 const uneven=(q:number,y:number)=>1+.012*Math.sin(q*5+y*3)+.008*Math.sin(q*11-y*5)
 const wear=(p:T.Vector3)=>.95+.05*Math.sin(p.x*3.1+p.y*2.3)*Math.cos(p.z*2.7)
 k.loft(clay,[[0,1.52,1.15],[.35,1.48,1.13],[2,1.42,1.1],[2.3,1.42,1.1],[2.38,1.36,1.04],[2.38,1.2,.88],[2.16,1.18,.86]],7,uneven,wear)
 const x=s*.58,h=.86+.2*i
 k.within(x,2.1,-.32,{},()=>k.loft(clay,[[0,.72,.62],[h,.68,.59],[h+.08,.62,.53],[h+.08,.5,.42],[h-.04,.49,.41]],6,uneven,wear))
 // Roof beams run right through the wall.
 for(let j=-3;j<=3;j++)k.pole(0x8f5a3a,j*.38,2.08,1.12,.052,.36,{rx:Math.PI/2},.1)
 for(let j=-1;j<=1;j++)k.pole(0x8f5a3a,x+j*.34,1.94+h,.3,.042,.26,{rx:Math.PI/2},.1)
 k.box(0x8a5238,x,2.52,.285,.42,.72,.05);k.box(cloth,x,2.5,.315,.36,.66,.03)
 // Ladder to the terrace, leaning on the parapet.
 k.within(-s*1.5,1.24,.35,{rz:s*.13},()=>{for(const e of sides)k.box(0x9c6843,0,0,e*.17,.05,2.5,.05);for(let j=0;j<8;j++)k.box(0xb07b50,0,-1.05+j*.29,0,.045,.04,.38)})
 // The shade cloth sags between its poles.
 for(let j=0;j<9;j++)for(let q=0;q<3;q++)k.box(j%2?0xfff0d2:cloth,(j-4)*.31,2.0-.12*q-.035*Math.sin((j+.5)/9*Math.PI)*(q+1),1.22+q*.215,.305,.028,.268,{rx:.5},.02)
 for(const e of sides)k.pole(0x9c6843,e*1.36,.86,1.78,.04,1.74)
 for(const [u,z,r] of [[1.4,1.5,.2],[1.14,1.68,.15],[1.5,1.78,.12]] as const){
  const jar=new T.LatheGeometry([[0,0],[.5,0],[.95,.7],[.9,1.25],[.48,1.65],[.6,1.8],[.42,1.8],[0,1.6]].map(([w,y])=>new T.Vector2(w!*r,y!*r)),12)
  k.put(jar,r>.18?0xb8623f:r>.13?0x3f9aa0:0xd98d55,s*u,0,z,undefined,.04,p=>p.y>r*1.05&&p.y<r*1.3?1.2:1);jar.dispose()
 }
 if(i%2){const dome=new T.SphereGeometry(.56,16,7,0,Math.PI*2,0,Math.PI/2);k.put(dome,cloth,x,2.14+h,-.32,undefined,0,p=>.92+.1*Math.cos(Math.atan2(p.x,p.z)*8));dome.dispose();k.ball(brass,x,2.76+h,-.32,.06,.12,.06)}
 front(lot,a,{door:cloth,frame:0x8f5a3a,glass:0xffd183,sill:0xc98d5e,bloom:0xff9b6a,leaf:0x7c9a55,box:false})
}

// 다람쥐섬: a hollow stump with buttress roots under an acorn cap.
function stumpHouse(lot:Lot,a:Site){
 const {k,glow,i,s}=a,cap=[[0xb5633a,0xa35631,0xc57549],[0xc4853f,0xb17636,0xd4984f],[0x94603a,0x835331,0xa6724a],[0xa9493d,0x973f35,0xbb5b4c]][i]!
 const bark=(q:number,y:number)=>1+(.03+.075*Math.max(0,1-y*1.4))*Math.sin(q*9+Math.sin(y*2))+.018*Math.sin(q*23+y*3)
 k.loft(0xa9714a,[[0,1.6,1.22],[.22,1.5,1.14],[.6,1.38,1.08],[1.2,1.33,1.06],[1.9,1.36,1.06],[2.4,1.42,1.1]],5,bark,p=>.88+.16*Math.sin(Math.atan2(p.x*.8,p.z)*23+p.y*3))
 const rise=1.2+.13*i
 k.spire({line:[[0,rise],[.42,rise*.93],[.86,rise*.76],[1.27,rise*.5],[1.58,rise*.2],[1.72,-.06]],y:2.3,colors:cap,tile:'round',step:.33,flat:.93})
 k.pole(0x7a5233,s*.05,2.45+rise,0,.09,.42,{rz:-s*.3})
 for(let j=0;j<=i;j++)k.ball(j%2?0x9ab64a:0x78a045,s*(.2+.13*j),2.62+rise-.04*j,.1*(j%2?1:-1),.2,.05,.1,{rz:s*(.3-.4*j),ry:j*1.6})
 // An attic porthole with a landing just big enough for one squirrel.
 k.pole(0x7a5233,0,2.66,1.3,.3,.42,{rx:Math.PI/2});glow(true,0xffcf68,0,2.68,1.515,.2,.2,.03)
 k.box(0x7a5233,0,2.68,1.535,.03,.4,.03);k.box(0x7a5233,0,2.68,1.535,.4,.03,.03)
 k.box(0xc98d58,0,2.34,1.52,.8,.06,.36);for(let j=-2;j<=2;j++)k.pole(0xc98d58,j*.18,2.47,1.67,.018,.24);k.pole(0x7a5233,0,2.6,1.67,.028,.8,{rz:Math.PI/2})
 // Shelf mushrooms climb one side, a leafy twig the other.
 for(let j=0;j<4;j++){k.ball(j%2?0xe9b06a:0xd4644c,s*(1.38-.02*j),.62+j*.3,.62-.24*j,.2-.02*j,.06,.17);k.ball(0xffecc9,s*(1.38-.02*j),.59+j*.3,.62-.24*j,.16-.02*j,.045,.13)}
 k.tube(0x8d5c3b,.055,[[-s*1.3,1.5,.2],[-s*1.6,1.75,.3],[-s*1.72,2.05,.36]]);for(let j=0;j<4;j++)k.ball(j%2?0x9ab64a:0xe08a3c,-s*(1.66+.08*Math.cos(j*2)),1.82+.12*j,.34+.12*Math.sin(j*2),.13,.05,.08,{rz:j*.9,ry:j})
 // The winter store: a basket that has already overflowed.
 k.barrel(0xc79a5b,0x9b7039,-s*1.35,1.58,.36)
 for(let j=0;j<8;j++){const u=-s*1.35+Math.cos(j*2.4)*(j<6?.1:.33),z=1.58+Math.sin(j*2.4)*(j<6?.1:.24),y=j<6?.4+.03*(j%3):.07;k.ball(0xc88446,u,y,z,.06,.075,.06);k.ball(0x7a5233,u,y+.045,z,.068,.035,.068)}
 k.pot(0xb06a43,0x7f9f48,0xffc85a,s*1.38,1.62)
 front(lot,a,{door:0xc07a48,frame:0x7a5233,glass:0xffcf68,sill:0x9b6a42,bloom:0xff9a52,leaf:0x7f9f48,round:true})
}

// 심해섬: a cottage that grew under a spiral shell.
function shellHouse(lot:Lot,a:Site){
 const {k,glow,i,s}=a,pearl=[0xd9b8e6,0xa9c8e4,0xf4b8bf,0xa9d9d2][i]!,band=[0xb387cb,0x7fa8d0,0xe28f9e,0x79bdb6][i]!
 k.loft(pearl,[[0,1.44,1.15],[.3,1.36,1.13],[1.2,1.27,1.12],[2.1,1.22,1.06]],6,q=>1+.012*Math.cos(q*28),p=>.95+.06*Math.cos(Math.atan2(p.x,p.z)*28))
 k.loft(0x6d6aa8,[[0,1.5,1.2],[.16,1.52,1.21],[.22,1.42,1.14]],6)
 // Walk a tube along a rising, shrinking spiral; every turn nests in the last.
 // Painted stripes and a row of blunt horns run round the shoulder.
 k.within(0,2.12,0,{rz:-s*.13},()=>{
  const turns=3.4,steps=150,ring=14,big=1+.04*i,high=1.62+.12*i
  const points:number[]=[],faces:number[]=[],rgb:number[]=[],tone=new T.Color(),light=new T.Color(0xfff4ea),stripe=new T.Color(band)
  const at=(t:number)=>{
   const f=Math.exp(-2.05*t),q=t*turns*Math.PI*2
   return {q,a:q*s+Math.PI*.9,R:.84*f*big,r:.92*f*big*(.5+.5*Math.min(1,t*7)),y:high*(1-f)**1.35}
  }
  for(let j=0;j<=steps;j++){
   const {q,a,R,r,y}=at(j/steps)
   for(let v=0;v<ring;v++){
    const b=v/ring*Math.PI*2,w=R+r*Math.cos(b)
    points.push(w*Math.sin(a),y+r*.74*Math.sin(b),w*Math.cos(a)*.92)
    tone.setHex(pearl).lerp(light,.42)
    if(Math.sin(q*5+b*1.4)>.42)tone.lerp(stripe,.85)
    if(Math.sin(b)<-.35)tone.multiplyScalar(.82)
    tone.toArray(rgb,rgb.length)
    if(j){const p=(j-1)*ring+v,n=(j-1)*ring+(v+1)%ring;if(s>0)faces.push(p,p+ring,n,n,p+ring,n+ring);else faces.push(p,n,p+ring,n,n+ring,p+ring)}
   }
  }
  const shell=new T.BufferGeometry();shell.setAttribute('position',new T.Float32BufferAttribute(points,3));shell.setIndex(faces);shell.computeVertexNormals()
  k.paintOwn(shell,rgb);shell.dispose()
  for(let j=0;j<19;j++){
   const {a,R,r,y}=at(.1+j*.038),w=R+r*.86,size=.36*r
   k.within(w*Math.sin(a),y+r*.4,w*Math.cos(a)*.92,{ry:a},()=>k.cone(0xfff0ea,0,0,0,size*.55,size*1.7,{rx:1.05}))
  }
  const tip=at(1);k.cone(0xfff0ea,0,tip.y+.12,0,.12,.4)
  const mouth=at(0);k.ball(band,mouth.R*Math.sin(mouth.a),0,mouth.R*Math.cos(mouth.a),.5,.42,.4)
 })
 // The lip of the shell shades the door, edged with pearls.
 for(let j=-5;j<=5;j++){const b=j*.2;k.ball(j%2?0xfff0ea:band,1.22*Math.sin(b),1.98+.16*Math.cos(b*1.4),1.12+.12*Math.cos(b),.13,.12,.13)}
 // Coral grows by the wall, with glowing buds.
 for(let j=0;j<4;j++){
  const x=s*(1.28+.13*j),z=1.58-.16*(j%2)-.09*j,h=.44+.17*((i+j)%3)
  k.tube(j%2?0xf28f86:0xf7b27e,.05,[[x,0,z],[x+.05,h*.5,z],[x-.03,h,z]]);k.tube(j%2?0xf28f86:0xf7b27e,.036,[[x+.04,h*.4,z],[x+.15,h*.6,z],[x+.16,h*.84,z]]);k.ball(0xffd9c4,x+.16,h*.86,z,.055)
  glow(true,0x67e2e3,x-.03,h+.03,z,.075,.075,.09)
 }
 k.ball(0xf5dfc3,-s*1.32,.12,1.6,.2,.13,.17);k.ball(0x7fa8d0,-s*1.05,.08,1.74,.12,.09,.11);for(let j=0;j<5;j++)k.ball(0xf7b27e,-s*1.5+.12*Math.cos(j*1.257),.03,1.72+.12*Math.sin(j*1.257),.085,.03,.04,{ry:-j*1.257})
 front(lot,a,{door:0x4a679f,frame:0x5a5a98,glass:0x67e2e3,sill:0xe9cfe0,bloom:0xffa9b9,leaf:0x4aa596,round:true})
}

// 달섬: a riveted lander body under a ribbed observatory dome.
function observatory(lot:Lot,a:Site){
 const {k,glow,i,s}=a,band=[0x7a72b8,0x4e83aa,0xb0709a,0x5f86bd][i]!,hull=0xe2ddf0
 k.loft(hull,[[0,1.52,1.15],[.12,1.5,1.14],[.2,1.46,1.12],[1.86,1.42,1.1],[2.02,1.36,1.05]],7)
 for(const y of [.34,1.9]){k.loft(band,[[y-.08,1.49,1.145],[y+.08,1.485,1.14]],7);for(const e of [-1.3,-.6,.6,1.3])k.ball(0xf4f0ff,e,y,1.16,.03)}
 // Hull plates: raised seams with rivets on both long sides.
 for(const e of sides)for(const z of [-.85,.12,.72]){k.box(0xb7b1d0,e*1.45,1.1,z,.05,1.4,.05);for(let j=0;j<4;j++)k.ball(0xf4f0ff,e*1.48,.56+j*.34,z,.024)}
 const cy=2.06,R=1.3,lift=.94+.05*i
 k.loft(band,[[1.98,1.42,1.32],[2.12,1.42,1.32],[2.16,1.34,1.24]],2)
 const dome=new T.SphereGeometry(R,28,11,0,Math.PI*2,0,Math.PI/2);dome.scale(1,lift,.95)
 k.put(dome,0xc9cfe6,0,cy,0,undefined,0,p=>.94+.08*(Math.floor((Math.atan2(p.x,p.z)+Math.PI)*8/Math.PI)%2));dome.dispose()
 for(let j=0;j<8;j++){const b=j*Math.PI/4+Math.PI/8,path=Array.from({length:6},(_,q)=>{const e=q*.29;return [Math.sin(b)*Math.cos(e)*(R+.015),cy+Math.sin(e)*(R+.015)*lift,Math.cos(b)*Math.cos(e)*(R+.015)*.95] as [number,number,number]});k.tube(band,.026,path,5)}
 // Open slit, its two rails and the telescope that looks out of it.
 for(let j=0;j<7;j++){const e=.22+j*.17;k.box(0x39335c,0,cy+Math.sin(e)*R*lift,Math.cos(e)*R*.95,.46,.24,.05,{rx:-e});for(const d of sides)k.box(brass,d*.25,cy+Math.sin(e)*(R+.02)*lift,Math.cos(e)*(R+.02)*.95,.05,.25,.07,{rx:-e})}
 k.within(0,cy+.55,.5,{rx:.72+.09*i,rz:-s*.1},()=>{
  k.pole(band,0,.45,0,.17,.95);k.pole(brass,0,.93,0,.205,.13);k.pole(brass,0,.3,0,.185,.06);k.pole(0xf4f0ff,0,.68,0,.176,.09)
 })
 const tilt=.72+.09*i;glow(true,0x67e2e3,s*.09,cy+.55+1.0*Math.cos(tilt),.5+1.0*Math.sin(tilt),.09,.09,.09)
 // Dish and supplies for a long stay.
 const dish=new T.SphereGeometry(.34,14,5,0,Math.PI*2,0,1);k.within(s*1.52,1.55,-.72,{rx:.5,rz:-s*.95},()=>{k.put(dish,0xf4f0ff,0,-.2,0,{rx:Math.PI},0);k.pole(brass,0,.16,0,.015,.34);k.ball(0xef7a6a,0,.33,0,.04)});dish.dispose();k.pole(band,s*1.5,1.2,-.72,.045,.5)
 k.crate(0xb9a2cf,-s*1.36,0,1.58,.4,.12);k.crate(0x9fb4d8,-s*1.32,.4,1.56,.28,-.3)
 k.barrel(0xd7d2ea,band,s*1.38,1.6,.5);k.barrel(0xc3cbe4,brass,s*1.0,1.7,.34)
 front(lot,a,{door:band,frame:0x5b5490,glass:0x67e2e3,sill:0xb7b1d0,bloom:0xbdf3e6,leaf:0x7aa7b8,round:true})
}

const builders={lava:kilnHouse,sky:windTower,ice:logCabin,amazon:bambooLodge,desert:adobeHouse,squirrel:stumpHouse,deep:shellHouse,moon:observatory}
export function dwelling(house:Lot,id:Region,index:number){
 if(id==='home')throw new Error('Use the plaza cottage on the home island')
 const k=joiner(index*31+id.length*7+id.charCodeAt(0))
 const glow:Glow=(round,color,x,y,z,w,h,d=.03)=>{
  const m=new T.Mesh(round?disc:pane)
  m.position.set(x,y,z);m.scale.set(w,h,d);m.castShadow=false
  house.add(litGlass(m,color,.34,1))
 }
 builders[id](house,{k,glow,i:index,s:index%2?-1:1})
 house.add(k.bake('house-'+id))
 addFacadeHardware(house,id)
}
// The stone landing under a house, wide enough for what stands by the door.
const rock:Record<Exclude<Region,'home'>,number>={lava:0x7a5f60,sky:0xc4d4de,ice:0xaebfd0,amazon:0x9a8a66,desert:0xd8ab7c,squirrel:0x9c7a5c,deep:0x7f82b4,moon:0xa7a3cb}
export function landing(house:Lot,id:Exclude<Region,'home'>,depth:number,index:number){
 const k=joiner(index+91)
 k.stones(rock[id],0,-depth,.36,3.72,depth,3.12,Math.max(1,Math.round(depth/.28)),.46,0x4c4350)
 k.box(rock[id],0,-.02,.36,3.6,.045,3,undefined,0)
 k.paving(rock[id],-.012,1.52,3.62,.78,2,.5)
 house.add(k.bake('landing-'+id))
}
