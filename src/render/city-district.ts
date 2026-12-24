import * as T from 'three'
import {spray,waterSheet} from './vfx.ts'
import {cityBlocks,cityBounds,cityStation,cityPlaza,cityPlazaFountain,cityLake,cityBridge,cityLookout,cityRoads,cityRail} from '../world/city-district.ts'
import {cityBuildings} from './city-buildings.ts'
import {kit,signBoard,cutaway,type Kit} from './city-kit.ts'

// The walkable 미래도시: streets, plaza, market lane, sky garden, seaside
// promenade, the station hall on its viaduct and a skyline beyond the edges.
const {sin,cos,PI}=Math
const ink=0x2f4a5c,trim=0xeef3f1,stone=0xc9c3b6,paving=0xdcd6cb,asphalt=0x5b6876,curb=0xe8e4dc
const lawn=0x9cc98a,deepLawn=0x86bb78,wood=0x9a6a48,leaf=0x4f9b62,water=0x6cc6d6

function road(k:Kit,x:number,z:number,w:number,d:number,alongX:boolean){
 k.box(asphalt,x,.025,z,w,.05,d)
 for(const s of [-1,1]){
  if(alongX)k.box(curb,x,.08,z+s*(d/2+.15),w,.16,.3);else k.box(curb,x+s*(w/2+.15),.08,z,.3,.16,d)
  if(alongX)k.box(0xf4f1ea,x,.052,z+s*(d/2-.35),w,.006,.12);else k.box(0xf4f1ea,x+s*(w/2-.35),.052,z,.12,.006,d)
 }
 const len=alongX?w:d
 for(let u=-len/2+1;u<len/2;u+=3){
  if(alongX)k.box(0xffd36a,x+u,.053,z,1.4,.006,.12);else k.box(0xffd36a,x,.053,z+u,.12,.006,1.4)
 }
}
function crossing(k:Kit,x:number,z:number,alongX:boolean,width=6){
 for(let i=0;i<7;i++){
  const o=(i-3)*.8
  if(alongX)k.box(0xfaf7ef,x+o,.056,z,.45,.008,width-.8);else k.box(0xfaf7ef,x,.056,z+o,width-.8,.008,.45)
 }
}
function lamp(k:Kit,x:number,z:number,reach:number,ry=0){
 k.box(stone,x,.2,z,.42,.2,.42)
 k.cyl(ink,x,.55,z,.16,.5,8)
 k.cyl(ink,x,2.1,z,.08,3.1,8,.7)
 const ax=sin(ry)*reach,az=cos(ry)*reach
 k.box(ink,x+ax*.5,3.55,z+az*.5,Math.abs(ax)+.07,.07,Math.abs(az)+.07)
 k.box(ink,x+ax,3.5,z+az,.44,.08,.44)
 k.box(0xffe7a6,x+ax,3.38,z+az,.34,.16,.34)
}
function globeLamp(k:Kit,x:number,z:number){
 k.cyl(ink,x,.25,z,.2,.5,8);k.cyl(ink,x,1.7,z,.07,2.6,8)
 for(const s of [-1,1])k.box(ink,x+s*.35,3,z,.7,.06,.06)
 for(const s of [-1,1])k.ball(0xfff1c2,x+s*.7,3.02,z,.22,.22,.22,8)
 k.ball(0xfff1c2,x,3.25,z,.26,.26,.26,8)
}
function bench(k:Kit,x:number,z:number,ry:number){
 const dx=cos(ry),dz=-sin(ry)
 for(const s of [-.7,.7])k.box(ink,x+dx*s,.25,z+dz*s,.08,.5,.5,ry)
 for(let i=0;i<3;i++)k.box(wood,x-sin(ry)*(-.15+i*.15),.5,z-cos(ry)*(-.15+i*.15),1.7,.06,.12,ry)
 for(let i=0;i<2;i++)k.box(wood,x+sin(ry)*.25,.75+i*.17,z+cos(ry)*.25,1.7,.1,.05,ry)
}
type TreeKind='round'|'pine'|'blossom'|'palm'
function tree(k:Kit,kind:TreeKind,x:number,z:number,s=1,grate=false){
 if(grate){k.box(0x6e6152,x,.11,z,1.3,.04,1.3);k.box(0x7d5a3e,x,.1,z,1.1,.04,1.1)}
 if(kind==='palm'){
  for(let i=0;i<6;i++)k.cyl(0x9b7a52,x+i*.07*s,.4+i*.7*s,z,.16*s*(1-i*.06),.72*s,7,.92,0,0,-.08)
  for(let l=0;l<7;l++){const a=l/7*PI*2;k.box(0x4f9b5a,x+.42*s+cos(a)*1*s,4.5*s,z+sin(a)*1*s,.32*s,.05,2.2*s,-a+PI/2,.45)}
  k.ball(0x8a6a3a,x+.42*s,4.35*s,z,.3*s)
  return
 }
 const h=kind==='pine'?1.2:1.7
 k.cyl(0x8a6542,x,h*s/2,z,.16*s,h*s,7,.75)
 if(kind==='pine'){
  for(let i=0;i<3;i++)k.cyl(0x3f8a5e,x,(1.5+i*1.05)*s,z,(1.35-i*.35)*s,1.4*s,8,.05)
  return
 }
 const c=kind==='blossom'?[0xf4a6bd,0xf8c3d2,0xee94ad]:[leaf,0x5aa86a,0x468e58]
 k.ball(c[0]!,x,2.55*s,z,1.25*s,1.05*s,1.25*s,9)
 k.ball(c[1]!,x+.7*s,2.25*s,z+.3*s,.8*s,.75*s,.8*s,8)
 k.ball(c[2]!,x-.55*s,2.3*s,z-.45*s,.85*s,.75*s,.85*s,8)
 k.ball(c[1]!,x+.1*s,3.25*s,z-.1*s,.7*s,.6*s,.7*s,8)
}
function bin(k:Kit,x:number,z:number){k.cyl(0x5b8c8a,x,.45,z,.28,.8,10);k.cyl(ink,x,.88,z,.3,.08,10)}
function planter(k:Kit,x:number,z:number,c:number){k.box(stone,x,.3,z,1.4,.5,.7);k.box(0x6b8f4a,x,.58,z,1.25,.08,.55);for(let i=0;i<4;i++)k.ball(c,x-.45+i*.3,.68,z,.17,.14,.17,6)}

