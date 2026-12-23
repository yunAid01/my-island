import {skylineSite,skylineReserved} from '../world/skyline.ts'
import {settle} from '../world/community.ts'
import {span} from '../world/harbor.ts'
import {coast} from '../world/home.ts'
import * as T from 'three'
import {height,type Region} from '../world/terrain.ts'
import {retreatSites,retreatReserved} from '../world/retreat-sites.ts'
import {batch,box,group,oval,shape} from './toys.ts'

export function landmarks(parent:T.Object3D,id:Region,seed:number){
 const root=group(parent)
 const lots=settle(id,seed).residents
 const retreat=id==='home'?null:retreatSites(id,seed)
 const landmark=id==='home'?null:skylineSite(id,seed)
 const nearHome=(x:number,z:number)=>lots.some(h=>Math.hypot(x*span-h.x,z*span-h.z+1.45)<7)
 let n=seed+136
 const rnd=()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296)
 const cone=new T.ConeGeometry(1,1,6)
 const pillar=new T.CylinderGeometry(.78,1,1,7)
 const boulder=new T.DodecahedronGeometry(1,0)
 const at=(x:number,z:number,fixed=false)=>{
  const g=group(root,x,height(id,x,z,seed),z)
  // Consume the same random draws even when a prop is outside the visible set.
  if(!fixed&&(retreat&&retreatReserved(retreat,x*span,z*span)||
    landmark&&skylineReserved(landmark,x*span,z*span,id==='lava'?5.4:4.2)))g.removeFromParent()
  if(id==='amazon'||id==='ice'||id==='deep'||id==='squirrel'&&x!==0)g.scale.set(.4,.75,.4)
  return g
 }
 if(id==='moon'){
  for(let i=0;i<143;i++){
   const x=rnd()*21-10.5,z=rnd()*21-10.5
   if(nearHome(x,z)||height(id,x,z,seed)<-.48||Math.abs(x)<1.1&&z>6)continue
   const g=at(x,z),w=.063+rnd()**4*.58
   shape(g,boulder,0x746e90,0,.34*w,0,w*.74,w,w*.6).rotation.y=i
   if(i%5===0)for(let j=-1;j<=1;j++)shape(g,pillar,j?0x93dcf7:0xdcbbff,j*.097,.34,0,.11,.94-.32*Math.abs(j),.1).rotation.z=-j*.42
  }
  const station=at(-5.9,-4,true)
  shape(station,pillar,0x52445f,0,1.31,0,.57,2.72,.57)
  for(let j=-3;j<=3;j++)box(station,j%2?0xcfcae6:0x806fc2,j*.35,2.61+j*j*.09,0,.37,.163,1.68).rotation.z=j*.4
  box(station,0xffc462,0,3.1,0,.062,1.2,.068)
  batch(root);return
 }
 const pine=(x:number,z:number,size:number)=>{
  const g=at(x,z)
  g.scale.setScalar(size)
  shape(g,pillar,0x814332,0,.48,0,.14,1,.14)
  for(let j=0;j<3;j++){
   const w=.7-j*.13
   shape(g,cone,[0x215947,0x277654,0x459354][j]!,0,1+j*.48,0,w,1.43,w)
  }
 }
 function palm(x:number,z:number){
  const g=at(x,z)
  shape(g,pillar,0x996345,0,.86,0,.135,2.52,.135).rotation.z=.13
  for(let i=0;i<8;i++){
   const twig=group(g,-.26,2.05,0)
   twig.rotation.y=.785*i
   oval(twig,i%2?0x7bbb47:0x30845b,.54,0,0,.81,.095,.26).rotation.z=.36*Math.sin(i*4)
  }
 }
 if(id==='home'){
  for(let i=0;i<22;i++){
   const x=rnd()*16-8,z=-10-rnd()*2.8
   if(Math.abs(x)>1.45&&height(id,x,z,0)>1.3)pine(x,z,.51+rnd()*.52)
  }
  for(let i=0;i<52;i++){
   const a=i*2.4,r=coast(a)+.56+rnd()*.9
   if(Math.sin(a)<-.39)continue
   const w=.16+rnd()*.64
   if(Math.abs(r*Math.cos(a))<2.65&&r*Math.sin(a)>14)continue
   shape(root,boulder,i%2?0x8f8887:0xaf9994,r*Math.cos(a),-.62,r*Math.sin(a),w,w*.78,w*.86)
  }
 }
 if(id==='lava'){
  for(let i=0;i<50;i++){
   const a=i*2.4,r=6+rnd()*4,x=r*Math.cos(a),z=r*Math.sin(a)
   if(nearHome(x,z)||height(id,x,z,seed)<-.2)continue
   const g=at(x,z)
   for(let j=-1;j<=1;j++)shape(g,pillar,j===0?0x352737:0x533647,j*.42,height(id,x+j*.42,z,seed)-g.position.y+.16,0,.37,1.1+rnd()*1.74,.4)
  }
  oval(root,0xffb326,0,4.91,-2,1.4,1.16,1.4)
 }
 if(id==='desert'){
  for(const [x,z,w] of [[-5,-4,4],[4,-5,3.4],[7,-1,2]] as const){
   const g=at(x,z,true)
   for(let j=0;j<10;j++){
    const s=w*(1-j*.09)
    box(g,j===9?0xffd540:0xdf9347,0,j===0?-1.56:j*w*.098-.24,0,s,j===0?3.12+w*.2:w*.2,s)
   }
  }
  palm(-3.4,1);palm(-3.6,2);palm(3.55,.7)
 }
 if(id==='squirrel'){
  const g=at(0,-1,true)
  shape(g,pillar,0x84452a,0,2,0,1.55,5.6,1.55)
  for(let i=0;i<11;i++){
   const a=i*2.4,r=2.65-i*.18
   const branch=group(g)
   branch.rotation.y=a
   shape(branch,pillar,0x9c542e,1.33,3,0,.42,3,.46).rotation.z=-.96
   oval(branch,[0xe5792c,0xffbb38,0xc6472b][i%3]!,r,4+i*.31,0,1.96,1.47,1.84)
  }
  for(let i=0;i<35;i++){
   const step=group(g,0,.13*i-1.4,0)
   step.rotation.y=i*.29
   box(step,0xf7bb70,1.63,0,0,1.15,.18,.66)
  }
 }
 for(let i=0;i<155;i++){
  const x=rnd()*22-11,z=rnd()*22-11
  const y=height(id,x,z,seed)
  if(y<.07||nearHome(x,z))continue
  const w=.6+rnd()*.82
  if(id==='ice'&&i%3===0){
   const g=at(x,z)
   for(let j=-1;j<=1;j++)
    shape(g,cone,j?0x79d0fc:0xbcf4ff,.4*j,.55*w,0,.52,1.8*w+rnd()*1.9,.51).rotation.z=-j*.26
  }
  if(id==='amazon'){
   if(i%4===0){palm(x,z);continue}
   const g=at(x,z)
   shape(g,pillar,0x714834,0,w*.62,0,.19,w*1.65,.2)
   for(let j=0;j<3;j++)oval(g,[0x15604b,0x298957,0x8ac345][j]!,Math.cos(j*2.1)*.42,w*1.45+j*.24,Math.sin(j*2.1)*.42,w*.92,w*.72,w*.89)
  }
  if(id==='deep'){
   const g=at(x,z)
   const c=[0xff7577,0xbb6bec,0x46e5dd,0xfdb15a][i%4]!
   for(let j=-2;j<=2;j++)oval(g,c,j*.155,w*.36,Math.cos(j)*.19,.096,w*(.38+rnd()*.39),.11).rotation.z=-j*.27
  }
  if(id==='squirrel'&&Math.hypot(x,z)>5&&i%3===0){
   const g=at(x,z)
   oval(g,0xf7cf92,0,.32,0,.39,.61,.39)
   oval(g,0x884325,0,.74,0,.49,.24,.49)
   shape(g,pillar,0x633827,0,1,0,.075,.22,.075)
  }
 }
 batch(root)
}
