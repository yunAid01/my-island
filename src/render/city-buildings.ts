import * as T from 'three'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import {lightsUp} from './nightfall.ts'
import type {Block} from '../world/city-district.ts'
import {kit,signBoard,cutaway,type Kit} from './city-kit.ts'

// Each building kind has its own massing, roofline and street front; the
// windows are a shared facade texture laid out in real bays (1.9 m wide,
// 3.1 m floor to floor, as in Korean offices and flats) so a 28 m tower
// costs the same draw calls as a shop.
const bay=1.9,floor=3.1,cells=4
type Style='grid'|'glass'|'ribbon'|'shutter'
const ink=0x2f4a5c,trim=0xeef3f1,stone=0xb7bfc2,dark=0x385768,steel=0x93a6b1,glassTint=0x8fd0e6

function rng(seed:number){return ()=>{seed=(seed*16807)%2147483647;return seed/2147483647}}
// The same sheet twice: the facade, and the lit windows alone for night.
function windows(style:Style){
 const px=64,c=document.createElement('canvas');c.width=c.height=px*cells
 const g=c.getContext('2d')!,r=rng(style.length*977+13)
 const n=document.createElement('canvas');n.width=n.height=px*cells
 const lights=n.getContext('2d')!;lights.fillStyle='#000';lights.fillRect(0,0,n.width,n.height)
 const glow=(x:number,y:number,w:number,h:number)=>{lights.fillStyle='#ffd99a';lights.fillRect(x,y,w,h)}
 for(let j=0;j<cells;j++)for(let i=0;i<cells;i++){
  const x=i*px,y=j*px,lit=r()<.22
  if(style==='glass'){
   g.fillStyle=lit?'#ffe7b0':(r()<.5?'#7fb2cf':'#93c3dc');g.fillRect(x,y,px,px);if(lit)glow(x,y,px,px-7)
   g.fillStyle='rgba(255,255,255,.25)';g.fillRect(x+4,y+6,10,px-18)
   g.fillStyle='#e3edf1';g.fillRect(x,y+px-7,px,7);g.fillRect(x+px-3,y,3,px)
   continue
  }
  g.fillStyle='#f6f2ea';g.fillRect(x,y,px,px)
  g.fillStyle='rgba(0,0,0,.08)';g.fillRect(x,y+px-5,px,5)
  if(style==='ribbon'){
   g.fillStyle=lit?'#ffe3a4':'#5f86a0';g.fillRect(x,y+12,px,32);if(lit)glow(x,y+12,px,30)
   g.fillStyle='#e9f0f1';g.fillRect(x+px-4,y+12,4,32);g.fillRect(x,y+42,px,4)
   continue
  }
  const wx=x+14,wy=y+10,ww=36,wh=38
  g.fillStyle='#dfe7ea';g.fillRect(wx-4,wy-4,ww+8,wh+8)
  g.fillStyle=lit?'#ffe3a4':'#58809a';g.fillRect(wx,wy,ww,wh);if(lit)glow(wx,wy,ww,wh)
  g.fillStyle='rgba(255,255,255,.3)';g.fillRect(wx+3,wy+3,7,wh-10)
  g.fillStyle='#dfe7ea';g.fillRect(wx+ww/2-2,wy,4,wh)
  if(style==='shutter')for(const s of [-1,1]){g.fillStyle=r()<.5?'#5aa09a':'#d98a6a';g.fillRect(s<0?wx-14:wx+ww+4,wy,10,wh)}
  g.fillStyle='#cfd8dc';g.fillRect(wx-6,wy+wh+3,ww+12,5)
 }
 const tex=(cv:HTMLCanvasElement)=>{const t=new T.CanvasTexture(cv);t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}
 return {map:tex(c),lit:tex(n)}
}

