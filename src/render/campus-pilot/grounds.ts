import * as T from 'three'
import {campusAvenue,campusGround,campusPlaza,campusFountain,campusHall,campusBlocks} from '../../world/campus-pilot/layout.ts'
import {campusConnector} from '../../world/campus-pilot/walk.ts'
import {kit,soft,type Kit} from '../city/city-kit.ts'
import {finish,made} from '../city/city-finish.ts'
const stone=0xe4dbcc,cream=0xf6ede0,brick=0xb96e55,paver=0xcebb9c,ink=0x52666a
const green=0x74a65d
const mat=()=>finish(new T.MeshStandardMaterial({vertexColors:true,roughness:.86}),false)
const hill=(x:number,z:number)=>18*Math.exp(-((x+40)**2/3200+(z+105)**2/900))+13*Math.exp(-((x-58)**2/2300+(z+100)**2/750))
const smooth=(x:number)=>T.MathUtils.smoothstep(x,0,1)
export function landscapeHeight(x:number,z:number){
 const base=campusGround(x,z),back=smooth((-z-72)/35),side=smooth((Math.abs(x)-63)/22)
 return base+hill(x,z)*Math.max(back,side*.75)+Math.max(back,side)*1.1*Math.sin(x*.17)*Math.cos(z*.12)
}
function surface(x:number,z:number,w:number,d:number,y:(x:number,z:number)=>number,n=40,m=n){
 const g=new T.PlaneGeometry(w,d,n,m);g.rotateX(-Math.PI/2);g.translate(x,0,z)
 const p=g.getAttribute('position')
 for(let i=0;i<p.count;i++)p.setY(i,y(p.getX(i),p.getZ(i)))
 g.computeVertexNormals();return g
}
function patch(k:Kit,x:number,z:number,w:number,d:number,c:number,kind:number,y=(x:number,z:number)=>campusGround(x,z)+.04){
 const g=surface(x,z,w,d,y,Math.max(1,Math.ceil(w/2)),Math.max(1,Math.ceil(d/2)))
 // Type safety confined to shared material token values.
 k.as(kind as typeof made[keyof typeof made]).geo(g,c,0,0,0);g.dispose()
}
function lamp(k:Kit,x:number,z:number,y:number){
 k.cyl(ink,x,y+.18,z,.2,.36,8);k.cyl(ink,x,y+1.32,z,.075,2.31,8)
 k.box(ink,x+.22,y+2.48,z,.48,.08,.08)
 k.geo(soft,0xffe3ab,x+.45,y+2.4,z,.3,.34,.32)
 k.box(ink,x+.45,y+2.62,z,.40,.09,.41)
}
function bench(k:Kit,x:number,z:number,y:number){
 for(const s of [-1,1]){k.box(ink,x+s*.65,y+.25,z,.11,.5,.55);k.box(ink,x+s*.65,y+.65,z-.22,.08,.7,.08)}
 for(let i=0;i<4;i++)k.as(made.timber).box(0xb48153,x,y+.55,z-.28+i*.18,1.8,.09,.145)
 for(let i=0;i<2;i++)k.as(made.timber).box(0xb48153,x,y+.82+i*.19,z-.28,1.8,.15,.09)
}
export function campusGrounds(root:T.Object3D,wide=false,height=landscapeHeight){
 const k=kit(),g=surface(0,-18,wide?480:265,wide?420:238,height,105,100)
 if(wide){
  // Smooth natural colour zones for the conceptual aerial mountain bowl.
  // Retain the original painted lawn/material for the actual campus visit.
  const p=g.getAttribute('position'),col=new Float32Array(p.count*3),c=new T.Color(),grass=new T.Color(0x7ca66a),forest=new T.Color(0x315840)
  for(let i=0;i<p.count;i++){
   const x=p.getX(i),y=p.getY(i),z=p.getZ(i),edge=T.MathUtils.smoothstep(Math.max(Math.abs(x+5)-48,-z-91),0,42)
   const hill=T.MathUtils.smoothstep(y,4,44)
   c.copy(grass).lerp(forest,Math.min(.86,edge*.67+hill*.27))
   c.multiplyScalar(.93+.08*Math.sin(x*.11+z*.064)*Math.cos(z*.084)+.05*Math.sin(x*.23-z*.21))
   col.set([c.r,c.g,c.b],i*3)
  }
  g.setAttribute('color',new T.BufferAttribute(col,3))
  const m=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:.98}));m.name='campus-continuous-terrain';m.receiveShadow=true;root.add(m)
 }else{
  k.as(made.lawn).geo(g,green,0,0,0);g.dispose();root.add(k.mesh('campus-continuous-terrain',mat()))
 }
 const road=kit(),a=campusAvenue,m=(x:number,z:number)=>campusGround(x,z)+.05
 // Real uphill lane uses same sampled terrain, broad pedestrian borders.
 patch(road,a.x,(a.z0+a.z1)/2,a.width,a.z0-a.z1,0x8a9695,made.asphalt,m)
 for(const s of [-1,1]){
  patch(road,a.x+s*(a.width/2+1.55),(a.z0+a.z1)/2,2.65,a.z0-a.z1,paver,made.slabs)
  for(let z=a.z1+2;z<=a.z0;z+=3){const y=campusGround(a.x+s*1.2,z)+.09
   road.box(0xe9d7a0,a.x+s*1.2,y,z,.085,.025,1.7,0,-.065)
  }
  for(let z=a.z1+5;z<=a.z0-4;z+=12)lamp(road,a.x+s*(a.width/2+2.9),z,campusGround(a.x+s*(a.width/2+2.9),z))
 }
 for(const z of [-23,-49])patch(road,-28,z,25,2.3,0xd6c5a9,made.slabs)
 // Entrance roundabout and terracotta/stone pedestrian forecourt.
 road.as(made.stone).cyl(0xc9bfae,a.x,.05,36,8.4,.10,48)
 road.as(made.asphalt).cyl(0x91a39b,a.x,.12,36,8.0,.10,48)
 const plaza=campusPlaza
 patch(road,plaza.x,plaza.z,plaza.w,plaza.d,0xded1bc,made.slabs,()=>.11)
 const c=campusConnector;patch(road,c.x,c.z,c.w,c.d,0xded1bc,made.slabs,()=>.11)
 patch(road,plaza.x,plaza.z+9,plaza.w,.9,brick,made.pavers,()=>.15)
 for(const s of [-1,1])patch(road,plaza.x+s*(plaza.w/2-1.1),plaza.z,1.1,plaza.d,brick,made.pavers,()=>.15)
 // Curving ring visible at plaza. Basin has a stepped rim, not a blue disc.
 const f=campusFountain
 const outer=new T.Shape();outer.absarc(0,0,9.6,0,Math.PI*2,false)
 const hole=new T.Path();hole.absarc(0,0,8.9,0,Math.PI*2,true);outer.holes.push(hole)
 const arcs=new T.ShapeGeometry(outer,64);arcs.rotateX(-Math.PI/2);road.as(made.pavers).geo(arcs,0xb97c5e,f.x,.18,f.z);arcs.dispose()
 for(const [r,y,h,c] of [[f.r+1.35,.19,.15,stone],[f.r+.09,.42,.38,0xd6d3c6],[f.r-.23,.625,.11,0x73bec6]] as const)road.cyl(c,f.x,y,f.z,r,h,48)
 const ring=new T.TorusGeometry(f.r-.04,.19,8,48);ring.rotateX(Math.PI/2)
 road.geo(ring,cream,f.x,.625,f.z);ring.dispose()
 road.cyl(stone,f.x,.79,f.z,.67,.42,18);road.cyl(0x9ed5dc,f.x,1.05,f.z,.42,.14,18,1.1)
 for(let j=0;j<12;j++){
  const a=j*Math.PI/6
  for(let i=0;i<4;i++){const t=i/4,rad=.27+t*1.65
   road.ball(0xa4e3e7,f.x+Math.sin(a)*rad,1.08+.63*Math.sin(t*Math.PI),f.z+Math.cos(a)*rad,.065,.09,.065,6)}
 }
 // Landmark monument (invented blue-white tapered school-life sculpture).
 const mx=a.x,mz=36
 road.cyl(stone,mx,.22,mz,2.65,.47,24);road.cyl(cream,mx,.56,mz,2.15,.28,24)
 road.cyl(0xebe9df,mx,2.70,mz,.63,4.0,8,.38)
 road.cyl(0x426e91,mx,4.86,mz,.37,1.45,8,.55)
 road.cyl(0xf0eee4,mx,5.75,mz,.24,.62,8,.12)
 // Terraced approach matching the grand hall's pale colonnade.
 const b=campusHall,front=b.z+b.d/2,landingZ=front+4.5
 road.as(made.ashlar).box(stone,b.x,b.base/2,front+1.8,b.w+.7,b.base,3.6)
 for(let i=0;i<12;i++){
  const y=b.base*(i+1)/12,z=2.0-i*(2.0-landingZ)/12
  road.as(made.stone).box(cream,b.x,y/2,z,16.8,y,(2.0-landingZ)/12+.04)
  road.box(0xbfb4a4,b.x,y-.035,z+.30,16.8,.06,.065)
 }
 road.as(made.stone).box(cream,b.x,b.base/2,landingZ-.8,16.8,b.base,1.65)
 for(const s of [-1,1]){
  const x=b.x+s*8.1,run=2-landingZ
  for(let i=0;i<=6;i++){const t=i/6,z=2-t*run,y=b.base*t;road.cyl(ink,x,y+.53,z,.07,1.06,8)}
  const len=Math.hypot(run,b.base),angle=Math.atan2(b.base,run)
  road.box(0x654f39,x,b.base/2+1.05,2-run/2,.15,.14,len,0,angle)
 }
 for(const x of [plaza.x-13,plaza.x+13])for(const z of [7,19]){
  bench(road,x,z,.17);lamp(road,x+1.7,z,.17)
  road.as(made.ashlar).geo(soft,stone,x,.36,z-2,2.4,.55,.95)
  for(let i=0;i<5;i++){road.ball(0x6ca752,x-.95+i*.48,.64,z-2,.26,.19,.26,8);road.ball(i%2?0xf1b4c1:0xffdb86,x-.95+i*.48,.79,z-2,.15,.07,.15,7)}
 }
 if(!wide)for(const b of campusBlocks){
  // Individual entrance apron at each academic block follows its foundations.
  const y=b.base,front=b.z+b.d/2
  road.as(made.stone).box(cream,b.x,y-.14,front+1.0,b.w+.25,.3,2)
  const bottom=campusGround(b.x,front+3),n=Math.max(1,Math.ceil((y-bottom)/.21))
  for(let i=0;i<n;i++){const h=(y-bottom)*(i+1)/n;road.as(made.stone).box(stone,b.x,bottom+h/2,front+2.9-i*1.9/n,5.5,h,2/n+.05)}
 }
 root.add(road.mesh('campus-plaza-avenue-stairs',mat()))
}