// A flat elliptical band (gravel path, stone kerb) as one extruded ring.
function ellipseRing(ax:number,az:number,bx:number,bz:number,h:number){
 const outer=new T.Shape();outer.absellipse(0,0,bx,bz,0,PI*2,false,0)
 const hole=new T.Path();hole.absellipse(0,0,ax,az,0,PI*2,true,0);outer.holes.push(hole)
 const g=new T.ExtrudeGeometry(outer,{depth:h,bevelEnabled:false,curveSegments:56});g.rotateX(-PI/2)
 return g
}
function ground(k:Kit){
 const {minX,maxX,minZ,maxZ}=cityBounds,cx=(minX+maxX)/2,cz=(minZ+maxZ)/2
 // Paved base and lawn panels; the city slab ends at a seawall to the south.
 k.box(paving,cx,-.5,cz-12,(maxX-minX)+70,1,(maxZ-minZ)+40)
 k.box(0xb9b2a4,cx,-.7,maxZ+.9,(maxX-minX)+70,1.6,.6)
 k.box(deepLawn,cx,-.52,minZ-40,(maxX-minX)+70,1,50)
 // Roads: the avenue, the south street and the north-south spine.
 road(k,0,cityRoads.avenue,(maxX-minX)+70,cityRoads.half*2,true)
 road(k,0,cityRoads.street,(maxX-minX)+70,4,true)
 const north=cityRoads.avenue+cityRoads.half+.3,south=cityRoads.street-2.3
 road(k,0,(north+south)/2,cityRoads.half*2,south-north,false)
 road(k,0,(cityRoads.street+2.3+38)/2,cityRoads.half*2,38-cityRoads.street-2.3,false)
 for(const s of [-1,1]){crossing(k,s*6,cityRoads.avenue,true);crossing(k,0,cityRoads.avenue+s*5.2,false)}
 for(const s of [-1,1])crossing(k,s*5.5,cityRoads.street,true,4)
 crossing(k,-14,cityRoads.avenue,true);crossing(k,24,cityRoads.street,true,4)
 // Station plaza: two-tone paving squares around a tiered fountain.
 for(let i=0;i<13;i++)for(let j=0;j<6;j++)
  k.box((i+j)%2?0xe8e0d0:0xd4c9b4,cityPlaza.x-cityPlaza.w/2+1+i*2,.105,cityPlaza.z-cityPlaza.d/2+1+j*2,1.96,.01,1.96)
 const {x:fx,z:fz,r:fr}=cityPlazaFountain
 k.cyl(stone,fx,.3,fz,fr,.5,28);k.cyl(water,fx,.52,fz,fr-.25,.05,28)
 k.cyl(stone,fx,.9,fz,.55,1,14);k.cyl(stone,fx,1.45,fz,1.2,.16,20,.6);k.cyl(water,fx,1.52,fz,1,.04,20)
 k.cyl(stone,fx,1.9,fz,.25,.7,10);k.ball(0xd6b46a,fx,2.35,fz,.22)
 for(let a=0;a<6;a++)bench(k,fx+sin(a/6*PI*2+.5)*6.6,fz+cos(a/6*PI*2+.5)*4.6,a/6*PI*2+.5)
 for(const s of [-1,1]){planter(k,s*10.5,-25.6,0xf27e8a);planter(k,s*10.5,-35.6,0xffd56a)}
 // Market lane: warm brick, paver joints and festoon lines between the rows.
 k.box(0xd9a57a,-36,.104,-3,44,.01,6)
 for(let x=-57.5;x<-14;x+=1.5)k.box(0xc68f66,x,.116,-3,.06,.006,6)
 for(let x=-56;x<=-16;x+=5){
  for(const s of [-1,1]){k.cyl(ink,x,1.9,-3+s*2.75,.06,3.6,6);k.ball(0xffd36a,x,3.75,-3+s*2.75,.09)}
  for(let q=0;q<9;q++){const u=q/8;k.ball([0xffe7a0,0xffb3a8,0xa8e3ff][q%3]!,x,3.55-.45*sin(u*PI),-5.75+u*5.5,.09,.11,.09,6)}
 }
 // Sky garden lawn, gravel loop around the lake, the lake and its footbridge.
 k.box(lawn,36,.12,-2,44,.06,26)
 k.geo(ellipseRing(cityLake.rx+.9,cityLake.rz+.9,cityLake.rx+2.5,cityLake.rz+2.5,.02),0xd8cdb5,cityLake.x,.15,cityLake.z)
 k.geo(ellipseRing(cityLake.rx-.1,cityLake.rz-.1,cityLake.rx+.4,cityLake.rz+.4,.16),0xb9b2a4,cityLake.x,.12,cityLake.z)
 const lakeShape=new T.CylinderGeometry(1,1,.05,48);lakeShape.scale(cityLake.rx,1,cityLake.rz)
 k.geo(lakeShape,0x5bb8cc,cityLake.x,.17,cityLake.z)
 const z0=cityLake.z-cityLake.rz-1,z1=cityLake.z+cityLake.rz+1,len=z1-z0
 for(let i=0;i<14;i++){
  const u=(i+.5)/14,y=.35+sin(u*PI)*.7,z=z0+u*len
  k.box(wood,cityBridge.x,y,z,cityBridge.half*2,.12,len/14+.02,0,-cos(u*PI)*.15)
  if(i%2===0)for(const s of [-1,1])k.box(ink,cityBridge.x+s*cityBridge.half,y+.45,z,.06,.8,.06)
 }
 for(const s of [-1,1])for(let i=0;i<20;i++){const u=(i+.5)/20;k.box(trim,cityBridge.x+s*cityBridge.half,.35+sin(u*PI)*.7+.85,z0+u*len,.07,.07,len/20+.02,0,-cos(u*PI)*.15)}
 for(const [x,z] of [[24,4],[50,-10],[46,6],[30,-12],[54,2]] as const)bench(k,x,z,Math.atan2(cityLake.x-x,cityLake.z-z)+PI)
 for(let i=0;i<5;i++){const x=16+i*1.6;for(let q=0;q<5;q++)k.ball([0xf27e8a,0xffd56a,0xb38ae8,0xfff4e2][(i+q)%4]!,x,.3,-4.2-q*.5,.24,.2,.24,6)}
 // Seaside promenade: boardwalk planks, rail, beach steps and a lighthouse.
 k.box(0xc79b6f,0,.11,45,(maxX-minX)+2,.02,10)
 for(let z=40.6;z<50;z+=.62)k.box(0xb38658,0,.125,z,(maxX-minX)+2,.006,.05)
 for(let x=minX;x<=maxX;x+=2){k.box(ink,x,.6,49.75,.08,1,.08)}
 for(const y of [.6,1.08])k.box(trim,0,y,49.75,(maxX-minX)+.2,.07,.1)
 const {x:lx,z:lz,r:lr}=cityLookout
 k.cyl(stone,lx,.4,lz,lr,.7,24)
 for(let i=0;i<5;i++)k.cyl(i%2?0xe8585a:0xfaf7ef,lx,.8+i*1.6+.8,lz,1.5-i*.12,1.6,18,.93)
 k.cyl(ink,lx,8.95,lz,1.35,.18,18)
 for(let a=0;a<16;a++)k.box(ink,lx+sin(a/16*PI*2)*1.3,9.35,lz+cos(a/16*PI*2)*1.3,.05,.7,.05)
 k.cyl(0xfff6d0,lx,9.55,lz,.8,1.1,12)
 k.cyl(0xe8585a,lx,10.35,lz,.95,.5,12,.1)
 k.box(0x385768,lx,1.25,lz+lr-.05,.9,1.6,.1)
 for(let x=minX+6;x<maxX;x+=12){globeLamp(k,x,41.2);bench(k,x+6,41,0)}
 for(const x of [-52,-30,-8,18,54])tree(k,'palm',x,48.2,1)
}