// Four wall planes of a section, uv in bays so windows line up with floors.
type Walls=Map<Style,T.BufferGeometry[]>
const col=new T.Color()
function walls(out:Walls,style:Style,color:number,x:number,y:number,z:number,w:number,h:number,d:number,skip=-1){
 const list=out.get(style)??[];out.set(style,list)
 const faces:[number,number,number,number][]=[[0,d/2,w,0],[Math.PI,-d/2,w,0],[Math.PI/2,w/2,d,1],[-Math.PI/2,-w/2,d,1]]
 col.setHex(color)
 for(const [i,[ry,off,span,side]] of faces.entries()){
  if(i===skip)continue
  const p=new T.PlaneGeometry(span,h),uv=p.getAttribute('uv')
  for(let k=0;k<uv.count;k++)uv.setXY(k,uv.getX(k)*span/(bay*cells),uv.getY(k)*h/(floor*cells))
  p.rotateY(ry)
  p.translate(x+(side?off:0),y+h/2,z+(side?0:off))
  const rgb=new Float32Array(p.getAttribute('position').count*3)
  for(let k=0;k<rgb.length;k+=3){rgb[k]=col.r;rgb[k+1]=col.g;rgb[k+2]=col.b}
  p.setAttribute('color',new T.BufferAttribute(rgb,3))
  list.push(p)
 }
}
const soften=(c:number,k:number)=>new T.Color(0xffffff).lerp(new T.Color(c),k).getHex()

function cornice(k:Kit,x:number,y:number,z:number,w:number,d:number,c=trim,t=.22,o=.18){
 k.box(c,x,y,z,w+o*2,t,d+o*2)
}
function door(k:Kit,x:number,z:number,f:number,w=1.5,h=2.3){
 k.box(dark,x,h/2+.1,z+f*.03,w+.24,h+.14,.1)
 k.box(0x6aa6c0,x-w/4,h/2+.1,z+f*.07,w/2-.08,h-.12,.04)
 k.box(0x6aa6c0,x+w/4,h/2+.1,z+f*.07,w/2-.08,h-.12,.04)
 k.box(0xd6b46a,x,h/2+.1,z+f*.1,.05,.36,.06)
 k.box(stone,x,.06,z+f*.6,w+1.2,.12,1.1)
}
function rooftop(k:Kit,b:Block,top:number,r:()=>number){
 // Parapet, a plant room with louvres, ducts and a mast with a beacon.
 for(const s of [-1,1]){
  k.box(dark,b.x,top+.25,b.z+s*b.d/2,b.w+.1,.5,.14)
  k.box(dark,b.x+s*b.w/2,top+.25,b.z,.14,.5,b.d)
 }
 const px=b.x-b.w*.22,pz=b.z-b.d*.18
 k.box(0xa9b8bf,px,top+.8,pz,b.w*.34,1.6,b.d*.34)
 for(let i=0;i<4;i++)k.box(steel,px,top+.35+i*.3,pz+b.d*.17+.02,b.w*.3,.06,.04)
 k.cyl(0xc9d3d7,b.x+b.w*.26,top+.55,b.z+b.d*.2,.55,1.1,12)
 k.box(steel,b.x+b.w*.26,top+.4,b.z-b.d*.05,.3,.3,b.d*.4)
 if(r()<.7)for(let i=0;i<3;i++)k.box(0x2f4f7a,b.x+b.w*.18,top+.5,b.z-b.d*.32+i*.75,1.6,.06,.6,0,-.35)
}

function tower(k:Kit,w:Walls,b:Block,r:()=>number){
 const podium=4.3,f=b.face??1
 // Stone podium with a glazed lobby and a deep entrance canopy.
 k.box(stone,b.x,podium/2,b.z,b.w+1.2,podium,b.d+1.2)
 k.box(0x7fb4cc,b.x,1.5,b.z+f*(b.d/2+.62),b.w-1,2.6,.06)
 for(let i=-2;i<=2;i++)k.box(dark,b.x+i*(b.w-1)/4,1.5,b.z+f*(b.d/2+.66),.12,2.7,.1)
 cornice(k,b.x,podium,b.z,b.w+1.2,b.d+1.2,dark,.3,.1)
 k.box(trim,b.x,3.1,b.z+f*(b.d/2+1.7),4.6,.16,2.2)
 for(const s of [-1,1])k.cyl(dark,b.x+s*2,1.55,b.z+f*(b.d/2+2.6),.09,3.1,8)
 door(k,b.x,b.z+f*(b.d/2+.6),f,1.8,2.5)
 // Three setback tiers: shaft, upper body and a slim lantern crown.
 const t1=(b.h-podium)*.6,t2=(b.h-podium)*.28,t3=(b.h-podium)*.12
 const tint=soften(b.color,.55)
 walls(w,'glass',tint,b.x,podium,b.z,b.w,t1,b.d)
 cornice(k,b.x,podium+t1,b.z,b.w,b.d,trim,.24,.12)
 walls(w,'glass',tint,b.x,podium+t1+.24,b.z,b.w*.78,t2,b.d*.78)
 cornice(k,b.x,podium+t1+t2+.24,b.z,b.w*.78,b.d*.78,trim,.24,.12)
 const top=podium+t1+t2+.48
 walls(w,'ribbon',soften(b.color,.8),b.x,top,b.z,b.w*.56,t3,b.d*.56)
 k.box(dark,b.x,top+t3+.2,b.z,b.w*.62,.4,b.d*.62)
 // Corner fins run the full shaft, so the tower reads tall from the street.
 for(const sx of [-1,1])for(const sz of [-1,1]){
  k.box(trim,b.x+sx*(b.w/2+.04),podium+t1/2,b.z+sz*(b.d/2+.04),.22,t1,.22)
  k.box(trim,b.x+sx*(b.w*.39+.04),podium+t1+t2/2+.24,b.z+sz*(b.d*.39+.04),.18,t2,.18)
 }
 k.cyl(steel,b.x,top+t3+1.6,b.z,.09,2.8,8,.4)
 k.ball(0xff6b5b,b.x,top+t3+3.05,b.z,.16)
}

