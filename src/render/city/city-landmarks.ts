import * as T from 'three'
import {cityBlocks,type Block} from '../../world/city/city-district.ts'
import {parkingLots,policeBooth} from '../../world/city/city-props.ts'
import {cityRamps,cityRides,rampSize} from '../../world/city/city-rides.ts'
import {vehicleSize} from '../../world/city/city-traffic.ts'
import {made} from './city-finish.ts'
import {kit,signBoard,soft,type Kit} from './city-kit.ts'
import {cornice,door,soften,walls,type Walls} from './city-walls.ts'
import {lightsUp} from '../sky/nightfall.ts'

// The places the visit is about: the hospital with its ambulance bay, the
// barbershop you can look into, the two car lots and the seaside ramps.
const cream=0xfff4e2,mint=0x5fb9a2,leaf=0x2fa37a,coral=0xf07a6b,ink=0x34444f,wood=0xc08a5c,gold=0xf6c85a,glassTint=0x9fd6e4
const {PI,sin,cos}=Math
const cross=(k:Kit,c:number,x:number,y:number,z:number,s:number,flat=false)=>{for(const [w,h] of [[s,s*.34],[s*.34,s]] as const)if(flat)k.geo(soft,c,x,y,z,w,.12,h);else k.geo(soft,c,x,y,z,w,h,.2)}

export function hospital(k:Kit,w:Walls,b:Block){
 const z=b.z+b.d/2,lobby=3.6
 // Rounded stair towers hold a pale body between them; a mint band ties it all.
 k.as(made.ashlar).box(soften(b.color,.9),b.x,lobby/2,b.z,b.w,lobby,b.d)
 walls(w,'grid',0xffffff,b.x,lobby,b.z,b.w-1,b.h-lobby,b.d)
 for(const s of [-1,1]){k.cyl(cream,b.x+s*(b.w/2-.75),b.h/2+.3,z-.75,.95,b.h+.6,20);k.cyl(mint,b.x+s*(b.w/2-.75),b.h+.72,z-.75,1.02,.3,20)
  for(let y=5;y<b.h-1;y+=2.4)k.geo(soft,glassTint,b.x+s*(b.w/2-.75),y,z+.14,.5,1.2,.2)}
 for(const y of [lobby+.05,b.h+.1])cornice(k,b.x,y,b.z,b.w-2.4,b.d,mint,.34,.14)
 // Glazed waiting room, sliding door, and the emergency canopy over the bay.
 k.box(glassTint,b.x,1.6,z+.06,b.w-3.4,2.5,.06);for(let i=-4;i<=4;i++)k.box(cream,b.x+i,1.6,z+.1,.09,2.5,.08)
 door(k,b.x-2.6,z+.08,1,1.9,2.5)
 k.geo(soft,coral,b.x,3.5,z+1.35,b.w-1.6,.42,2.9);k.geo(soft,cream,b.x,3.26,z+1.35,b.w-2.2,.12,2.5)
 // The green cross faces the avenue; another lies on the roof for the helicopter.
 k.geo(soft,cream,b.x,b.h-2.6,z+.2,3.3,3.3,.3);cross(k,leaf,b.x,b.h-2.6,z+.42,2.5)
 k.cyl(cream,b.x+1.5,b.h+.4,b.z-.4,2.7,.24,28);cross(k,leaf,b.x+1.5,b.h+.56,b.z-.4,3,true)
 k.box(0xa9b8bf,b.x-3.6,b.h+.95,b.z-1.4,2,1.6,2);k.geo(soft,0x7fbf6a,b.x-3.4,b.h+.5,b.z+1.6,2.6,.6,1.3)
 for(let i=0;i<4;i++)k.ball([0xf27e8a,0xffd56a][i%2]!,b.x-4.3+i*.6,b.h+.92,b.z+1.6,.2,.18,.2,6)
 // Ambulance bay: a coral frame with hatching and a cross on the paving.
 const bay=cityRides.find(r=>r.id==='ambulance')!
 for(const s of [-1,1]){k.box(coral,bay.x,.112,bay.z+s*1.45,6,.02,.16);k.box(coral,bay.x+s*2.95,.112,bay.z,.16,.02,2.9)}
 for(let i=0;i<4;i++)k.box(0xf4b3a6,bay.x-1.9+i*1.25,.108,bay.z,.16,.016,2.5,.5)
}

