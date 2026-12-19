import {coast} from '../world/home.ts'
import * as T from 'three'
import {height,type Region} from '../world/terrain.ts'
import {batch,box,group,oval,shape} from './toys.ts'

export function landmarks(parent:T.Object3D,id:Region,seed:number){
 const root=group(parent)
 let n=seed+136
 const rnd=()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296)
 const cone=new T.ConeGeometry(1,1,6)
 const pillar=new T.CylinderGeometry(.78,1,1,7)
 const boulder=new T.DodecahedronGeometry(1,0)
 const at=(x:number,z:number)=>group(root,x,height(id,x,z,seed),z)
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
  shape(g,pillar,0x996345,0,1,0,.135,2.2,.135).rotation.z=.13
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
   shape(root,boulder,i%2?0x8f8887:0xaf9994,r*Math.cos(a),-.62,r*Math.sin(a),w,w*.78,w*.86)
  }
  const lip=height(id,0,-11.3,0)+.21
  oval(root,0x44cecf,0,.035,-9.15,1.48,.045,.58)
  for(let i=-5;i<=5;i++){
   const g=group(root,i*.167,0,-9.42)
   const h=lip+.15*rnd()
   box(g,i%3?0x68dbeb:0xd7ffff,0,h/2,-.76,.21,h+.32,.27).rotation.x=-.457
   oval(g,0xf3ffff,0,.135,rnd()*.34,.24,.13*rnd()+.07,.21)
  }
 }
 if(id==='lava'){
  for(let i=0;i<50;i++){
   const a=i*2.4,r=6+rnd()*4,x=r*Math.cos(a),z=r*Math.sin(a)
   if(height(id,x,z,seed)<-.2)continue
   const g=at(x,z)
   for(let j=-1;j<=1;j++)shape(g,pillar,j===0?0x352737:0x533647,j*.42,.26,0,.37,.8+rnd()*1.74,.4)
  }
  oval(root,0xffb326,0,5.45,-2,1.22,.12,1.22)
 }
 if(id==='sky'){
  for(const [x,z,r] of [[7,-5,3.1],[-1,-1,5.7],[-8,4,2.9],[7,5,3],[-9,-6,2.3]] as const){
   const g=at(x,z)
   const depth=r*.87
   const base=new T.CylinderGeometry(r,.22,depth,14,4)
   const verts=base.attributes.position!
   for(let i=0;i<verts.count;i++){
    const vx=verts.getX(i),vz=verts.getZ(i),y=verts.getY(i)
    const w=1+.4*(.5-y/depth)+.053*Math.sin(4*Math.atan2(vz,vx)+seed)
    verts.setXYZ(i,vx*w,y,vz*w)
   }
   base.computeVertexNormals()
   shape(g,base,0x806994,0,-depth*.5-.16,0)
   shape(g,new T.CylinderGeometry(r*.97,r*1.012,.36,28),0x81d1a1,0,-.12,0)
   oval(g,0xabe478,0,.018,0,r*.987,.18,r*.987)
   for(let j=0;j<9;j++){
    const a=j*2.4+seed
    const d=.22+rnd()*.53
    oval(g,0x5cb885,Math.cos(a)*r*.87,.1,Math.sin(a)*r*.87,d,d*.79,d)
   }
   if(x===-8||x===7&&z===5){
    pine(x,z,1.42);pine(x+1,z+.3,.84)
    continue
   }
   for(let k=0;k<6;k++){
    const a=k*Math.PI/3
    shape(g,pillar,0xffebba,1.22*Math.cos(a),1,1.22*Math.sin(a),.21,2.4,.21)
   }
   shape(g,pillar,0xf8c36b,0,2.3,0,1.72,.32,1.72)
   shape(g,cone,0x398e9a,0,3.24,0,1.94,1.7,1.94)
   oval(g,0xffcf55,0,4.16,0,.2)
  }
  for(let i=0;i<35;i++){
   const a=i*2.4,r=8+rnd()*9
   oval(root,0xf8faff,Math.cos(a)*r,-4+rnd()*2,Math.sin(a)*r,2.2,.88,1.55)
  }
 }
 if(id==='desert'){
  for(const [x,z,w] of [[-5,-4,4],[4,-5,3.4],[7,-1,2]] as const){
   const g=at(x,z)
   for(let j=0;j<10;j++){
    const s=w*(1-j*.09)
    box(g,j===9?0xffd540:0xdf9347,0,j*w*.098-.24,0,s,w*.2,s)
   }
  }
  palm(-3.4,1);palm(-3.6,2);palm(3.55,.7)
 }
 if(id==='squirrel'){
  const g=at(0,-1)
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
  if(y<.07)continue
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
   oval(g,0xf7cf92,0,.38,0,.39,.53,.39)
   oval(g,0x884325,0,.74,0,.49,.24,.49)
   shape(g,pillar,0x633827,0,1,0,.075,.22,.075)
  }
 }
 batch(root)
}