function station(k:Kit,root:T.Object3D){
 const {x,z,w,d}=cityStation,front=z+d/2
 // Concourse hall with a glazed front, under a barrel vault that continues
 // over the platform on the viaduct behind it.
 k.box(stone,x,.6,z,w+1,1.2,d+1)
 k.box(0xd7e5ea,x,3.4,z,w,4.6,d)
 k.box(0x8cc6d8,x,3.2,front+.05,w-1.6,4,.06)
 for(let i=0;i<=12;i++)k.box(trim,x-(w-1.6)/2+i*(w-1.6)/12,3.2,front+.09,.1,4,.08)
 k.box(trim,x,1.95,front+.1,w-1.6,.1,.08)
 const vault=new T.CylinderGeometry(7,7,w+2,24,1,true,-PI/2,PI);vault.rotateZ(PI/2)
 k.geo(vault,0x6f9fc0,x,5.4,z-2.6,1,.42,1)
 for(let i=0;i<=8;i++){const arc=new T.TorusGeometry(7,.09,4,24,PI);arc.rotateY(PI/2);k.geo(arc,trim,x-(w+2)/2+i*(w+2)/8,5.4,z-2.6,1,.42,1)}
 k.box(trim,x,6.15,front+.2,w+1.4,.4,.8)
 k.box(trim,x,3.8,front+1.1,10,.18,2.2)
 for(const s of [-1,1])k.cyl(ink,x+s*4.6,1.9,front+2,.12,3.8,8)
 for(let s=-1;s<=1;s+=2)for(let i=0;i<3;i++)k.box(0xd9d2c2,x+s*3.6,.17+i*.1,front+.6+i*.0,2.4,.12,1.2)
 // Station clock: a dial, ticks and two hands set to departure time.
 k.cyl(trim,x,7.3,front+.25,1.05,.12,28,1,0,PI/2)
 k.cyl(ink,x,7.3,front+.32,.06,.06,8,1,0,PI/2)
 for(let i=0;i<12;i++)k.box(ink,x+sin(i/12*PI*2)*.85,7.3+cos(i/12*PI*2)*.85,front+.33,.06,.18,.02,0,0,-i/12*PI*2)
 k.box(ink,x+.18,7.48,front+.34,.06,.5,.02,0,0,-.8);k.box(ink,x,7.6,front+.35,.05,.66,.02)
 signBoard(root,'미래도시 중앙역',x,5.3,front+.62,7.2,0,'#20405a','#fff4d7')
 // Viaduct: piers, deck, parapets, two rails on sleepers and catenary masts.
 const vz=cityRail.z,top=3.2
 k.box(0xc9c3b6,0,top-.35,vz,200,.7,5.2)
 for(const s of [-1,1])k.box(0xd9d2c2,0,top+.25,vz+s*2.5,200,.5,.25)
 for(let px=-96;px<=96;px+=8){k.box(0xb9b2a4,px,(top-.7)/2,vz,1.2,top-.7,2.4);k.box(0xb9b2a4,px,top-.85,vz,1.6,.3,3.2)}
 for(let px=-99;px<100;px+=.9)k.box(0x7a5f52,px,top+.06,vz,.26,.12,2.1)
 for(const s of [-.72,.72])k.box(0xa1aeb8,0,top+.17,vz+s,200,.1,.08)
 for(let px=-96;px<=96;px+=12){
  k.box(0x8a98a4,px,top+2.2,vz-2.2,.18,4.4,.18)
  k.box(0x8a98a4,px,top+4.1,vz-1.2,.1,.1,2.2)
  k.box(0x8a98a4,px,top+3.7,vz-.2,.05,.8,.05)
 }
 k.box(0x4b5964,0,top+3.3,vz,200,.03,.03)
 // Platform canopy and edge line behind the hall.
 k.box(0xd9d2c2,0,top+.45,vz+3.6,30,.3,2.2)
 k.box(0xffd36a,0,top+.61,vz+2.7,30,.01,.15)
}