export function barberShop(k:Kit,b:Block){
 const z=b.z+b.d/2,x=b.x,h=3.2,back=z-3.6,wall=soften(b.color,.75)
 // Hollow behind the window: a checkerboard floor, papered walls, real chairs.
 k.as(made.brick).box(wall,x,h/2,(back+b.z-b.d/2)/2,b.w,h,back-(b.z-b.d/2))
 for(const s of [-1,1]){k.box(wall,x+s*(b.w/2-.12),h/2,(z+back)/2,.24,h,3.6);k.geo(soft,cream,x+s*(b.w/2-.2),h/2,z,.5,h,.4)}
 for(let i=0;i<6;i++)for(let j=0;j<3;j++)k.box((i+j)%2?0x4f8f8a:cream,x-2.75+i*1.1,.13,back+.6+j*1.1,1.08,.04,1.08)
 k.box(0xfbead0,x,1.6,back+.03,b.w-.4,3,.06);k.box(mint,x,.5,back+.08,b.w-.4,.9,.06)
 for(const s of [-1,1]){
  const cx=x+s*1.55
  // Mirror ringed with bulbs, shelf of bottles, and the red leather chair.
  k.geo(soft,wood,cx,1.95,back+.12,1.5,1.6,.12);k.geo(soft,0xd8f1f5,cx,1.95,back+.17,1.26,1.36,.1)
  for(let i=0;i<8;i++){const a=i/8*PI*2;k.ball(0xffe7a0,cx+sin(a)*.72,1.95+cos(a)*.76,back+.2,.07,.07,.07,6)}
  k.geo(soft,wood,cx,1.02,back+.3,1.7,.1,.42);for(let i=0;i<5;i++)k.cyl([coral,0x7fb4e0,gold,leaf,cream][i]!,cx-.6+i*.28,1.18,back+.28,.06,.24,8,.7)
  k.cyl(0xb8c2c8,cx,.2,back+1.6,.4,.1,16);k.cyl(0xb8c2c8,cx,.42,back+1.6,.1,.4,10)
  k.geo(soft,0xd3483f,cx,.7,back+1.6,.82,.26,.8);k.geo(soft,0xd3483f,cx,1.2,back+1.95,.78,.9,.2,0,.14);k.geo(soft,cream,cx,1.72,back+2.02,.46,.26,.18)
  for(const q of [-1,1])k.geo(soft,ink,cx+q*.45,.98,back+1.62,.14,.12,.6)
 }
 // Roof with a rolled edge, scalloped awning and two friendly giants: scissors and comb.
 k.geo(soft,cream,x,h+.3,b.z,b.w+.5,.7,b.d+.5);k.geo(soft,soften(b.color,.9),x,h+.78,b.z,b.w-.3,.5,b.d-.3)
 for(let i=0;i<9;i++){const u=x-b.w/2+.45+i*.76;k.box(i%2?cream:coral,u,3.02,z+.42,.76,.07,.8,0,.3);k.ball(i%2?cream:coral,u,2.86,z+.78,.38,.22,.09,10)}
 const ring=new T.TorusGeometry(.42,.13,7,16),sy=h+2.15,sz=b.z+1.2
 for(const s of [-1,1]){k.geo(soft,0xdde6ea,x-1.3+s*.36,sy+.75,sz,.34,2.2,.16,0,0,s*.36);k.geo(ring,s>0?coral:mint,x-1.3-s*.5,sy-.62,sz)}
 k.cyl(gold,x-1.3,sy+.02,sz+.08,.13,.16,12,1,0,PI/2)
 k.geo(soft,gold,x+1.7,sy+.65,sz,2.1,.42,.2,0,0,-.2);for(let i=0;i<9;i++)k.geo(soft,gold,x+.88+i*.21,sy+.32-i*.042,sz,.1,.7,.16,0,0,-.2)
 // Counter window, glazing bars and an open door.
 k.geo(soft,cream,x-1.9,.32,z,3,.5,.3);for(const u of [-3.1,-1.9,-.7,.9,3.1])k.geo(soft,cream,x+u,1.65,z,.14,2.7,.18)
 k.geo(soft,mint,x+1.98,1.25,z+.42,.1,2.2,1.05,.5)
}