function office(k:Kit,w:Walls,b:Block,r:()=>number){
 const f=b.face??1,base=1.2
 k.box(stone,b.x,base/2,b.z,b.w+.4,base,b.d+.4)
 walls(w,'ribbon',soften(b.color,.7),b.x,base,b.z,b.w,b.h-base,b.d)
 // Slab edges at every floor and vertical sun fins on the front.
 for(let y=base+floor;y<b.h-.5;y+=floor)cornice(k,b.x,y,b.z,b.w,b.d,trim,.1,.08)
 for(let i=1;i<Math.round(b.w/bay);i+=2)k.box(trim,b.x-b.w/2+i*bay,(b.h+base)/2,b.z+f*(b.d/2+.18),.12,b.h-base,.36)
 cornice(k,b.x,b.h,b.z,b.w,b.d,dark,.34,.16)
 k.box(0x7fb4cc,b.x,1.6,b.z+f*(b.d/2+.05),b.w*.6,2.2,.06)
 k.box(trim,b.x,2.95,b.z+f*(b.d/2+.9),b.w*.66,.14,1.8)
 door(k,b.x,b.z+f*(b.d/2+.05),f)
 rooftop(k,b,b.h+.17,r)
 // Roof garden on half the deck: planter edge, turf and two small trees.
 k.box(0x8d6a4e,b.x+b.w*.2,b.h+.5,b.z+b.d*.22,b.w*.42,.5,b.d*.36)
 k.box(0x7fbf6a,b.x+b.w*.2,b.h+.77,b.z+b.d*.22,b.w*.38,.06,b.d*.32)
 for(const s of [-1,1]){k.cyl(0x7a5238,b.x+b.w*.2+s*b.w*.1,b.h+1.1,b.z+b.d*.22,.07,.7,6);k.ball(0x4f9b62,b.x+b.w*.2+s*b.w*.1,b.h+1.65,b.z+b.d*.22,.48,.55,.48,8)}
}

function apartment(k:Kit,w:Walls,b:Block,r:()=>number){
 const f=b.face??1,lobby=3
 k.box(soften(b.color,.75),b.x,lobby/2,b.z,b.w,lobby,b.d)
 walls(w,'grid',soften(b.color,.9),b.x,lobby,b.z,b.w,b.h-lobby,b.d)
 cornice(k,b.x,lobby,b.z,b.w,b.d,trim,.18,.1)
 // Balconies: slab, glass rail with a top rail, and a planter on alternate bays.
 const bays=Math.floor(b.w/(bay*2))
 // Each slab at its floor line, a 1.1 m guard rail on top of it.
 for(let y=lobby+floor;y<b.h-1.2;y+=floor)for(let i=0;i<bays;i++){
  const x=b.x-b.w/2+bay+i*bay*2,z=b.z+f*(b.d/2+.6)
  k.box(trim,x,y+.06,z,bay*1.7,.14,1.2)
  k.box(0xbfe3ee,x,y+.6,z+f*.56,bay*1.7,.95,.04)
  k.box(steel,x,y+1.1,z+f*.57,bay*1.72,.06,.07)
  if((i+Math.round(y))%2===0)k.box(0x5f9e5a,x+.5,y+.28,z+f*.35,.7,.3,.26)
 }
 cornice(k,b.x,b.h,b.z,b.w,b.d,dark,.3,.14)
 k.box(0x7fb4cc,b.x,1.3,b.z+f*(b.d/2+.05),3.2,2,.06)
 k.box(dark,b.x,2.55,b.z+f*(b.d/2+.6),3.8,.14,1.2)
 door(k,b.x,b.z+f*(b.d/2+.05),f,1.4,2.1)
 rooftop(k,b,b.h+.15,r)
 // A water tank on legs gives the residential roofline its own silhouette.
 const tx=b.x+b.w*.25,tz=b.z-b.d*.25
 for(const sx of [-1,1])for(const sz of [-1,1])k.box(ink,tx+sx*.5,b.h+.85,tz+sz*.5,.08,1.4,.08)
 k.cyl(0xb98a62,tx,b.h+2.15,tz,.8,1.3,12)
 k.cyl(0x8a5f3f,tx,b.h+2.95,tz,.85,.35,12,.2)
}

