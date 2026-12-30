import * as T from 'three'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import {cityBlocks,cityStation,cityRoads,cityRail} from '../../../world/city/city-district.ts'
import {lightsUp,poolMaterial} from '../../sky/nightfall.ts'
import {kit,signBoard,type Kit} from '../city-kit.ts'
import {made} from '../city-finish.ts'
import {hedge} from '../city-nature.ts'
import {busStopX} from '../../../world/city/city-traffic.ts'
import {cityBins,marketCart} from '../../../world/city/city-props.ts'
import {sin,cos,PI,ink,trim,stone,globes,bench,type Blob} from './paint.ts'

export function globeLights(root:T.Object3D){
 const k=kit(),pools:T.BufferGeometry[]=[]
 for(const [x,z] of globes){
  for(const s of [-1,1])k.ball(0xfff1c2,x+s*.7,3.02,z,.22,.22,.22,8)
  k.ball(0xfff1c2,x,3.25,z,.26,.26,.26,8)
  const g=new T.PlaneGeometry(8,8);g.rotateX(-PI/2);g.translate(x,.2,z);pools.push(g)
 }
 globes.length=0
 root.add(k.mesh('city-globe-lamps',lightsUp(new T.MeshStandardMaterial({vertexColors:true,emissive:0xffe0a0,emissiveIntensity:.05}),{emissive:[.05,1.8]})))
 const pool=new T.Mesh(mergeGeometries(pools,false)!,poolMaterial(0xffc978,.4));pool.name='city-globe-pools';pool.visible=false;pool.renderOrder=3;root.add(pool)
}
function bin(k:Kit,x:number,z:number){k.cyl(0x5b8c8a,x,.45,z,.28,.8,10);k.cyl(ink,x,.88,z,.3,.08,10)}
export function station(k:Kit,root:T.Object3D,shade:Blob[]){
 const {x,z,w,d}=cityStation,front=z+d/2
 // Concourse hall with a glazed front, under a barrel vault that continues
 // over the platform on the viaduct behind it.
 k.as(made.ashlar).box(stone,x,.6,z,w+1,1.2,d+1)
 k.as(made.ashlar).box(0xd7e5ea,x,3.4,z,w,4.6,d)
 k.box(0x8cc6d8,x,3.2,front+.05,w-1.6,4,.06)
 for(let i=0;i<=12;i++)k.box(trim,x-(w-1.6)/2+i*(w-1.6)/12,3.2,front+.09,.1,4,.08)
 k.box(trim,x,1.95,front+.1,w-1.6,.1,.08)
 const vault=new T.CylinderGeometry(7,7,w+2,24,1,true,-PI/2,PI);vault.rotateZ(PI/2)
 k.as(made.roof).geo(vault,0x6f9fc0,x,5.4,z-2.6,1,.7,1);k.geo(vault,0xdfe8ec,x,5.38,z-2.6,1,.7,-1)
 for(let i=0;i<=8;i++){const arc=new T.TorusGeometry(7,.09,4,24,PI);arc.rotateY(PI/2);k.geo(arc,trim,x-(w+2)/2+i*(w+2)/8,5.4,z-2.6,1,.7,1)}
 k.box(trim,x,6.15,front+.2,w+1.4,.4,.8)
 // Entrance canopy: a thin roof plate on a steel frame (wall ledger, ribs,
 // fascia), held by two columns whose forked struts pick up the fascia, and
 // tie rods back to the facade. Columns stand where they always did.
 const steel=0x35566b,rib=0x4d6c80,cz=front+1.15
 k.box(trim,x,3.88,cz,10,.08,2.3)
 k.box(steel,x,3.78,front+2.26,10.12,.2,.1)
 for(const s of [-1,1])k.box(steel,x+s*5.03,3.78,cz,.1,.2,2.32)
 k.box(steel,x,3.76,front+.1,10,.16,.14)
 for(let i=0;i<7;i++)k.box(rib,x-4.5+i*1.5,3.77,cz,.07,.11,2.2)
 k.box(0xfff3cf,x,3.71,cz,8.6,.02,.16)
 for(const s of [-1,1]){
  const px=x+s*4.6,pz=front+2
  k.box(0xb7ad9c,px,.2,pz,.46,.2,.46);k.box(steel,px,.32,pz,.3,.05,.3)
  k.cyl(ink,px,1.95,pz,.12,3.3,12,.8)
  k.box(steel,px,3.62,pz,.3,.07,.3)
  // Forked struts: the long arm reaches in under the plate, the short one
  // stops at the end fascia instead of poking past the roof.
  for(const q of [-1,1]){
   const reach=q===s?.38:1.25,ax=px,ay=3.2,bx=px+q*reach,by=3.7,len=Math.hypot(bx-ax,by-ay)
   k.box(ink,(ax+bx)/2,(ay+by)/2,pz,len,.07,.07,0,0,Math.atan2(by-ay,bx-ax))
   k.box(steel,bx,by,pz+.03,.16,.12,.05)
  }
  k.box(steel,px,3.2,pz,.18,.18,.18)
  const az=front+2.15,ay=3.9,bz=front+.14,by=4.85,rod=Math.hypot(az-bz,by-ay)
  k.box(0x7f93a1,px,(ay+by)/2,(az+bz)/2,.035,rod,.035,0,Math.atan2(bz-az,by-ay))
  k.box(steel,px,by,bz+.02,.14,.14,.06)
  shade.push([px,pz,.42,.42,.42])
 }
 // Hall foot: a darker plinth line and soft shade where the wall meets the paving.
 k.box(0xa79f90,x,.16,front+.52,w+.9,.1,.06)
 shade.push([x,front+.65,w/2+.4,.42,.26,0,8])
 for(let s=-1;s<=1;s+=2)for(let i=0;i<3;i++)k.as(made.stone).box(0xd9d2c2,x+s*3.6,.17+i*.1,front+.6+i*.0,2.4,.12,1.2)
 // Station clock: a dial, ticks and two hands set to departure time.
 k.cyl(trim,x,7.3,front+.25,1.05,.12,28,1,0,PI/2)
 k.cyl(ink,x,7.3,front+.32,.06,.06,8,1,0,PI/2)
 for(let i=0;i<12;i++)k.box(ink,x+sin(i/12*PI*2)*.85,7.3+cos(i/12*PI*2)*.85,front+.33,.06,.18,.02,0,0,-i/12*PI*2)
 k.box(ink,x+.18,7.48,front+.34,.06,.5,.02,0,0,-.8);k.box(ink,x,7.6,front+.35,.05,.66,.02)
 signBoard(root,'미래도시 중앙역',x,5.3,front+.62,7.2,0,'#20405a','#fff4d7')
 // Viaduct at real size: it runs out past the haze so the train arrives
 // and leaves out of sight. Piers every 25 m, standard gauge on sleepers
 // near town and slab track beyond, catenary masts every 50 m with the
 // contact wire 5.1 m over the rail, an 86 m platform with a canopy.
 const vz=cityRail.z,top=3.2,run=620,rail=top+.22
 k.as(made.stone).box(0xc9c3b6,0,top-.35,vz,run,.7,6.4)
 for(const s of [-1,1])k.box(0xd9d2c2,0,top+.3,vz+s*3.1,run,.6,.22)
 for(let px=-300;px<=300;px+=25){k.as(made.ashlar).box(0xb9b2a4,px,(top-.7)/2,vz,1.6,top-.7,3);k.box(0xb9b2a4,px,top-.85,vz,2.2,.3,5)}
 k.as(made.gravel).box(0x8f8a82,0,top+.03,vz,run,.06,2.6)
 for(let px=-118;px<120;px+=.6)k.box(0x7a6f66,px,top+.08,vz,.24,.1,2.4)
 for(const s of [-.72,.72])k.box(0xa1aeb8,0,top+.17,vz+s,run,.1,.07)
 for(let px=-300;px<=300;px+=50){
  k.box(0x8a98a4,px,top+3.1,vz-2.7,.24,6.2,.24)
  k.box(0x8a98a4,px,rail+5.55,vz-1.4,.12,.12,2.8)
  k.box(0x8a98a4,px,rail+5.3,vz-.1,.05,.5,.05)
 }
 k.box(0x4b5964,0,rail+5.1,vz,run,.03,.03)
 k.box(0x4b5964,0,rail+5.9,vz,run,.02,.02)
 const plat=86,floor=rail+1.13
 k.box(0xd9d2c2,0,(top+floor)/2,vz+2.75,plat,floor-top,2.2)
 k.box(0xffd36a,0,floor+.005,vz+1.95,plat,.01,.3)
 for(let px=-40;px<=40;px+=10){k.box(0x8a98a4,px,floor+1.6,vz+3.5,.14,3.2,.14)}
 k.box(0xe9ece9,0,floor+3.25,vz+2.6,plat,.12,3.2)
}
export function streetLife(k:Kit){
 const {avenue,half}=cityRoads
 // Bus shelter on the avenue's north side.
 const bx=busStopX,bz=avenue-half-1.6
 k.box(trim,bx,2.5,bz,4.4,.12,1.8)
 for(const s of [-1,1])k.box(ink,bx+s*2.1,1.25,bz-.8,.1,2.5,.1)
 k.box(0xbfe3ee,bx,1.3,bz-.85,4.2,2,.04)
 bench(k,bx,bz-.3,0)
 for(const [x,z] of cityBins)bin(k,x,z)
 // Hedges and front gardens in the residential band.
 for(const b of cityBlocks)if(b.kind==='apartment'){
  for(const s of [-1,1])hedge(k,b.x+s*(b.w/2-1.2),b.z+b.d/2+2,2.6)
 }
 // A merchant cart in the lane and bike racks by the plaza.
 const {x:cx,z:cz}=marketCart
 k.box(0xb38ae8,cx,.8,cz,1.8,.9,1)
 k.box(0xfff4e2,cx,1.9,cz,2,.08,1.2)
 for(const s of [-1,1]){k.cyl(ink,cx+s*.8,1.35,cz,.04,1.1,6);k.cyl(ink,cx+s*.7,.3,cz+.55,.28,.08,12,1,0,PI/2)}
 for(let i=0;i<5;i++){const x=13+i*.6;k.box(0x93a6b1,x,.45,-36.2,.05,.7,.6);k.box(0x93a6b1,x,.8,-36.2,.05,.05,.6)}
}
