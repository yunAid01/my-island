import * as T from 'three'
import {cityBounds,cityPlaza,cityPlazaFountain,cityLake,cityBridge,cityLookout} from '../../../world/city/city-district.ts'
import {soft,type Kit} from '../city-kit.ts'
import {made} from '../city-finish.ts'
import {festoons,globePosts,planters,plazaBenches,seaBenches} from '../../../world/city/city-props.ts'
import {sin,cos,PI,ink,trim,stone,paving,lawn,deepLawn,wood,water,globes,bench,type Blob} from './paint.ts'

function globeLamp(k:Kit,x:number,z:number){
 k.cyl(ink,x,.25,z,.2,.5,8);k.cyl(ink,x,1.7,z,.07,2.6,8)
 for(const s of [-1,1])k.box(ink,x+s*.35,3,z,.7,.06,.06)
 globes.push([x,z])
}
function planter(k:Kit,x:number,z:number,c:number){
 k.as(made.stone).geo(soft,stone,x,.32,z,1.4,.5,.7);k.as(made.stone).geo(soft,0xe2dccf,x,.56,z,1.52,.12,.82);k.box(0x5a4030,x,.61,z,1.24,.04,.54)
 for(let i=0;i<7;i++){const u=x-.5+i*.167,v=z+(i%2?-.12:.12);k.as(made.leaves).ball(0x5fa04f,u,.68,v,.17,.13,.17,7);for(let q=0;q<3;q++)k.ball(q?c:0xfff3d6,u+.09*sin(q*2.1+i),.8+.02*q,v+.09*cos(q*2.1+i),.06,.045,.06,5)}
}
// A flat elliptical band (gravel path, stone kerb) as one extruded ring.
function ellipseRing(ax:number,az:number,bx:number,bz:number,h:number){
 const outer=new T.Shape();outer.absellipse(0,0,bx,bz,0,PI*2,false,0)
 const hole=new T.Path();hole.absellipse(0,0,ax,az,0,PI*2,true,0);outer.holes.push(hole)
 const g=new T.ExtrudeGeometry(outer,{depth:h,bevelEnabled:false,curveSegments:56});g.rotateX(-PI/2)
 return g
}
const hash=(i:number,j:number)=>{const v=sin(i*127.1+j*311.7)*43758.5453;return v-Math.floor(v)}
export function contactShade(blobs:Blob[],y=.135){
 const pos:number[]=[],rgba:number[]=[],ix:number[]=[],n=20
 for(const [x,z,rx,rz,a,turn=0,square=2] of blobs){
  const base=pos.length/3,c=cos(turn),s=sin(turn)
  pos.push(x,y,z);rgba.push(1,1,1,a)
  for(const [scale,alpha] of [[.6,a*.85],[1,0]] as const)for(let i=0;i<n;i++){
   const t=i/n*PI*2,ct=cos(t),st=sin(t)
   // Superellipse: 2 is an ellipse, larger values square off for benches and walls.
   const ex=Math.sign(ct)*Math.abs(ct)**(2/square)*rx*scale,ez=Math.sign(st)*Math.abs(st)**(2/square)*rz*scale
   pos.push(x+ex*c+ez*s,y,z-ex*s+ez*c);rgba.push(1,1,1,alpha)
  }
  for(let i=0;i<n;i++){
   const j=(i+1)%n,a1=base+1+i,b1=base+1+j,a2=base+1+n+i,b2=base+1+n+j
   ix.push(base,b1,a1, a1,b1,b2, a1,b2,a2)
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('color',new T.Float32BufferAttribute(rgba,4))
 g.setIndex(ix)
 const m=new T.Mesh(g,new T.MeshBasicMaterial({color:0x3b3127,vertexColors:true,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}))
 m.name='city-plaza-contact';m.renderOrder=1
 return m
}
// Station plaza paving: a granite kerb frame, running-bond slabs in three
// weathered tones, two courses of fan setts around the fountain, a tactile
// guide strip from the station door and a slot drain along the hall.
function plazaPaving(k:Kit){
 const {x:px,z:pz,w,d}=cityPlaza,{x:fx,z:fz,r:fr}=cityPlazaFountain
 const x0=px-w/2,x1=px+w/2,z0=pz-d/2,z1=pz+d/2
 const tones=[0xe6ddcc,0xdcd1be,0xd2c6b1,0xe9e1d2]
 const grout=0xb3a895,kerb=0xa59c8d,ring=fr+1.95
 k.as(made.stone).box(grout,px,.104,pz,w,.008,d)
 for(const [x,z,ww,dd] of [[px,z0+.18,w,.36],[px,z1-.18,w,.36],[x0+.18,pz,.36,d],[x1-.18,pz,.36,d]] as const)k.as(made.stone).box(kerb,x,.112,z,ww,.016,dd)
 const row=.9,len=1.8
 for(let j=0;z0+.4+(j+1)*row<=z1-.39;j++){
  const z=z0+.4+row/2+j*row
  // Running bond: every other row starts half a slab over; cut to the kerb.
  const left=x0+.4,right=x1-.4,shift=j%2?len/2:0
  for(let i=0;left-shift+i*len<right;i++){
   const a=Math.max(left,left-shift+i*len),b=Math.min(right,left-shift+(i+1)*len)
   if(b-a<.2)continue
   const cx=(a+b)/2
   // Slabs wholly inside the sett ring are left out; cut edges hide under it.
   const far=Math.hypot(Math.max(Math.abs(a-fx),Math.abs(b-fx)),Math.max(Math.abs(z-row/2-fz),Math.abs(z+row/2-fz)))
   if(far<ring-.1)continue
   k.as(made.stone).box(tones[(hash(i,j)*4)|0]!,cx,.11,z,b-a-.05,.012,row-.05)
  }
 }
 // Fan setts: two courses, each stone a short arc, tone shifting by course.
 for(let c=0;c<2;c++){
  const r=fr+.35+c*.8+.4,count=Math.round(PI*2*r/.75)
  for(let i=0;i<count;i++){
   const a=i/count*PI*2+c*.2,h=hash(i,c+9)
   k.as(made.stone).box(h<.5?(c?0xcfc2ab:0xd9ccb5):(c?0xc7b9a1:0xd2c4ac),fx+sin(a)*r,.115,fz+cos(a)*r,PI*2*r/count-.06,.012,.74,a)
  }
 }
 // A grout bed inside the setts, then a ring of granite kerb stones.
 k.cyl(grout,fx,.112,fz,fr+.4,.01,40)
 const kerbs=Math.round(PI*2*ring/.6)
 for(let i=0;i<kerbs;i++){const a=i/kerbs*PI*2;k.as(made.stone).box(kerb,fx+sin(a)*(ring+.02),.118,fz+cos(a)*(ring+.02),PI*2*ring/kerbs-.03,.016,.34,a)}
 // Tactile guide strip, station door to the fountain kerb.
 for(let z=z0+.45;z<fz-ring-.1;z+=.6){
  k.box(0xe2b548,px,.119,z+.3,.4,.012,.56)
  for(const q of [-.12,0,.12])k.box(0xc99a32,px+q,.127,z+.3,.05,.006,.5)
 }
 // Slot drain along the hall front.
 k.box(0x5f6a72,px,.112,z0+.6,w-1.2,.012,.16)
 for(let x=x0+.8;x<x1-.6;x+=.3)k.box(0x8d979e,x,.12,z0+.6,.05,.008,.16)
}
export function ground(k:Kit,shade:Blob[]){
 const {minX,maxX,minZ,maxZ}=cityBounds,cx=(minX+maxX)/2,cz=(minZ+maxZ)/2
 // Paved base and lawn panels; the city slab ends at a seawall to the south.
 k.as(made.slabs).box(paving,cx,-.5,cz-12,(maxX-minX)+70,1,(maxZ-minZ)+40)
 k.as(made.ashlar).box(0xb9b2a4,cx,-.7,maxZ+.9,(maxX-minX)+70,1.6,.6)
 k.as(made.lawn).box(deepLawn,cx,-.52,minZ-40,(maxX-minX)+70,1,50)
 // Roads, sidewalks, signals and signs are laid out in city-streets.ts.
 // Station plaza paving around a tiered fountain.
 plazaPaving(k)
 const {x:fx,z:fz,r:fr}=cityPlazaFountain
 shade.push([fx,fz,fr+.45,fr+.45,.34])
 k.as(made.ashlar).cyl(stone,fx,.3,fz,fr,.5,36);k.as(made.stone).geo(new T.TorusGeometry(fr-.12,.13,8,40).rotateX(PI/2),0xe2dccf,fx,.56,fz);k.as(made.water).cyl(water,fx,.52,fz,fr-.25,.05,36)
 k.as(made.stone).cyl(stone,fx,.9,fz,.55,1,18,.7);k.as(made.stone).cyl(stone,fx,1.45,fz,1.2,.16,20,.6);k.as(made.water).cyl(water,fx,1.52,fz,1,.04,20)
 k.as(made.stone).cyl(stone,fx,1.9,fz,.25,.7,10);k.ball(0xd6b46a,fx,2.35,fz,.22)
 for(const [bx,bz,ry] of plazaBenches){bench(k,bx,bz,ry);shade.push([bx,bz,1.05,.42,.38,ry,5])}
 for(const [x,z,c] of planters){planter(k,x,z,c);shade.push([x,z,.9,.55,.32,0,6])}
 // Market lane: warm brick, paver joints and festoon lines between the rows.
 k.as(made.brick).box(0xd9966c,-36,.104,-3,44,.01,6)
 for(const s of [-1,1])k.as(made.stone).box(0xd8cbb4,-36,.108,-3+s*3.1,44,.014,.36)
 for(const x of festoons){
  for(const s of [-1,1]){k.cyl(ink,x,1.9,-3+s*2.75,.06,3.6,6);k.ball(0xffd36a,x,3.75,-3+s*2.75,.09)}
  for(let q=0;q<9;q++){const u=q/8;k.ball([0xffe7a0,0xffb3a8,0xa8e3ff][q%3]!,x,3.55-.45*sin(u*PI),-5.75+u*5.5,.09,.11,.09,6)}
 }
 // Sky garden lawn, gravel loop around the lake, the lake and its footbridge.
 k.as(made.lawn).box(lawn,36,.12,-2,44,.06,26)
 for(const s of [-1,1]){k.as(made.stone).box(0xcfc7b8,36,.13,-2+s*13.1,44.5,.14,.26);k.as(made.stone).box(0xcfc7b8,36+s*22.1,.13,-2,.26,.14,26)}
 k.as(made.gravel).geo(ellipseRing(cityLake.rx+.9,cityLake.rz+.9,cityLake.rx+2.5,cityLake.rz+2.5,.02),0xd8cdb5,cityLake.x,.15,cityLake.z)
 k.as(made.stone).geo(ellipseRing(cityLake.rx-.1,cityLake.rz-.1,cityLake.rx+.4,cityLake.rz+.4,.16),0xb9b2a4,cityLake.x,.12,cityLake.z)
 const lakeShape=new T.CylinderGeometry(1,1,.05,48);lakeShape.scale(cityLake.rx,1,cityLake.rz)
 k.as(made.water).geo(lakeShape,0x5bb8cc,cityLake.x,.17,cityLake.z)
 const z0=cityLake.z-cityLake.rz-1,z1=cityLake.z+cityLake.rz+1,len=z1-z0
 for(let i=0;i<14;i++){
  const u=(i+.5)/14,y=.35+sin(u*PI)*.7,z=z0+u*len
  k.as(made.timber).box(wood,cityBridge.x,y,z,cityBridge.half*2,.12,len/14+.02,0,-cos(u*PI)*.15)
  if(i%2===0)for(const s of [-1,1])k.box(ink,cityBridge.x+s*cityBridge.half,y+.45,z,.06,.8,.06)
 }
 for(const s of [-1,1])for(let i=0;i<20;i++){const u=(i+.5)/20;k.box(trim,cityBridge.x+s*cityBridge.half,.35+sin(u*PI)*.7+.85,z0+u*len,.07,.07,len/20+.02,0,-cos(u*PI)*.15)}
 for(const [x,z] of [[24,4],[50,-10],[46,6],[30,-12],[54,2]] as const)bench(k,x,z,Math.atan2(cityLake.x-x,cityLake.z-z)+PI)
 // Seaside promenade: boardwalk planks, rail, beach steps and a lighthouse.
 k.as(made.deck).box(0xc79468,0,.11,45,(maxX-minX)+2,.02,10)
 k.as(made.stone).box(0xcfc7b8,0,.11,39.9,(maxX-minX)+2,.06,.4)
 for(let x=minX;x<=maxX;x+=2){k.box(ink,x,.6,49.75,.08,1,.08)}
 for(const y of [.6,1.08])k.box(trim,0,y,49.75,(maxX-minX)+.2,.07,.1)
 const {x:lx,z:lz,r:lr}=cityLookout
 k.as(made.ashlar).cyl(stone,lx,.4,lz,lr,.7,28)
 for(let i=0;i<5;i++)k.cyl(i%2?0xe8585a:0xfaf7ef,lx,.8+i*1.6+.8,lz,1.5-i*.12,1.6,18,.93)
 k.cyl(ink,lx,8.95,lz,1.35,.18,18)
 for(let a=0;a<16;a++)k.box(ink,lx+sin(a/16*PI*2)*1.3,9.35,lz+cos(a/16*PI*2)*1.3,.05,.7,.05)
 k.cyl(0xfff6d0,lx,9.55,lz,.8,1.1,12)
 k.cyl(0xe8585a,lx,10.35,lz,.95,.5,12,.1)
 k.box(0x385768,lx,1.25,lz+lr-.05,.9,1.6,.1)
 for(const [x,z] of globePosts)globeLamp(k,x,z)
 for(const [x,z,ry] of seaBenches)bench(k,x,z,ry)
}