const awnings=[[0xe8585a,0xfff4e2],[0x3f9e98,0xfff4e2],[0xf2b247,0xfff6df],[0x6d7fcf,0xfff4e2]] as const
function storefront(k:Kit,b:Block,f:number,r:()=>number,i:number){
 const z=b.z+f*b.d/2,h=3
 k.box(dark,b.x,h/2,z+f*.04,b.w-.4,h,.1)
 k.box(0x8cc6d8,b.x,1.35,z+f*.13,b.w-1.2,2.1,.05)
 for(let u=-2;u<=2;u++)k.box(trim,b.x+u*(b.w-1.2)/4,1.35,z+f*.17,.08,2.1,.05)
 k.box(trim,b.x,.25,z+f*.15,b.w-1,.3,.12)
 door(k,b.x+b.w*.28,z+f*.05,f,1.1,2.2)
 // Striped awning: alternating slats pitched out from the wall on brackets.
 const [a,c]=awnings[i%awnings.length]!,n=8
 for(let s=0;s<n;s++)k.box(s%2?c:a,b.x-b.w/2+.6+(s+.5)*(b.w-1.2)/n,2.75,z+f*.72,(b.w-1.2)/n,.06,1.45,0,f*.32)
 k.box(a,b.x,2.42,z+f*1.38,b.w-1.1,.24,.05)
 for(const s of [-1,1])k.box(ink,b.x+s*(b.w/2-.7),2.85,z+f*.5,.05,.05,1)
 // Flower boxes under the upper windows.
 for(const s of [-1,1]){k.box(0x8d6a4e,b.x+s*b.w*.25,3.85,z+f*.2,1.6,.26,.34);for(let q=0;q<4;q++)k.ball([0xf27e8a,0xffd56a,0xb38ae8][(q+i)%3]!,b.x+s*b.w*.25-.6+q*.4,4.06,z+f*.24,.13,.11,.13,6)}
}
function shop(k:Kit,w:Walls,b:Block,r:()=>number,i:number){
 const f=b.face??1
 // The ground floor stops 1 m short at the back for the street-side shop (city-frontage).
 k.box(soften(b.color,.85),b.x,1.6,b.z+f*.5,b.w,3.2,b.d-1)
 walls(w,'shutter',soften(b.color,.9),b.x,3.2,b.z,b.w,b.h-3.2,b.d)
 cornice(k,b.x,3.2,b.z,b.w,b.d,trim,.16,.08)
 storefront(k,b,f,r,i)
 // Stepped gable parapet facing the lane, then a pitched roof behind it.
 const z=b.z+f*(b.d/2-.1)
 for(let s=0;s<3;s++)k.box(soften(b.color,.95),b.x,b.h+.25+s*.4,z,b.w-s*2.4,.4,.3)
 k.box(trim,b.x,b.h+1.5,z+f*.02,1.1,.5,.32)
 k.box(0xb85b43,b.x,b.h+.55,b.z-f*.4,b.w-.2,.18,b.d-1.2,0,f*.18)
 k.box(0xa9b8bf,b.x-b.w*.25,b.h+.55,b.z-f*b.d*.25,1.1,.7,.8)
}
function cafe(k:Kit,w:Walls,b:Block,r:()=>number,i:number){
 const f=b.face??1
 // The ground floor stops 1 m short at the back for the street-side shop (city-frontage).
 k.box(soften(b.color,.85),b.x,1.6,b.z+f*.5,b.w,3.2,b.d-1)
 walls(w,'shutter',soften(b.color,.95),b.x,3.2,b.z,b.w,b.h-3.2,b.d)
 cornice(k,b.x,b.h,b.z,b.w,b.d,trim,.2,.1)
 storefront(k,b,f,r,i+1)
 // Roof terrace: rail posts, top rail and a festoon line of bulbs.
 for(let x=-b.w/2+.2;x<=b.w/2;x+=1)for(const s of [-1,1])k.box(ink,b.x+x,b.h+.5,b.z+s*(b.d/2-.1),.05,.7,.05)
 for(const s of [-1,1])k.box(trim,b.x,b.h+.85,b.z+s*(b.d/2-.1),b.w,.06,.08)
 for(let x=-b.w/2+.5;x<b.w/2;x+=.7)k.ball(0xffe7a0,b.x+x,b.h+1.4-.25*Math.sin((x+b.w/2)/b.w*Math.PI),b.z,.08,.1,.08,6)
 // Street tables with umbrellas out front, clear of the doorway.
 const z=b.z+f*(b.d/2+2.2)
 for(const s of [-1,1]){
  const x=b.x+s*2.6
  k.cyl(trim,x,.38,z,.42,.06,14);k.cyl(ink,x,.2,z,.05,.4,6)
  for(const q of [-1,1])k.box(0x8d6a4e,x+q*.62,.22,z,.34,.04,.34)
  k.cyl(ink,x,1.15,z,.03,1.6,6)
  k.cyl(awnings[(i+(s>0?1:0))%4]![0],x,1.95,z,1.05,.3,10,.05)
 }
 k.box(0x4c3a32,b.x-b.w*.4,.55,b.z+f*(b.d/2+.8),.5,.9,.06,0,-.15*f)
}

