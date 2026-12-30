import * as T from 'three'
import {modernAcademic,twinAcademic} from './architecture-variants.ts'
import {kit,soft,signBoard,type Kit} from '../city/city-kit.ts'
import {finish,made} from '../city/city-finish.ts'
import {campusHall,campusBlocks,campusGround} from '../../world/campus-pilot/layout.ts'
const ivory=0xf3eee3,white=0xf9f4e8,col=0xf9f8ed,slate=0x3b5059,glass=0x6a9eac,dark=0x3e697b,stone=0xc1b7a5
const material=()=>finish(new T.MeshStandardMaterial({vertexColors:true,roughness:.86}),false)
function window(k:Kit,x:number,y:number,z:number,w:number,h:number,side=0,pane=glass){
 // Recess, lintel/sill and slim glint. Every opening has depth and a jamb.
 if(side===0||side===2){
  const s=side===0?1:-1
  k.box(dark,x,y,z,w+.10,h+.11,.10)
  k.box(pane,x,y,z+s*.055,w,h,.035)
  k.box(0xc4dde1,x,y+h*.36,z+s*.079,w*.9,.08,.025)
  k.box(0xd8d9cc,x,y,z+s*.09,.055,h,.025)
  k.box(ivory,x,y-h/2-.055,z+s*.11,w+.19,.085,.19)
 }else{
  const s=side===1?1:-1
  k.box(dark,x,y,z,.10,h+.11,w+.10)
  k.box(pane,x+s*.055,y,z,.035,h,w)
  k.box(0xc4dde1,x+s*.079,y+h*.36,z,.025,.08,w*.9)
 }
}
function foundation(k:Kit,b:{x:number;z:number;w:number;d:number;base:number}){
 const y=Math.min(campusGround(b.x-b.w/2,b.z+b.d/2),campusGround(b.x+b.w/2,b.z+b.d/2),campusGround(b.x,b.z-b.d/2))-.32
 k.as(made.ashlar).box(stone,b.x,(b.base+y)/2,b.z,b.w+.25,b.base-y,b.d+.25)
 k.as(made.stone).box(ivory,b.x,b.base-.055,b.z,b.w+.55,.13,b.d+.55)
}
export function campusAdministration(root:T.Object3D){
 const k=kit(),b=campusHall,{x,z,w,d,base}=b,front=z+d/2
 foundation(k,b)
 // Wide wings, recessed lower colonnade and upper horizontal bands.
 k.as(made.ashlar).geo(soft,white,x,base+4.2,z,w,8.4,d)
 k.box(ivory,x,base+9.35,z,w+.35,.34,d+.32)
 k.as(made.roof).box(0xb4b1a8,x,base+9.57,z,w+.07,.32,d-.12)
 k.box(col,x,base+9.80,z,w+.38,.24,d+.44)
 // The lower gallery projects ahead, supported by pale square pilasters.
 k.box(0x8caeb5,x,base+1.25,front+.075,w-6.2,2.5,.15)
 k.box(0x526c79,x,base+1.24,front+.17,9.1,2.5,.1)
 for(let i=-7;i<=7;i++){
  const px=x+i*1.96
  k.geo(soft,col,px,base+1.35,front+.93,.38,2.7,.45)
  k.box(ivory,px,base+.12,front+.93,.68,.24,.71)
  k.box(col,px,base+2.59,front+.93,.65,.21,.69)
 }
 k.box(white,x,base+2.79,front+.78,w-4.2,.42,2.0)
 // Three distinct horizontal floors, framed aqua vertical windows.
 for(let j=0;j<3;j++){
  const y=base+3.65+j*1.85
  for(const side of [0,2])for(let i=0;i<20;i++){
   const px=x-w/2+1.19+i*(w-2.38)/19
   window(k,px,y,side===0?front+.012:z-d/2-.012,1.02,1.25,side,(i+j)%5===0?0x85acb2:glass)
  }
  for(const side of [-1,1])for(let i=0;i<7;i++)window(k,x+side*(w/2+.01),y,z-d/2+1.2+i*(d-2.4)/6,1.1,1.25,side===1?1:3)
  k.box(ivory,x,y+.84,front+.08,w+.13,.20,.21)
 }
 // End towers rise just above the broad cream facade, with rounded caps.
 for(const s of [-1,1]){
  const px=x+s*(w/2-1.65)
  k.geo(soft,col,px,base+5,z,3.65,10.0,d+.22)
  for(let i=0;i<4;i++)window(k,px,base+1.5+i*2,front+.18,.9,1.15)
  k.box(ivory,px,base+10.05,z,4.02,.29,d+.44)
  k.geo(soft,0xe5e4dc,px,base+10.24,z,3.85,.22,d+.22)
 }
 // Signature central polygonal clock lantern and low slate polygonal hip roof.
 k.cyl(white,x,base+10.45,z+.7,4.0,2.35,12)
 k.cyl(ivory,x,base+11.6,z+.7,4.3,.24,12)
 k.cyl(slate,x,base+12.55,z+.7,4.67,1.62,12,.29)
 k.cyl(0x78848a,x,base+13.45,z+.7,1.35,.25,12)
 for(let i=0;i<6;i++){
  const a=2*Math.PI*i/6,px=x+Math.sin(a)*3.91,pz=z+.7+Math.cos(a)*3.91
  k.geo(soft,dark,px,base+10.0,pz,1.22,.82,.13,a)
 }
 const cz=z+4.72,cy=base+10.95
 k.cyl(0x687d7d,x,cy,cz,.78,.10,24,1,0,Math.PI/2)
 k.cyl(white,x,cy,cz+.06,.68,.065,24,1,0,Math.PI/2)
 for(let i=0;i<12;i++){const a=i*Math.PI/6;k.box(slate,x+Math.sin(a)*.55,cy+Math.cos(a)*.55,cz+.11,.045,.11,.04,0,0,-a)}
 k.box(slate,x+.12,cy+.14,cz+.15,.07,.35,.04,0,0,-.68);k.box(slate,x-.18,cy+.14,cz+.15,.065,.48,.04,0,0,.83)
 root.add(k.mesh('campus-beomjeong-hall',material()))
 signBoard(root,'범정관',x,base+9.12,front+.23,3.6,0,'#ecece0','#41586a')
}
export function campusAcademics(root:T.Object3D){
 for(const [id,b] of campusBlocks.entries()){
  const k=kit(),{x,z,w,d,h,base,color}=b,front=z+d/2
  foundation(k,b)
  if(id===0||id===2){if(id===0)modernAcademic(k,b);else twinAcademic(k,b);root.add(k.mesh('campus-academic-'+id,material()));continue}
  k.as(made.brick).box(color,x,base+h/2,z,w,h,d)
  k.as(made.ashlar).box(0xe6dac7,x,base+1.9,z,w+.12,3.8,d+.12)
  const floors=Math.max(3,Math.floor(h/2.55))
  for(let j=0;j<floors;j++){
   const y=base+1.45+j*(h-2.0)/floors
   const count=Math.floor(w/2.3)
   for(let i=0;i<count;i++){
    const px=x+((i+.5)/count-.5)*(w-1.2)
    window(k,px,y,front+.065,.95,1.42,0,(i+j)%4?glass:0x9cb8b7)
    if(i%2===0)window(k,px,y,z-d/2-.025,.96,1.42,2)
   }
   for(const s of [-1,1])for(let i=0;i<Math.floor(d/2.5);i++)window(k,x+s*(w/2+.012),y,z+((i+.5)/Math.floor(d/2.5)-.5)*(d-1.4),.94,1.35,s===1?1:3)
   if(j)k.box(0xd6c6b1,x,y-.88,front+.085,w+.15,.12,.19)
  }
  // An off-centre stair bay and deep white entry canopy differentiate blocks.
  const bx=x+w*.24
  k.geo(soft,0xb8d0cd,bx,base+h*.48,front+.15,3.3,h*.91,.41)
  for(let i=1;i<floors*2;i++)k.box(slate,bx,base+h*i/(floors*2),front+.4,3.22,.075,.06)
  k.box(ivory,bx,base+2.85,front+1.05,5,.28,2.2)
  for(const a of [-1,1])k.box(col,bx+2.1*a,base+1.31,front+1.77,.22,2.62,.22)
  k.box(ivory,x,base+h+.07,z,w+.43,.23,d+.43)
  k.as(made.roof).box(0xbeb9a8,x,base+h+.24,z,w-.22,.20,d-.22)
  if(b.kind==='library'){
   k.box(0xe4dccd,x,base+h+.85,z,w*.66,1.2,d*.54)
   for(let i=0;i<8;i++)window(k,x+((i+.5)/8-.5)*w*.61,base+h+.85,z+d*.272,.86,.73)
   k.box(0xc9c5b6,x,base+h+1.5,z,w*.7,.19,d*.57)
  }else k.box(color,x-w*.22,base+h+.81,z-d*.2,w*.32,1.12,d*.3)
  root.add(k.mesh('campus-academic-'+id,material()))
 }
}
