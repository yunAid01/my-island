import * as T from 'three'
import {soft,type Kit} from '../city/city-kit.ts'
import {made} from '../city/city-finish.ts'
import {masterplanSurfaceY as landscapeHeight} from './masterplan-terrain.ts'
import {masterplanSignature} from './masterplan-signatures.ts'
import {campusDistricts,type District} from './masterplan-layout.ts'
const cream=0xede5d6,white=0xf3f0e3,stone=0xc9c4b5,glass=0x739faa,ink=0x536b72,brick=0xb98365
export function districtBase(b:District){
 return Math.max(...[-1,1].flatMap(x=>[-1,1].map(z=>landscapeHeight(b.x+x*b.w/2,b.z+z*b.d/2))))+.2
}
function tower(k:Kit,x:number,z:number,y:number,w:number,d:number,h:number,c:number,style:number){
 k.as(style===0?made.brick:made.stone).box(c,x,y+h/2,z,w,h,d)
 k.as(made.stone).box(cream,x,y+.65,z,w+.15,1.3,d+.15)
 const floors=Math.max(2,Math.round(h/2.8)),bays=Math.max(3,Math.floor(w/3))
 for(let f=0;f<floors;f++){
  const yy=y+1.3+f*(h-1.4)/floors
  for(let j=0;j<bays;j++){
   const xx=x+((j+.5)/bays-.5)*(w-.8)
   k.box(ink,xx,yy,z+d/2+.035,1.14,1.24,.085)
   k.box(glass,xx,yy,z+d/2+.09,1.01,1.08,.04)
   k.box(glass,xx,yy,z-d/2-.07,1.01,1.08,.07)
  }
  for(const s of [-1,1])for(let j=0;j<Math.floor(d/3);j++)k.box(glass,x+s*(w/2+.06),yy,z+((j+.5)/Math.floor(d/3)-.5)*(d-.6),.09,1.08,1.02)
  if(style===1)k.box(white,x,yy+.78,z+d/2+.075,w+.12,.14,.19)
 }
 k.box(cream,x,y+h+.10,z,w+.32,.20,d+.32)
 k.as(made.roof).box(0xbab8ad,x,y+h+.24,z,w-.12,.13,d-.12)
}
function core(k:Kit,b:District,y:number){
 const {x,z,w,d,h,form}=b
 if(masterplanSignature(k,b,y,tower))return
 if(form==='brick'){
  // Academic courtyard wings, rather than another single monolith.
  tower(k,x-w*.26,z,y,w*.48,d,h,brick,0)
  tower(k,x+w*.29,z-d*.14,y,w*.41,d*.72,h*.84,0xc59a77,0)
  tower(k,x,z-d*.33,y,w*.46,d*.28,h*.6,brick,0)
 }else if(form==='residential'){
  for(let i=0;i<3;i++)tower(k,x+(i-1)*w*.32,z+(i%2)*d*.14,y,w*.28,d*.80,h*(.76+i*.12),0xd8cbbc,1)
 }else if(form==='terraces'&&b.name==='공학관 권역'){
  for(let i=0;i<3;i++){
   const xx=x+(i-1)*w*.32,zz=z+(i-1)*d*.13,hh=h*(.82+.09*i)
   tower(k,xx,zz,y,w*.30,d*.70,hh,0xbe8766,0)
   for(let j=0;j<3;j++)k.box(0x6296a2,xx,y+3+j*2.6,zz+d*.355,w*.26,.91,.10)
   k.box(cream,xx-w*.11,y+hh*.52,zz+d*.36,.25,hh*.92,.19)
  }
 }else if(form==='terraces'){
  tower(k,x-w*.22,z,y,w*.55,d,h*.78,0xd0a889,0)
  tower(k,x+w*.27,z-d*.13,y,w*.43,d*.78,h,white,1)
  k.box(ink,x-w*.02,y+h*.40,z+d*.32,w*.24,h*.45,d*.35)
  k.box(glass,x-w*.02,y+h*.40,z+d*.5,w*.22,h*.40,.09)
 }else if(form==='glass'){
  tower(k,x,z,y,w,d,h,white,1)
  k.box(ink,x,y+h*.58,z+d*.52,w*.46,h*.65,.28)
  for(let i=0;i<9;i++)k.box(cream,x+((i+.5)/9-.5)*w*.45,y+h*.58,z+d*.54,.13,h*.63,.20)
 }else if(form==='hall'){
  const rw=w*.83
  k.as(made.stone).box(cream,x,y+h*.33,z,w,h*.66,d)
  k.box(glass,x,y+2.3,z+d*.51,w*.78,3.25,.14)
  const roof=new T.BufferGeometry()
  const p=[-rw/2,0,-d/2,rw/2,0,-d/2,-rw/2,0,d/2,rw/2,0,d/2,-rw/2,h*.34,0,rw/2,h*.34,0]
  roof.setAttribute('position',new T.Float32BufferAttribute(p,3));roof.setIndex([0,5,1,0,4,5,2,3,5,2,5,4,0,2,4,1,5,3]);roof.computeVertexNormals()
  k.as(made.roof).geo(roof,0x596e75,x,y+h*.67,z);roof.dispose()
 }else{
  // Museum/arts pavilion: layered pale volumes and deep entrance canopy.
  k.as(made.stone).geo(soft,cream,x,y+h*.29,z,w,h*.58,d)
  k.as(made.stone).box(white,x-w*.15,y+h*.72,z-d*.14,w*.63,h*.32,d*.72)
  k.box(glass,x,y+1.8,z+d*.51,w*.71,2.8,.15)
  if(b.name==='복지관'){
   k.geo(soft,0xb4c8c8,x,y+h*.52,z+d*.52,w*.36,h*.68,.35)
   k.cyl(0x6c9aac,x,y+h*.73,z+d*.56,w*.16,.18,16,1,0,Math.PI/2)
   k.box(glass,x,y+h*.42,z+d*.56,w*.32,h*.5,.16)
   k.box(cream,x,y+h*.99,z-d*.13,w*.48,.37,d*.48)
  }
  k.box(white,x,y+3.35,z+d*.56,w*.8,.25,1.5)
  for(let i=0;i<5;i++)k.box(cream,x+((i+.5)/5-.5)*w*.77,y+1.6,z+d*.60,.25,3.2,.28)
 }
}
export function masterplanBuildings(k:Kit){
 for(const b of campusDistricts){
  const y=districtBase(b),bottom=Math.min(...[-1,1].flatMap(x=>[-1,1].map(z=>landscapeHeight(b.x+x*b.w/2,b.z+z*b.d/2))))-.35
  k.as(made.ashlar).box(stone,b.x,(bottom+y)/2,b.z,b.w+.35,y-bottom,b.d+.35)
  k.as(made.slabs).box(cream,b.x,y-.07,b.z,b.w+.75,.14,b.d+.75)
  core(k,b,y)
 }
}
