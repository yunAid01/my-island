import * as T from 'three'
import {slope,type Joiner} from '../parts/house-kit.ts'
import {litGlass} from '../parts/window-glow.ts'
import {porch} from './doors.ts'
import {arch,aqua,archWindow,brick,copper,cream,gold,halfDisc,lathe,navy,onion,trim,warm} from './kit.ts'

const ring=new T.TorusGeometry(1,.07,8,44)
// Red brick walls with a thin pale course now and then. The bricks that stand
// out in colour are laid one by one; the rest read as rows.
export function bricks(k:Joiner,x:number,y:number,z:number,w:number,h:number,d:number,pale=6){
 const rows=Math.round(h/.24),tall=h/rows,tones=[brick,0xc4614a,0xcb6650,0xbf5c46]
 for(let j=0;j<rows;j++){const c=j%pale===pale-1;k.box(c?cream:tones[j*3%4]!,x,y+(j+.5)*tall,z,w-(c?0:j%2?.05:.08),tall+.005,d-(c?0:j%2?.05:.08),undefined,.03)}
 for(const [long,out,ry] of [[w,d,0],[w,d,Math.PI],[d,w,Math.PI/2],[d,w,-Math.PI/2]] as const)k.within(x,y,z,{ry},()=>{
  for(let i=0;i<long*h*1.7;i++){
   const j=Math.floor(k.roll()*rows);if(j%pale===pale-1)continue
   const at=(Math.floor(k.roll()*(long/.46))+.5+(j%2)*.5)*.46-long/2;if(Math.abs(at)>long/2-.26)continue
   k.box([0xa94d3c,0xdd8465,0x9c4636,0xd8795c][i%4]!,at,(j+.5)*tall,out/2-.012,.42,tall-.05,.03)
  }
 })
}
// The middle: a cathedral of a gate, a great clock, and the glass dome.
export function hall(k:Joiner,g:T.Group){
 porch(k,g)
 for(const s of [-1,1])for(let j=0;j<11;j++)k.box(j%2?cream:trim,s*3.3,.8+j*.6,2.18,j%2?.62:.8,.52,.16)
 // The gate itself, wide enough for a parade.
 const fan=new T.Mesh(halfDisc);fan.position.set(0,3.4,2.24);fan.rotation.x=Math.PI/2;fan.scale.set(2.2,.05,2.2);litGlass(fan,aqua,.12,1.1);g.add(fan)
 arch(k,cream,0,3.4,2.3,2.42,.44,17,brick,.36);arch(k,gold,0,3.4,2.38,2.14,.09,24,gold,.2)
 for(let i=1;i<8;i++){const a=i/8*Math.PI;k.box(gold,1.42*Math.cos(a),3.4+1.42*Math.sin(a),2.3,1.45,.05,.05,{rz:a})}
 arch(k,gold,0,3.4,2.31,.72,.08,12);
 k.box(trim,0,3.36,2.36,4.9,.24,.4)
 for(const s of [-1,1]){k.box(cream,s*2.42,1.95,2.3,.44,2.7,.36);k.box(trim,s*2.42,3.22,2.36,.62,.16,.5);k.box(trim,s*2.42,.66,2.36,.62,.24,.5)}
 for(const i of [-1,1]){
  k.box(navy,i*1.42,1.78,2.22,1.3,2.5,.12)
  for(const s of [-1,1]){
   const leaf=new T.Mesh(new T.PlaneGeometry(.46,1.5));leaf.position.set(i*1.42+s*.29,2.05,2.3);litGlass(leaf,warm,.1,1.05);g.add(leaf)
   k.box(copper,i*1.42+s*.29,.92,2.29,.5,.56,.05);k.pole(gold,i*1.42+s*.08,1.7,2.34,.025,.6)
  }
 }
 // Cornice, then a gable with the great clock.
 k.box(trim,0,7.28,.1,7.5,.24,4.7);k.box(cream,0,7.5,.1,7.8,.2,5)
 for(let i=0;i<20;i++)k.box(gold,-3.6+i*.379,7.08,2.3,.16,.16,.12)
 k.within(0,0,.35,{},()=>k.gable({line:slope(3.7,2.7,7,.3),y:7.6,half:2.05,fill:cream,wall:1.82,trim:gold,colors:[copper,0x277a73,0x3fa197],tile:'round',step:.36}))
 for(const s of [-1,1])for(let j=0;j<3;j++)lathe(k,gold,s*(3.72-j*1.12),7.75+j*.78,2.46,[[0,0],[.15,0],[.06,.12],[.17,.3],[.05,.5],[0,.52]],10)
 const plate=new T.Mesh(new T.CylinderGeometry(1.04,1.04,.1,40));plate.position.set(0,8.5,2.44);plate.rotation.x=Math.PI/2;litGlass(plate,0xfff6dc,.25,1.15);g.add(plate)
 for(const [r,c] of [[1.12,gold],[1.3,navy]] as const){const b=ring.clone();b.scale(r,r,1.6);k.put(b,c,0,8.5,2.46);b.dispose()}
 for(let i=0;i<12;i++){const a=i/6*Math.PI;k.box(navy,.86*Math.sin(a),8.5+.86*Math.cos(a),2.51,i%3?.05:.1,.2,.03,{rz:-a})}
 // A drum of windows carries the dome over the hall.
 lathe(k,cream,0,8.9,-1,[[0,0],[2.15,0],[2.15,1.5],[2.35,1.6],[2.35,1.8],[0,1.8]],28)
 for(let i=0;i<12;i++){const a=(i+.5)/6*Math.PI,x=2.17*Math.sin(a),z=2.17*Math.cos(a)-1;k.within(x,9.72,z,{ry:a},()=>{k.box(warm,0,0,0,.52,.9,.06);k.box(trim,.38,0,.02,.14,1.3,.16)})}
 lathe(k,copper,0,10.7,-1,[[2.32,0],[2.28,.5],[2.05,1.1],[1.6,1.65],[1,2.02],[.5,2.18],[0,2.2]],36,p=>Math.floor(Math.atan2(p.z,p.x)/Math.PI*18+36)%3?1:1.55)
 lathe(k,cream,0,12.8,-1,[[0,0],[.62,0],[.62,.12],[.46,.16],[.46,.86],[.62,.92],[.62,1.02],[0,1.02]],16)
 onion(k,0,13.8,-1,.5)
}
// Clock towers either side, taller than the fir in the square.
export function tower(k:Joiner,g:T.Group,s:number){
 const x=s*4.35,z=1.05
 k.box(trim,x,.75,z,2.3,.5,2.3)
 bricks(k,x,1,z,1.9,8.2,1.9)
 for(const [y,w] of [[4.3,2.2],[9.2,2.3]] as const){k.box(trim,x,y,z,w,.2,w);k.box(gold,x,y+.14,z,w-.12,.07,w-.12)}
 archWindow(k,g,x,1.7,z+.97,.8,2);archWindow(k,g,x,4.9,z+.97,.62,1.5)
 k.box(navy,x,7.65,z+.96,1.3,1.3,.08)
 const dial=new T.Mesh(new T.CylinderGeometry(.5,.5,.06,28));dial.position.set(x,7.65,z+1.02);dial.rotation.x=Math.PI/2;litGlass(dial,0xfff6dc,.25,1.15);g.add(dial)
 // The belfry: four open arches with a bell.
 for(const u of [-1,1])for(const v of [-1,1])k.box(cream,x+u*.78,10.2,z+v*.78,.34,1.8,.34)
 for(let j=0;j<4;j++)k.within(x,10.5,z,{ry:j*Math.PI/2},()=>arch(k,trim,0,0,.82,.56,.18,7))
 lathe(k,gold,x,9.7,z,[[0,.8],[.1,.8],[.18,.62],[.24,.3],[.38,.06],[.4,0],[0,0]],16)
 k.box(trim,x,11.2,z,2.2,.22,2.2)
 for(const u of [-1,1])for(const v of [-1,1])lathe(k,gold,x+u*.96,11.3,z+v*.96,[[0,0],[.13,0],[.05,.14],[.14,.32],[0,.55]],8)
 onion(k,x,11.3,z,.92)
}