function skyline(k:Kit){
 // Background blocks west and east beyond the walkable edge, and hills.
 const r=(i:number)=>((sin(i*12.9898)*43758.5453)%1+1)%1
 for(let i=0;i<26;i++){
  const side=i%2?1:-1,x=side*(70+r(i)*30),z=-60+(i>>1)*9,h=8+r(i+3)*26,w=6+r(i+7)*6
  k.box([0x9fb8cc,0xb8c9d6,0xa9c3c9,0xc2cbd8][i%4]!,x,h/2,z,w,h,w*.8)
  k.box(0x8ea6b8,x,h+.3,z,w*.6,.6,w*.5)
  for(let y=2;y<h-1;y+=2.4)k.box(0xe3edf1,x-side*(w/2+.02),y,z,.04,.12,w*.8)
 }
 for(let i=0;i<9;i++)k.ball(0x8fb79a,-110+i*28,-6,-92,20,14,10,10)
}

function sea(root:T.Object3D){
 const m=new T.MeshStandardMaterial({color:0x4fb2c7,roughness:.2,metalness:.05})
 const plane=new T.Mesh(new T.PlaneGeometry(420,200,1,1),m)
 plane.rotation.x=-PI/2;plane.position.set(0,-.55,cityBounds.maxZ+101);plane.name='city-sea';root.add(plane)
 // 꾸익섬 on the horizon, with a small hill and its own lighthouse.
 const k=kit()
 k.ball(0x7fb07a,-26,-.6,150,26,6,14,14);k.ball(0x9ccd8c,-34,2,148,10,6,8,10)
 k.cyl(0xfaf7ef,-14,3.5,146,.6,4,8);k.ball(0xffe7a6,-14,5.8,146,.6)
 k.ball(0x8fb79a,60,-.6,170,18,4,10,12)
 root.add(k.mesh('city-horizon'))
}