function archive(k:Kit,w:Walls,b:Block,r:()=>number){
 const f=b.face??1,plinth=1
 // Three broad steps up to a colonnade, an entablature and a domed drum.
 for(let s=0;s<3;s++)k.box(0xd9d2c2,b.x,s*.33+.17,b.z+f*(b.d/2+1.6-s*.55),b.w+2-s*.6,.34,1.4+s*.1)
 k.box(0xd9d2c2,b.x,plinth/2,b.z,b.w+.6,plinth,b.d+.6)
 walls(w,'grid',soften(b.color,.95),b.x,plinth,b.z,b.w,b.h-plinth-1.4,b.d)
 const top=b.h-1.4
 cornice(k,b.x,top+.25,b.z,b.w,b.d,0xd9d2c2,.5,.3)
 k.box(soften(b.color,.9),b.x,top+.9,b.z,b.w+.2,.8,b.d+.2)
 cornice(k,b.x,top+1.4,b.z,b.w,b.d,0xd9d2c2,.24,.35)
 for(let c=0;c<8;c++){
  const x=b.x-b.w/2+1+c*(b.w-2)/7,z=b.z+f*(b.d/2+.9)
  k.box(0xd9d2c2,x,plinth+.1,z,.75,.2,.75)
  k.cyl(0xf4ecdc,x,plinth+(top-plinth)/2,z,.28,top-plinth-.2,12,.88)
  k.box(0xd9d2c2,x,top-.05,z,.7,.2,.7)
 }
 k.box(0xd9d2c2,b.x,top+.32,b.z+f*(b.d/2+.9),b.w+.6,.5,1.2)
 door(k,b.x,b.z+f*(b.d/2+.05),f,2.2,3.4)
 k.cyl(soften(b.color,.9),b.x,b.h+1.1,b.z,3.2,2.2,24)
 for(let a=0;a<12;a++)k.box(0x58809a,b.x+Math.sin(a/12*Math.PI*2)*3.22,b.h+1.1,b.z+Math.cos(a/12*Math.PI*2)*3.22,.5,1.2,.05,a/12*Math.PI*2)
 k.cyl(0xd9d2c2,b.x,b.h+2.3,b.z,3.4,.25,24)
 k.ball(0x6aa59a,b.x,b.h+2.4,b.z,3.1,2.4,3.1,20)
 k.cyl(0xd6b46a,b.x,b.h+5,b.z,.18,.6,10)
 k.ball(0xf6c85a,b.x,b.h+5.45,b.z,.26)
}