// Turning striped poles: the stripes travel, the caps stay still.
function stripes(){
 const c=document.createElement('canvas');c.width=c.height=64
 const g=c.getContext('2d')!;g.fillStyle='#fffaf0';g.fillRect(0,0,64,64)
 for(const [at,tone] of [[0,'#e8483f'],[32,'#3f7fd0']] as const)for(const o of [-64,0,64]){g.fillStyle=tone;g.beginPath();g.moveTo(at+o,64);g.lineTo(at+o+14,64);g.lineTo(at+o+78,0);g.lineTo(at+o+64,0);g.fill()}
 const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=T.SRGBColorSpace;return t
}
export function cityLandmarks(root:T.Object3D,k:Kit){
 const shop=cityBlocks.find(b=>b.kind==='barber')!,front=shop.z+shop.d/2,map=stripes()
 const poles=new T.InstancedMesh(new T.CylinderGeometry(1,1,1,18,1,true),lightsUp(new T.MeshStandardMaterial({map,emissiveMap:map,emissive:0xffffff,emissiveIntensity:.12,roughness:.35}),{emissive:[.12,.9]}),3)
 poles.name='city-barber-poles';map.repeat.set(1,1.6)
 ;([[shop.x-3.05,1.75,front+.36,.17,1.5],[shop.x+3.05,1.75,front+.36,.17,1.5],[shop.x+2.4,5.3,front-1.1,.42,2.6]] as const).forEach(([x,y,z,r,h],i)=>{
  poles.setMatrixAt(i,new T.Matrix4().makeScale(r,h,r).setPosition(x,y,z))
  for(const s of [-1,1]){k.cyl(gold,x,y+s*(h/2+r*.2),z,r*1.25,r*.6,16);k.ball(gold,x,y+s*(h/2+r*.5),z,r)}
 })
 root.add(poles)
 // Car lots: smooth asphalt, one painted bay per vehicle, a sign and bunting.
 for(const lot of parkingLots){
  k.as(made.asphalt).geo(soft,0x7f8b92,lot.x,.09,lot.z,lot.w,.06,lot.d)
  const back=lot.z-lot.d/2-.35
  for(const [i,s] of [-1,0,1].entries()){if(s)k.cyl(cream,lot.x+s*(lot.w/2-.2),2,back,.08,4,8);if(i)for(let q=0;q<4;q++)k.geo(soft,[coral,gold,mint,0x7fb4e0][q]!,lot.x+(i-1.5)*lot.w/2+(q-1.5)*lot.w/8.4,3.7-.18*cos((q-1.5)*.9),back,.34,.36,.05,0,0,PI/4)}
  signBoard(root,lot.sign,lot.x,2.75,back+.08,3.4,0,lot.bg,'#2f4a5c');k.geo(soft,cream,lot.x,2.75,back,3.6,1.05,.1);for(const s of [-1,1])k.box(cream,lot.x+s*1.2,1.2,back,.1,2.4,.1)
 }
 for(const r of cityRides)if(r.id!=='ambulance'){
  const [l,w]=vehicleSize[r.kind],along=Math.abs(sin(r.yaw))>.5,W=(along?l:w)/2+.32,D=(along?w:l)/2+.3
  for(const s of [-1,1])k.box(cream,r.x+s*W,.128,r.z,.1,.012,D*2)
  k.box(gold,r.x,.128,r.z-D,W*2,.012,.1)
 }
 // The chief's little police box.
 const {x:px,z:pz}=policeBooth
 k.geo(soft,0x3f7fc4,px,.6,pz,1.6,1.1,1.6);k.geo(soft,glassTint,px,1.55,pz,1.4,.95,1.4);k.geo(soft,0x3f7fc4,px,2.2,pz,1.9,.4,1.9);k.ball(gold,px,2.55,pz,.24,.24,.24,12)
 for(const a of [-1,1])for(const c of [-1,1])k.box(cream,px+a*.68,1.55,pz+c*.68,.12,.95,.12)
 // Ramps: a timber wedge with a striped lip, on the boardwalk.
 const {length:L,width:W,height:H}=rampSize
 for(const r of cityRamps){
  const at=(f:number,s:number)=>[r.x+sin(r.yaw)*f+cos(r.yaw)*s,r.z+cos(r.yaw)*f-sin(r.yaw)*s] as const,slope=Math.atan2(H,L)
  for(let i=0;i<9;i++){const f=(i+.5)/9,[x,z]=at((f-.5)*L,0);k.as(made.timber).box(i%2?0xf2a65a:cream,x,.1+f*H,z,W,.09,L/9+.03,r.yaw,-slope)}
  for(const s of [-1,1])for(let i=1;i<5;i++){const f=i/5,[x,z]=at((f-.5)*L,s*(W/2-.1));k.box(wood,x,.1+f*H/2,z,.14,f*H,.2,r.yaw)}
  const [x,z]=at(L/2-.05,0);k.box(wood,x,.1+H/2,z,W,H,.08,r.yaw)
 }
 const near=kit();near.box(0xbfe2ee,shop.x-1.9,1.7,front,2.3,2.4,.03);near.box(0xbfe2ee,shop.x+2,1.7,front-.02,2.1,2.4,.03)
 // The hospital never sleeps: its waiting room shines the same way.
 const clinic=cityBlocks.find(b=>b.kind==='hospital')!;near.box(0xffffff,clinic.x,1.6,clinic.z+clinic.d/2+.16,clinic.w-3.4,2.5,.02)
 const pane=near.mesh('city-barber-glass',lightsUp(new T.MeshStandardMaterial({vertexColors:true,roughness:.08,transparent:true,opacity:.2,depthWrite:false,emissive:0xffd9a0,emissiveIntensity:0}),{emissive:[0,1.1],opacity:[.2,.5]}))
 pane.castShadow=false;pane.renderOrder=2;root.add(pane)
 return (t:number)=>{map.offset.set(-t*.12,t*.32)}
}