function streetLife(k:Kit){
 const {avenue,street,half}=cityRoads
 // Lamps and trees in grates on both avenue sidewalks; signals at the spine.
 for(let x=-56;x<=56;x+=12)for(const s of [-1,1]){
  if(Math.abs(x)<8)continue
  lamp(k,x,avenue+s*(half+1.1),.6,s>0?PI:0)
  tree(k,'round',x+6,avenue+s*(half+1.4),.85,true)
 }
 for(let x=-54;x<=54;x+=12)for(const s of [-1,1])lamp(k,x,street+s*3.2,.5,s>0?PI:0)
 for(const [x,z] of [[-3.8,avenue-3.8],[3.8,avenue+3.8],[-3.8,street+2.9],[3.8,street-2.9]] as const){
  k.cyl(ink,x,1.6,z,.08,3.2,8)
  k.box(0x2b3a46,x,3.3,z,.36,1,.3)
  for(let i=0;i<3;i++)k.ball([0xe8585a,0xffd36a,0x6ed38a][i]!,x,3.6-i*.3,z+.16*Math.sign(z),.1,.1,.06,6)
 }
 // Bus shelter on the avenue's north side.
 const bx=-12,bz=avenue-half-1.6
 k.box(trim,bx,2.5,bz,4.4,.12,1.8)
 for(const s of [-1,1])k.box(ink,bx+s*2.1,1.25,bz-.8,.1,2.5,.1)
 k.box(0xbfe3ee,bx,1.3,bz-.85,4.2,2,.04)
 bench(k,bx,bz-.3,0)
 for(const [x,z] of [[-14,-24.5],[14,-24.5],[-8,10.5],[8,17.5],[-30,10.5],[30,17.5],[-45,38.5],[45,38.5]] as const)bin(k,x,z)
 // Hedges and front gardens in the residential band; trees around the archive.
 for(const b of cityBlocks)if(b.kind==='apartment'){
  for(const s of [-1,1])k.box(0x5f9e5a,b.x+s*(b.w/2-1.2),.45,b.z+b.d/2+2,2.6,.7,.8)
  tree(k,'blossom',b.x-b.w/2-1.6,b.z+b.d/2+1.5,.8)
 }
 for(const [x,z,kind] of [[-40,20,'pine'],[-16,34,'round'],[-40,36,'blossom'],[-18,18,'pine'],[-58,12,'round'],[56,12,'pine'],[56,-14,'round'],[18,-16,'blossom'],[58,-6,'pine'],[24,10,'round'],[-58,-17,'round'],[40,10.5,'blossom']] as const)tree(k,kind,x,z,1)
 for(let i=0;i<6;i++)tree(k,i%2?'pine':'round',-58+i*1.4,-24.5-i%2,.75)
 // A merchant cart in the lane and bike racks by the plaza.
 k.box(0xb38ae8,-27.2,.8,-4.2,1.8,.9,1)
 k.box(0xfff4e2,-27.2,1.9,-4.2,2,.08,1.2)
 for(const s of [-1,1]){k.cyl(ink,-27.2+s*.8,1.35,-4.2,.04,1.1,6);k.cyl(ink,-27.2+s*.7,.3,-3.65,.28,.08,12,1,0,PI/2)}
 for(let i=0;i<5;i++){const x=13+i*.6;k.box(0x93a6b1,x,.45,-36.2,.05,.7,.6);k.box(0x93a6b1,x,.8,-36.2,.05,.05,.6)}
}