const glassDome=cutaway(new T.MeshStandardMaterial({color:0xcff3ee,roughness:.08,metalness:.1,transparent:true,opacity:.42,depthWrite:false}))
function dome(k:Kit,root:T.Object3D,b:Block){
 const r=b.w/2,f=b.face??1
 k.cyl(0xd9d2c2,b.x,.3,b.z,r+.3,.6,28)
 // Steel meridians and two latitude rings frame the glass shell.
 for(let a=0;a<8;a++){
  const arc=new T.TorusGeometry(r,.05,4,24,Math.PI);arc.rotateY(a/8*Math.PI)
  k.geo(arc,0xeef3f1,b.x,.6,b.z)
 }
 for(const [h,s] of [[.35,.94],[.7,.71]] as const){const ring=new T.TorusGeometry(r*s,.05,4,32);ring.rotateX(Math.PI/2);k.geo(ring,0xeef3f1,b.x,.6+r*h,b.z)}
 const shell=new T.Mesh(new T.SphereGeometry(r,28,14,0,Math.PI*2,0,Math.PI/2),glassDome)
 shell.position.set(b.x,.6,b.z);shell.name='city-greenhouse-glass';root.add(shell)
 // Palms and flowering shrubs inside, and a glazed entrance vestibule.
 for(const [dx,dz,h] of [[-1.2,-.8,3.2],[1.4,.4,2.6],[-.2,1.4,2]] as const){
  k.cyl(0x8a6542,b.x+dx,.6+h/2,b.z+dz,.12,h,6,.7)
  for(let l=0;l<6;l++)k.box(0x4f9b62,b.x+dx+Math.sin(l)*.6,.6+h,b.z+dz+Math.cos(l)*.6,.25,.06,1.2,l,.35)
 }
 for(let q=0;q<9;q++)k.ball([0xf27e8a,0xffd56a,0x8fd17a][q%3]!,b.x+Math.sin(q*2.1)*2.6,.85,b.z+Math.cos(q*2.1)*2.6,.35,.3,.35,6)
 k.box(0xeef3f1,b.x,1.3,b.z+f*(r+.4),2,2.4,1.2)
 k.box(0x8cc6d8,b.x,1.2,b.z+f*(r+1.02),1.4,1.9,.04)
}

export function cityBuildings(root:T.Object3D,blocks:readonly Block[]){
 const k=kit(),w:Walls=new Map()
 blocks.forEach((b,i)=>{
  const r=rng(i*131+7)
  if(b.kind==='tower')tower(k,w,b,r)
  else if(b.kind==='office')office(k,w,b,r)
  else if(b.kind==='apartment')apartment(k,w,b,r)
  else if(b.kind==='shop')shop(k,w,b,r,i)
  else if(b.kind==='cafe')cafe(k,w,b,r,i)
  else if(b.kind==='archive')archive(k,w,b,r)
  else dome(k,root,b)
  // A name board over every entrance (the dome's sits on its vestibule).
  const f=b.face??1
  const y=b.kind==='tower'?4.9:b.kind==='archive'?b.h-.7:b.kind==='dome'?2.9:b.kind==='apartment'?3.35:3.55
  const out=b.kind==='tower'?.66:b.kind==='archive'?2.18:b.kind==='dome'?b.w/2+1.04:b.kind==='office'||b.kind==='apartment'?.12:1.42
  const sw=b.kind==='archive'?5:b.kind==='dome'?2.4:3.2
  signBoard(root,b.name,b.x,y,b.z+f*(b.d/2+out),sw,f>0?0:Math.PI,b.kind==='archive'?'#f4ecdc':'#fff4d7',b.kind==='archive'?'#5b4a32':'#334b55')
 })
 root.add(k.mesh('city-building-detail',cutaway(new T.MeshStandardMaterial({vertexColors:true,roughness:.78}))))
 for(const [style,list] of w){
  const sheet=windows(style)
  const mat=lightsUp(new T.MeshStandardMaterial({map:sheet.map,emissiveMap:sheet.lit,emissive:0xffffff,emissiveIntensity:0,vertexColors:true,roughness:style==='glass'?.25:.7,metalness:style==='glass'?.15:0}),{emissive:[0,1]})
  const m=new T.Mesh(mergeGeometries(list,false)!,cutaway(mat))
  m.name='city-facade-'+style;m.castShadow=m.receiveShadow=true;root.add(m)
 }
}
