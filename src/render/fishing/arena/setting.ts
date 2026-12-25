import * as T from 'three'
import {joiner} from '../../house-kit.ts'
import type {Kit} from '../../shop-room.ts'
import type {ArenaTheme} from './themes.ts'

const blob=new T.IcosahedronGeometry(1,1)
function lump(k:Kit,c:number,x:number,y:number,z:number,w:number,h:number,d:number,turn=0){const g=blob.clone();g.scale(w,h,d);k.put(g,c,x,y,z,{ry:turn},.06);g.dispose()}
// Just a small landing to stand on. Nothing is built in front of it.
function jetty(k:Kit,{wood,trim}:ArenaTheme){
 for(let i=0;i<9;i++)k.box(wood,0,.42,.62-i*.02+i*.52-.9,3.3,.14,.49,undefined,.08)
 for(const s of [-1,1]){k.box(wood,s*1.45,.26,1.5,.2,.2,4.7);for(const z of [-.55,1.6,3.6]){k.pole(wood,s*1.62,-.3,z,.13,1.9);k.pole(trim,s*1.62,.72,z,.15,.12)}}
 // A bucket and a tackle box, kept clear of the line.
 k.pole(trim,-1.05,.68,.75,.23,.4);k.pole(0xe8f7fa,-1.05,.89,.75,.19,.03);k.box(0xc75b45,1.02,.62,1.15,.62,.28,.4);k.box(0xffe2a8,1.02,.78,1.15,.66,.06,.44)
}
function sides(k:Kit,{rock,tints}:ArenaTheme){
 for(let i=0;i<46;i++){
  const s=i%2?1:-1,z=3-k.roll()*21,x=s*(6.4+k.roll()*5.5+Math.max(0,-z-1)*.55),size=.5+.8*k.roll()
  if(i%3)lump(k,rock,x,-1.45+(i%5===1?.75:0),z,size*1.3,size*.85,size,k.roll()*6)
  else for(let j=0;j<5;j++)k.tube(tints[(i+j)%tints.length]!,.055*size,[[x+j*.16-.32,-1.9,z],[x+j*.16-.24,-1.1,z+.1],[x+j*.18-.4,-.55-.1*(j%3),z]],6)
 }
}
const tree=(k:Kit,trunk:number,leaf:number,x:number,y:number,z:number,s:number,tall=1)=>{k.pole(trunk,x,y+s*.7*tall,z,.16*s,1.5*s*tall);for(const [a,b,c,r] of [[0,1.9,0,1],[-.7,1.5,.2,.72],[.72,1.55,.1,.75],[.1,1.45,.6,.7]] as const)lump(k,leaf,x+a*s,y+(b+tall-1)*s,z+c*s,r*s,r*.85*s,r*s,a*3)}
function shore(k:Kit,{shore:kind,tints,rock}:ArenaTheme){
 const [a,b,c]=tints as [number,number,number],spread=(n:number,from:number,to:number,build:(x:number,z:number,s:number,i:number)=>void)=>{for(let i=0;i<n;i++){const u=(i+.5)/n;build(-46+92*u+3*(k.roll()-.5),-(from+(to-from)*k.roll()),.8+.5*k.roll(),i)}}
 switch(kind){
  case 'isles':
   for(const [x,z,s] of [[-27,-44,1],[24,-50,1.25],[2,-62,.8]] as const){lump(k,c,x,-.4,z,9*s,1.5*s,4*s);lump(k,a,x+.5,.5,z-.5,7*s,2.4*s,3.2*s);for(let i=0;i<5;i++)tree(k,0x8a5f3e,i%2?a:b,x-4+i*2.1,2*s,z+.6*(i%2),1.15*s)}
   for(let i=0;i<5;i++)k.pole(i%2?0xe4604c:0xfffaf0,-20.5,1.5+i*1.25,-42,1.05-.11*i,1.25);k.pole(0xffe39a,-20.5,7.7,-42,.5,.9);k.cone(0x3a7fc4,-20.5,8.7,-42,.8,1)
   for(const [x,z,s] of [[9,-40,1],[15,-47,.75]] as const){k.box(0x9a6640,x,.45*s,z,3*s,.8*s,1*s);k.pole(0x7a5233,x,2.5*s,z,.07,4*s);k.within(x,1.2*s,z,{},()=>{const g=new T.BufferGeometry().setFromPoints([[.12,.1,0],[1.7*s,.2,0],[.12,3*s,0],[-1.2*s,.2,0],[-.12,.1,0],[-.12,2.5*s,0]].map(p=>new T.Vector3(...p)));g.computeVertexNormals();k.put(g,0xfffaf0,0);g.dispose()})}
   break
  case 'volcano':for(const [x,s] of [[-26,1],[4,1.5],[31,.9]] as const){k.pole(a,x,1,-60,1,1);const g=new T.CylinderGeometry(1.6*s,9*s,10*s,18,3);k.put(g,b,x,4*s,-60);g.dispose();k.pole(c,x,9.1*s,-60,1.45*s,.3);for(let i=0;i<4;i++)k.tube(c,.22,[[x+(i-1.5)*.7*s,9*s,-58.2],[x+(i-1.5)*1.6*s,6*s,-55.6],[x+(i-1.5)*2.2*s,3*s,-53]],6)}spread(16,38,46,(x,z,s,i)=>lump(k,i%2?a:rock,x,0,z,3*s,1.6*s,2));break
  case 'cloud':spread(26,34,58,(x,z,s,i)=>{for(let j=0;j<4;j++)lump(k,tints[(i+j)%3]!,x+j*1.9-3,.3+(j%2)*1.1*s+(i%4===0?8:0),z,2.3*s,1.5*s,1.6)});break
  case 'ice':spread(20,36,56,(x,z,s,i)=>{const g=new T.ConeGeometry(2.6*s,(3+(i%4)*2)*s,5,1);k.put(g,tints[i%3]!,x,1.4*s,z,{ry:i},.05);g.dispose();lump(k,a,x+2,.1,z+1,3*s,.7,2)});break
  case 'jungle':spread(30,32,44,(x,z,s,i)=>tree(k,0x6d4c31,i%2?a:b,x,0,z,2.3*s,1.35));spread(26,29,31,(x,z,s,i)=>lump(k,i%2?c:a,x,.2,z,2.4*s,1.3*s,1.5));break
  case 'coral':spread(24,30,52,(x,z,s,i)=>{for(let j=-2;j<=2;j++)k.tube(tints[i%3]!,.32*s,[[x,0,z],[x+j*.8*s,2.6*s,z],[x+j*1.5*s,(4.6-.5*Math.abs(j))*s,z]],7)});break
  case 'dune':spread(14,40,56,(x,z,s,i)=>lump(k,i%2?a:b,x,-.3,z,9*s,2.6*s,4));spread(9,33,36,(x,z,s)=>{k.tube(0x9a6b42,.2,[[x,0,z],[x+.3,2.4*s,z],[x+.9,4.4*s,z]],7);for(let j=0;j<7;j++){const q=j*.9;k.tube(c,.17,[[x+.9,4.4*s,z],[x+.9+Math.cos(q)*1.1,4.9*s,z+Math.sin(q)],[x+.9+Math.cos(q)*2.1,4*s,z+Math.sin(q)*1.8]],5)}});break
  case 'autumn':spread(32,32,46,(x,z,s,i)=>tree(k,0x7a5233,tints[i%3]!,x,0,z,2.1*s,1.1));break
  case 'moon':spread(12,40,56,(x,z,s,i)=>lump(k,i%2?a:b,x,-.4,z,7*s,2.6*s,4));spread(11,33,38,(x,z,s,i)=>{for(let j=-1;j<=1;j++){const g=new T.ConeGeometry(.45*s,(2.6-Math.abs(j))*s,5);k.put(g,i%2?c:0xcdb8ff,x+j*.8,1*s,z,{rz:-j*.3});g.dispose()}})
 }
}
export function nearSetting(theme:ArenaTheme){const k=joiner(1201);jetty(k,theme);sides(k,theme);return k.bake('arena-near')}
export function farSetting(theme:ArenaTheme){const k=joiner(1213);shore(k,theme);const m=k.bake('arena-shore');m.castShadow=m.receiveShadow=false;return m}
