import * as T from 'three'
import {soft,type Kit} from '../city/city-kit.ts'
import {made} from '../city/city-finish.ts'
import type {District} from './masterplan-layout.ts'
type Tower=(k:Kit,x:number,z:number,y:number,w:number,d:number,h:number,c:number,style:number)=>void
const white=0xf0ebdf,cream=0xd8c6ac,teal=0x6d9da7,brick=0xb66d52,ink=0x425e66
function hip(k:Kit,x:number,z:number,y:number,w:number,d:number,h:number,c:number){
 const g=new T.CylinderGeometry(.22,1,h,4,1,false,Math.PI/4)
 k.as(made.roof).geo(g,c,x,y+h/2,z,w/Math.SQRT2,1,d/Math.SQRT2);g.dispose()
}
export function masterplanSignature(k:Kit,b:District,y:number,tower:Tower):boolean{
 const {name,x,z,w,d,h,form}=b
 if(form==='insangsa'){
  const side=name==='사범관'?-1:name==='인문관'?1:0,towerX=x+side*w*.23
  // Related beige masonry, visibly different forward tower silhouettes.
  const wingH=h*(side===0?.66:.76),tall=h*(side===0?1.10:1.04)
  tower(k,x,z-d*.08,y,w,d*.84,wingH,side===1?0xc8ab85:side===0?0xd0b89b:0xc3a989,0)
  k.as(made.stone).box(0xd8bea0,towerX,y+tall*.50,z+d*.19,w*.32,tall,d*.58)
  k.box(teal,towerX+w*.075,y+tall*.51,z+d*.487,w*.10,tall*.85,.19)
  hip(k,towerX,z+d*.19,y+tall,w*.34,d*.64,1.15,0x85877e)
  for(const s of [-1,1])k.box(white,x+s*w*.28,y+wingH*.64,z+d*.34,w*.31,.21,.16)
 }else if(form==='union'){
  tower(k,x-w*.22,z-d*.14,y,w*.52,d*.75,h,brick,0)
  tower(k,x+w*.28,z+d*.05,y,w*.40,d*.83,h*.64,0xb96750,0)
  for(let f=0;f<3;f++){
   const yy=y+2.2+f*2.4
   k.box(white,x+w*.07,yy,z+d*.47,w*.78,.20,.45)
   for(let i=0;i<8;i++)k.box(white,x+(i-3.5)*w*.088,yy+.51,z+d*.48,.13,1.02,.14)
  }
 }else if(form==='law'||form==='library'||form==='international'||form==='memorial'){
  const hh=form==='memorial'?.80:1
  tower(k,x-w*.29,z,y,w*.42,d,h*.82*hh,white,1)
  tower(k,x+w*.29,z-d*.08,y,w*.42,d*.84,h*hh,0xe5e5df,1)
  const cross=w*.24,glassH=form==='law'?h*.91:h*.73
  k.box(0x467985,x,y+glassH*.5,z+d*.09,cross,glassH,d*.88)
  k.box(teal,x,y+glassH*.5,z+d*.54,cross,.98*glassH,.13)
  for(let i=1;i<4;i++)k.box(ink,x-cross/2+i*cross/4,y+glassH*.5,z+d*.56,.09,glassH,.12)
  for(let i=1;i<4;i++)k.box(ink,x,y+i*glassH/4,z+d*.56,cross,.085,.14)
 }else if(form==='gym'){
  // Broad vaulted silver roof; actual mesh, not a flat rectangle.
  k.as(made.stone).box(0xc6c7c0,x,y+h*.24,z,w,h*.48,d)
  k.box(teal,x,y+2.0,z+d*.51,w*.83,2.65,.13)
  const n=16,verts:number[]=[],ix:number[]=[]
  for(const zz of [-d/2,d/2])for(let i=0;i<=n;i++){
   const a=Math.PI*i/n;verts.push(w/2*Math.cos(a),h*.41*Math.sin(a),zz)
  }
  for(let i=0;i<n;i++)ix.push(i,i+1,n+2+i,i,n+2+i,n+1+i)
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(verts,3));g.setIndex(ix);g.computeVertexNormals()
  k.as(made.roof).geo(g,0x879ba3,x,y+h*.49,z);g.dispose()
  for(let i=0;i<9;i++)k.box(white,x+(i-4)*w*.10,y+2.0,z+d*.52,.14,3.7,.26)
 }else if(form==='music'){
  tower(k,x-w*.20,z-d*.08,y,w*.55,d*.84,h,0xba7256,0)
  k.as(made.stone).box(white,x+w*.23,y+h*.37,z,w*.48,h*.73,d)
  k.box(teal,x+w*.23,y+2.1,z+d*.51,w*.40,2.9,.16)
  k.box(white,x+w*.23,y+3.6,z+d*.55,w*.48,.28,1.2)
  for(let i=0;i<5;i++)k.box(white,x+w*.23+(i-2)*w*.085,y+1.7,z+d*.60,.24,3.4,.29)
 }else if(form==='engineering'){
  const n=name==='공학관 권역'?3:1
  for(let i=0;i<n;i++){
   const xx=x+((i+.5)/n-.5)*w,zz=z+(i-(n-1)/2)*d*.12,hh=h*(.82+.07*i),ww=w/n-.35
   tower(k,xx,zz,y,ww,d*.78,hh,brick,0)
   for(let j=0;j<3;j++)k.box(teal,xx,y+2.8+j*2.65,zz+d*.398,ww*.84,1.00,.13)
   k.box(white,xx-ww*.35,y+hh*.49,zz+d*.40,.22,hh*.94,.18)
  }
 }else if(form==='art'||form==='museum'){
  k.as(made.stone).geo(soft,form==='art'?0xd1b28e:cream,x,y+h*.30,z,w,h*.6,d)
  k.as(made.stone).box(white,x-w*.12,y+h*.71,z-d*.13,w*.70,h*.29,d*.70)
  k.box(teal,x,y+1.65,z+d*.51,w*.66,2.65,.13)
 }else if(form==='heritage'){
  tower(k,x,z,y,w,d,h,white,1)
  k.box(ink,x,y+h*.59,z+d*.51,w*.74,h*.55,.2)
  for(let i=0;i<13;i++)k.box(white,x+(i-6)*w*.052,y+h*.59,z+d*.53,.14,h*.54,.26)
 }else return false
 return true
}
