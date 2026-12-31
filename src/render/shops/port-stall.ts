import * as T from 'three'
import {counter} from '../../world/shops/port-shops.ts'
import {harbor} from '../../world/harbor/harbor.ts'
import type {Region} from '../../world/land/terrain.ts'
import {group,box,oval,shape} from '../pets/toys.ts'
import {carve} from '../parts/carvings.ts'
import {joiner,slope,type Joiner,type Tile} from '../parts/house-kit.ts'
import {litGlass} from '../parts/window-glow.ts'
import {priceTag} from './retail-display.ts'

const pearl=0xfff6da,gold=0xffbd40,wood=0x8f4a35,red=0xd9563f,brass=0xe0a745
const ring=new T.TorusGeometry(1,.23,8,24)
export const colors={
 home:0x147e82,lava:0x793a38,ice:0x327ab1,sky:0x447ca3,amazon:0x23795f,
 deep:0x75509a,desert:0xae5036,squirrel:0x91432a,moon:0x443770
}
const lamp=new T.CylinderGeometry(1,1,1,12)
// Each roof repeats the building tradition of the houses inland.
function stallRoof(g:T.Group,k:Joiner,id:Region,accent:number){
 const y=2.42,z=.1
 const pitched=(rise:number,colors:readonly number[],tile:Tile,wall:number)=>k.within(0,0,z,{},()=>k.gable({line:slope(1.08,rise,4,.3),y,half:1.42,fill:wall,wall:1.24,trim:wood,colors,tile,step:.3,turn:true}))
 // Cloth sags between the rails and ends in a scalloped edge.
 const canopy=(a:number,b:number,dip:number)=>{
  for(let j=0;j<9;j++)for(let q=0;q<6;q++){
   const v=(q+.5)/6,sag=dip*Math.sin(v*Math.PI)
   k.box(j%2?a:b,(j-4)*.322,y+.42-.42*v-sag,z-1+v*2.1,.322,.03,.4,{rx:.2+dip*1.5*Math.cos(v*Math.PI)},.015)
  }
  k.valance([a,b],0,y+.02,z+1.12,2.9,9,.26)
 }
 switch(id){
  case 'home':
   canopy(accent,pearl,.1)
   // A striped lighthouse, small enough to sit on the ridge pole.
   for(let j=0;j<4;j++)k.pole(j%2?red:pearl,0,y+.42+j*.17,-.35,.24-.022*j,.17)
   k.pole(wood,0,y+1.1,-.35,.21,.05);litGlass(shape(g,lamp,gold,0,y+1.22,-.35,.12,.2,.12),gold,.2,1.5)
   k.cone(accent,0,y+1.42,-.35,.21,.22);k.box(wood,0,y+.2,-.35,.6,.12,.5)
   break
  case 'lava':
   pitched(.82,[0xb5533a,0xa24632,0xc4654a],'square',0x5f4038)
   k.stones(0x75606a,.78,y+.3,-.35,.5,1.0,.46,5,.24,0x3a2c33);k.stones(0x8b7079,.78,y+1.28,-.35,.64,.13,.6,1,.2)
   litGlass(box(g,0xff6a21,.78,y+1.42,-.35,.36,.04,.32),0xff6a21,.5,1.4)
   break
  case 'sky':
   k.within(0,0,z,{},()=>k.spire({line:slope(1.36,.86,4,.3),y,colors:[0x5b8fc7,0x4e80b8,0x7aa8d8],tile:'round',step:.32,flat:.82}))
   k.pole(wood,0,y+1.0,z,.03,.4);k.box(brass,.13,y+1.14,z,.4,.05,.02);k.cone(brass,.38,y+1.14,z,.08,.15,{rz:-Math.PI/2})
   for(const s of [-1,1]){k.box(0xfff8e6,s*1.0,y+.62,z,.34,.22,.02,{rz:s*.35});k.pole(wood,s*.86,y+.42,z,.02,.5)}
   break
  case 'ice':{
   const line=slope(1.14,.8,4,.16)
   k.within(0,0,z,{},()=>{k.gable({line,y,half:1.46,fill:0x7d5038,wall:1.24,trim:wood,colors:[0x51779a,0x456a8c,0x638aac],tile:'round',step:.3,turn:true,from:2});k.snow(0xf4fbff,line,y+.02,1.46,.22,true)})
   for(let j=0;j<8;j++){const h=.12+.05*((j*3)%4);k.cone(0xd3eefb,(j-3.5)*.37,y-.07-h/2,z+1.13,.035,h,{rx:Math.PI})}
   break
  }
  case 'amazon':
   pitched(.84,[0xb39a4e,0xa48b45,0xc4ac5d],'straw',0x8d7438)
   for(const s of [-1,1])for(const r of [-.22,.22])k.pole(0x7f5a33,s*1.28,y+.92,z+r*.5,.035,.5,{rx:-Math.sign(r)*.7})
   for(let j=0;j<4;j++)k.ball(j%2?0xe4a03f:0xc75f3f,-.95+j*.13,2.12-.05*(j%2),1.0,.07,.09,.07)
   break
  case 'deep':
   // One scallop, ribbed from the hinge and open towards the counter.
   for(let j=-6;j<=6;j++){
    const a=j*.235,path=Array.from({length:7},(_,q)=>{const t=q/6,w=1.5*Math.sin(t*1.7);return [Math.sin(a)*w,y+.05+.95*Math.sin(t*2.5)*Math.cos(a*.8),-.72+t*2.0*(.55+.45*Math.cos(a))] as const})
    k.tube(j%2?0xf4b8bf:0xe28f9e,.175,path,7)
   }
   k.ball(0xfff4ea,0,y+.12,-.75,.34,.22,.22)
   for(const s of [-1,1])litGlass(oval(g,0x67e2e3,s*1.02,y+.12,.98,.1),0x67e2e3,.3,1)
   break
  case 'desert':
   canopy(0xc85a48,0xf6dfae,.17)
   for(const s of [-1,1]){k.pole(0x9c6843,s*1.36,1.2,1.22,.04,2.4);k.ball(brass,s*1.36,2.48,1.22,.07,.1,.07)}
   for(let j=0;j<3;j++)k.box([0x2f8f98,0xe8b04a,0x4a75a8][j]!,-.86+j*.14,1.62,-.62,.13,.7,.03,undefined,.04)
   k.pole(0x9c6843,-.6,1.98,-.62,.022,1,{rz:Math.PI/2})
   break
  case 'squirrel':
   k.within(0,0,z,{},()=>k.spire({line:[[0,.98],[.5,.88],[.95,.62],[1.24,.28],[1.36,-.05]],y,colors:[0xb5633a,0xa35631,0xc57549],tile:'round',step:.3,flat:.82}))
   k.pole(0x7a5233,.05,y+1.12,z,.075,.36,{rz:-.35});k.ball(0x8fb04a,.3,y+1.3,z,.22,.05,.11,{rz:.35});k.ball(0x78a045,-.1,y+1.24,z+.08,.16,.045,.09,{rz:-.5,ry:.8})
   break
  case 'moon':{
   const dome=new T.SphereGeometry(1.3,24,8,0,Math.PI*2,0,Math.PI/2);dome.scale(1,.62,.82)
   k.put(dome,0xc9cfe6,0,y+.06,z,undefined,0,q=>.92+.1*(Math.floor((Math.atan2(q.x,q.z)+Math.PI)*8/Math.PI)%2));dome.dispose()
   k.within(0,0,z,{},()=>k.loft(accent,[[y-.04,1.36,1.12],[y+.1,1.36,1.12],[y+.14,1.28,1.05]],2))
   // A crescent weather vane cut from brass sheet.
   const cut=new T.Shape();cut.absarc(0,0,.34,.9,5.4,false);cut.absarc(.13,.02,.25,5.1,1.15,true)
   const vane=new T.ExtrudeGeometry(cut,{depth:.05,bevelEnabled:false,curveSegments:12});k.put(vane,brass,0,y+1.3,z);vane.dispose();k.pole(brass,0,y+.92,z,.025,.3)
  }
 }
}
export function portStall(port:T.Group,id:Region,seed:number){
 const accent=colors[id],p=counter(id,seed),dock=harbor(id,seed)
 const deck=group(port,3.42,0,p.z-dock.start)
 deck.name='port-shop-'+id
 const k=joiner(id.charCodeAt(0)+id.length)
 // Other islands lay this floor themselves, in the timber of their pier.
 if(id==='home'){
  const d=joiner(17)
  for(let i=-3;i<=3;i++)d.box(0xd5a066,0,-.14,i*.49,3.48,.27,.47,undefined,.08)
  for(const x of [-1.32,1.32])for(const z of [-1.33,1.33]){
   d.pole(wood,x,-1.95,z,.13,4.4);d.box(accent,x,.16,z,.27,.1,.27);d.pole(0xd9c08c,x,.02,z,.15,.09)
  }
  deck.add(d.bake('stall-deck'))
 }
 const g=group(deck)
 g.rotation.y=-1.06
 // Counter with a boarded front, a lipped top and braced posts.
 k.box(0x5a3a2c,0,.54,.3,2.5,1.02,.94)
 for(let i=0;i<8;i++)k.box(accent,(i-3.5)*.325,.54,.8,.312,1.02,.07,undefined,.08)
 for(const s of [-1,1])for(let j=0;j<3;j++)k.box(accent,s*1.28,.54,-.02+j*.32,.07,1.02,.305,undefined,.08)
 k.box(wood,0,.09,.83,2.7,.14,.08)
 k.box(pearl,0,1.1,.3,2.84,.11,1.2);k.box(wood,0,1.17,.46,2.43,.08,.66)
 for(const s of [-1,1]){
  k.box(accent,s*1.19,1.23,.46,.10,.12,.66)
  k.box(wood,s*1.14,1.2,-.5,.17,2.4,.17);k.box(wood,s*1.22,1.74,.74,.12,1.26,.12)
  k.box(wood,s*1.18,2.36,.12,.12,.13,1.56);k.box(wood,s*1.17,2.16,-.26,.08,.5,.08,{rx:.75})
  // Hung on an iron hook and lit after dark.
  k.box(0x4a3b36,s*1.2,2.27,.98,.03,.03,.3);k.cone(0x4a3b36,s*1.2,2.16,1.08,.12,.12);k.pole(0x4a3b36,s*1.2,1.9,1.08,.08,.035)
  litGlass(shape(g,lamp,gold,s*1.2,2.0,1.08,.08,.18,.08),gold,.12,1.3)
 }
 k.box(wood,0,2.36,.74,2.6,.11,.11);k.box(wood,0,2.36,-.5,2.6,.11,.11)
 k.box(gold,0,.61,.85,.9,.62,.035);k.box(accent,0,.61,.87,.82,.54,.035)
 const emblem=group(g,0,.61,.94)
 const stock=group(g,0,1.2,.46)
 for(const x of [-.85,0,.85])priceTag(g,x,1.17,.86)
 stallRoof(g,k,id,accent)
 g.add(k.bake('stall-'+id))
 switch(id){
  case 'home':
   shape(emblem,ring,pearl,0,0,0,.23,.23,.23)
   for(const s of [-1,1])box(emblem,red,s*.23,0,.02,.13,.12,.13)
   for(let i=-2;i<=2;i++)oval(stock,i%2?red:gold,i*.38,.15,0,.19)
   break
  case 'lava':
   carve('flame',emblem,gold,0,0,0,.22,.28,.07)
   for(let i=-2;i<=2;i++)box(stock,i%2?0x555264:0xff7337,i*.45,.1,0,.4,.19,.32)
   break
  case 'sky':
   for(let i=-2;i<=2;i++)box(stock,i%2?0xffab94:pearl,i*.41,.14,0,.38,.29,.18).rotation.z=i*.12
   box(emblem,pearl,0,0,0,.61,.38,.04)
   for(const s of [-1,1])box(emblem,red,s*.14,.056,.04,.36,.04,.035).rotation.z=s*.62
   break
  case 'ice':
   for(let i=0;i<3;i++)box(emblem,pearl,0,0,0,.07,.54,.08).rotation.z=i*Math.PI/3
   for(let i=-2;i<=2;i++)oval(stock,i%2?0x61b7dc:0xb6f3ff,i*.44,.17,0,.13,.29,.16).rotation.z=.65
   break
  case 'amazon':
   for(let i=-2;i<=2;i++){
    oval(stock,gold,i*.43,.2,0,.19,.25,.19)
    carve('leaf',stock,accent,i*.43,.49,0,.16,.13,.08)
   }
   carve('leaf',emblem,0xbae958,0,0,0,.33,.24,.07)
   break
  case 'deep':
   oval(emblem,0xffb9e1,0,0,0,.24)
   for(let i=-3;i<=3;i++)oval(stock,i%2?pearl:0x64edda,i*.31,.14,0,.147)
   break
  case 'desert':
   for(let i=-2;i<=2;i++){
    oval(stock,i%2?0x38bdb2:0xe38c59,i*.46,.23,0,.21,.26,.21)
    box(stock,gold,i*.46,.47,0,.19,.11,.18)
   }
   carve('spark',emblem,gold,0,0,0,.25,.29,.09)
   break
  case 'squirrel':
   for(let i=-2;i<=2;i++){
    oval(stock,0xc57639,i*.4,.18,0,.16,.2,.16)
    oval(stock,wood,i*.4,.31,0,.19,.1,.19)
   }
   oval(emblem,gold,0,-.04,0,.18,.22,.1)
   oval(emblem,pearl,0,.12,0,.23,.11,.11)
   break
  case 'moon':
   for(let i=-2;i<=2;i++)carve('spark',stock,i%2?gold:pearl,i*.45,.24,0,.18,.23,.09)
   box(emblem,pearl,0,0,0,.67,.34,.07)
   box(emblem,red,.15,0,.05,.043,.34,.04)
 }
}