export function cityDistrict(scene:T.Scene){
 const root=new T.Group();root.name='city-district';scene.add(root)
 const k=kit()
 ground(k);station(k,root);streetLife(k);skyline(k)
 root.add(k.mesh('city-ground',cutaway(new T.MeshStandardMaterial({vertexColors:true,roughness:.78}))))
 cityBuildings(root,cityBlocks)
 sea(root)
 // Moving parts: fountain jets, lighthouse beam and the lake sparkle.
 const jets=new T.Group();jets.name='city-fountain-jets';root.add(jets)
 // Water on real arcs (g = 9.8): a crown jet falling back into the upper
 // bowl, six nozzle streams landing in the basin, the bowl's overflow
 // curtain and splashes where the streams land.
 const {x:fx,z:fz}=cityPlazaFountain
 const at=(e:ReturnType<typeof spray>,y:number)=>{e.points.position.set(fx,y,fz);jets.add(e.points);return e}
 const effects=[
  at(spray({count:120,life:.88,velocity:[0,3.4,0],spread:.22,gravity:9.8,radius:.05,size:[.13,.1],color:[0xffffff,0xbfeaf4],opacity:.8,seed:1}),2.5),
  at(spray({count:240,life:.77,velocity:[0,2,0],spread:.06,gravity:9.8,radius:.8,ring:1.3,jets:6,size:[.11,.13],color:[0xffffff,0xc8eef6],opacity:.8,seed:2}),1.9),
  at(spray({count:200,life:.44,velocity:[0,0,0],spread:.04,gravity:9.8,radius:1.22,ring:.35,size:[.12,.1],color:[0xe8fbff,0xa8dcea],opacity:.55,seed:3}),1.5),
  at(spray({count:90,life:.36,velocity:[0,.9,0],spread:.35,gravity:9.8,radius:1.8,jets:6,size:[.1,.06],color:[0xffffff,0xd8f4fa],opacity:.7,seed:4}),.56)
 ]
 const sheet=waterSheet(2.2,.45),curtain=new T.CylinderGeometry(1.22,1.3,.95,28,1,true),uv=curtain.getAttribute('uv')
 for(let i=0;i<uv.count;i++)uv.setXY(i,1-uv.getY(i),uv.getX(i))
 const veil=new T.Mesh(curtain,sheet.material);veil.position.set(fx,1.02,fz);veil.name='city-fountain-curtain';jets.add(veil)
 const beam=new T.Mesh(new T.ConeGeometry(1.6,14,16,1,true),new T.MeshBasicMaterial({color:0xfff6c8,transparent:true,opacity:.18,depthWrite:false,side:T.DoubleSide}))
 beam.geometry.translate(0,-7,0);beam.geometry.rotateZ(PI/2)
 const pivot=new T.Group();pivot.position.set(cityLookout.x,9.55,cityLookout.z);pivot.add(beam);root.add(pivot)
 return {root,tick(t:number){
  for(const e of effects)e.time.value=t
  sheet.time.value=t;pivot.rotation.y=t*.6
 }}
}
