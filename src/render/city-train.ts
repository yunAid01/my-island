import * as T from 'three'
import {kit,signTexture,type Kit} from './city-kit.ts'

// 미래도시행 electric commuter: rounded body section, streamlined end cars,
// two bogies per car, gangway bellows, couplers, pantograph and lights.
// Local frame: +x is forward, rail top at y=0, track centre at z=0.
const {PI}=Math
const body=0xf4f6f2,band=0x2f8fa0,band2=0xffc85a,glass=0x34546a,skirt=0x3c4d5a,steel=0x8a98a4,ink=0x26323c
export const carLength=5.2,carGap=.5,trainRoof=2.42,panTop=3.12

function section(len:number){
 // Cross-section with a rounded roof and slightly tucked-in sides, extruded along x.
 const s=new T.Shape(),w=.82,low=.62,top=trainRoof,r=.36
 s.moveTo(-w+.06,low);s.lineTo(w-.06,low);s.quadraticCurveTo(w,low,w,low+.12)
 s.lineTo(w,top-r);s.quadraticCurveTo(w,top,w-r,top);s.lineTo(-w+r,top);s.quadraticCurveTo(-w,top,-w,top-r)
 s.lineTo(-w,low+.12);s.quadraticCurveTo(-w,low,-w+.06,low)
 const g=new T.ExtrudeGeometry(s,{depth:len,bevelEnabled:false,curveSegments:6})
 g.rotateY(PI/2);g.translate(-len/2,0,0)
 return g
}
function nose(){
 // A half-ellipsoid cap sized to the body section, the cab glass on its upper face.
 const g=new T.SphereGeometry(1,20,12,0,PI,0,PI);g.rotateY(PI/2)
 return g
}
function bogie(k:Kit,x:number){
 k.box(skirt,x,.36,0,1.9,.16,1.3)
 for(const s of [-1,1]){
  k.box(ink,x,.32,s*.66,2.1,.26,.08)
  for(const a of [-.62,.62]){
   k.cyl(0x55616b,x+a,.3,s*.68,.3,.1,14,1,0,PI/2)
   k.cyl(0xc9d3d7,x+a,.3,s*.74,.1,.04,8,1,0,PI/2)
  }
  k.cyl(0xd9a24a,x,.5,s*.62,.09,.22,8)
  k.box(0x6b7782,x,.52,s*.62,.5,.06,.12)
 }
}
function sideDetail(k:Kit,x:number,len:number,lead:boolean,open=false){
 for(const s of [-1,1]){
  const z=s*.83
  // Livery: a wide teal band through the windows and a thin sun-yellow line.
  k.box(band,x,1.2,z,len-.1,.16,.02)
  k.box(band2,x,1.05,z,len-.1,.06,.02)
  const doors=[-len*.3,len*.3]
  for(const d of doors){
   k.box(0xdfe4e1,x+d,1.45,z,.98,1.72,.025)
   for(const q of [-.235,.235])k.box(glass,x+d+q,1.75,s*.845,.36,.7,.02)
   k.box(ink,x+d,1.45,s*.846,.02,1.62,.02)
   k.box(0xffd36a,x+d,2.38-.07,s*.84,.5,.04,.03)
  }
  for(let i=-1;i<=1;i++){
   const wx=x+i*len*.15
   if(lead&&i===1||open&&s>0)continue
   k.box(0xdfe4e1,wx,1.72,z,.86,.66,.025)
   k.box(glass,wx,1.72,s*.846,.76,.56,.02)
  }
  k.box(skirt,x,.7,s*.81,len-.2,.14,.03)
 }
 // Roof: two air-conditioning pods with grilles and a rain gutter line.
 for(const a of [-len*.22,len*.22]){
  k.box(0xd6dcd8,x+a,trainRoof+.1,0,1.2,.2,.9)
  for(let i=0;i<4;i++)k.box(steel,x+a-.42+i*.28,trainRoof+.21,0,.04,.02,.7)
 }
 for(const s of [-1,1])k.box(0xcfd6d2,x,trainRoof-.2,s*.8,len-.1,.04,.05)
}
function pantograph(k:Kit,x:number){
 // Single-arm pantograph: base frame on insulators, a lower arm rising to the
 // knee, the upper arm folding back to a head whose carbon strip meets the wire.
 const roof=trainRoof,base=roof+.2
 k.box(ink,x,base,0,.9,.06,.7)
 for(const s of [-1,1])for(const q of [-1,1])k.cyl(0xe7e1d0,x+q*.35,roof+.09,s*.25,.05,.16,8)
 const bar=(ax:number,ay:number,bx:number,by:number,t:number)=>{
  const len=Math.hypot(bx-ax,by-ay)
  k.box(steel,(ax+bx)/2,(ay+by)/2,0,len,t,t,0,0,Math.atan2(by-ay,bx-ax))
 }
 const hinge=[x-.4,base+.03] as const,knee=[x+.32,roof+.62] as const,head=[x-.04,panTop-.07] as const
 for(const s of [-.18,.18]){k.box(steel,hinge[0],hinge[1],s,.08,.08,.08);}
 bar(hinge[0],hinge[1],knee[0],knee[1],.06)
 bar(knee[0],knee[1],head[0],head[1],.045)
 bar(x-.2,base+.03,knee[0]-.1,knee[1]-.05,.025)
 k.box(ink,head[0],head[1]+.01,0,.1,.05,1.3)
 k.box(0x2b2b2b,head[0],panTop-.015,0,.06,.03,1.05)
 for(const s of [-1,1])k.box(ink,head[0],head[1]-.04,s*.68,.06,.05,.12,0,s*.5)
}
function gangway(k:Kit,x:number){
 k.box(0x3a4651,x,1.5,0,carGap+.1,1.7,1.3)
 for(let i=0;i<4;i++)k.box(0x56636e,x-carGap/2+.08+i*.12,1.5,0,.03,1.75,1.36)
 k.box(ink,x,.62,0,carGap+.4,.12,.18)
 k.box(0x55616b,x,.62,0,.16,.2,.26)
}
function cab(k:Kit,root:T.Object3D,x:number,dir:1|-1,lit:boolean){
 const n=nose()
 k.geo(n,body,x+dir*0,1.5,0,1.15*dir,.9,.82)
 // Wrap-around windscreen, wipers, headlights or tail lights and a skirt plough.
 k.geo(n,glass,x+dir*.32,1.78,0,.78*dir,.5,.66)
 k.box(ink,x+dir*.95,1.78,.18,.02,.34,.03,0,0,dir*.5)
 for(const s of [-1,1]){
  k.ball(lit?0xfff1c2:0xff5a4e,x+dir*.98,1.12,s*.5,.08,.06,.12,8)
  k.box(band,x+dir*.7,1.2,s*.62,.6,.16,.18,s*dir*.5)
 }
 k.box(skirt,x+dir*.72,.72,0,.5,.3,1.4)
 k.box(0x4c5964,x+dir*1.02,.55,0,.12,.24,1.2,0,0,dir*.4)
 k.box(ink,x+dir*1.12,.68,0,.3,.12,.18)
 // Destination board above the screen.
 const board=new T.Mesh(new T.PlaneGeometry(.78,.2),new T.MeshBasicMaterial({map:signTexture('미래도시','#1d2833','#ffcf6a'),toneMapped:false}))
 board.position.set(x+dir*.92,2.12,0);board.rotation.set(0,dir*PI/2,0);board.rotateX(-.55);root.add(board)
}

// A car whose +z side opens into one wide panorama window: lower wall and
// roof from the same rounded section, the band between them glazed with clear
// glass, and a lit interior (floor, ceiling, seats, far wall) behind it.
const sill=1.42,lintel=2.04,bay=1.2
function wallBand(lo:number,hi:number){
 const s=new T.Shape(),w=.82,low=.62,top=trainRoof,r=.36
 if(lo<=low){
  s.moveTo(-w+.06,low);s.lineTo(w-.06,low);s.quadraticCurveTo(w,low,w,low+.12);s.lineTo(w,hi);s.lineTo(-w,hi);s.lineTo(-w,low+.12);s.quadraticCurveTo(-w,low,-w+.06,low)
 }else{
  s.moveTo(-w,lo);s.lineTo(w,lo);s.lineTo(w,top-r);s.quadraticCurveTo(w,top,w-r,top);s.lineTo(-w+r,top);s.quadraticCurveTo(-w,top,-w,top-r);s.lineTo(-w,lo)
 }
 const g=new T.ExtrudeGeometry(s,{depth:carLength,bevelEnabled:false,curveSegments:6})
 g.rotateY(PI/2);g.translate(-carLength/2,0,0)
 return g
}
function cabin(k:Kit,root:T.Group,x:number){
 k.geo(wallBand(0,sill),body,x,0,0);k.geo(wallBand(lintel,0),body,x,0,0)
 // Far wall, piers either side of the panorama, mullions and a slim frame.
 k.box(body,x,(sill+lintel)/2,-.81,carLength,lintel-sill,.04)
 for(const s of [-1,1])k.box(body,x+s*(bay+carLength/2)/2,(sill+lintel)/2,.81,carLength/2-bay,lintel-sill,.04)
 for(const q of [-.4,.4])k.box(0xdfe4e1,x+q,(sill+lintel)/2,.83,.05,lintel-sill,.03)
 for(const y of [sill,lintel])k.box(0xdfe4e1,x,y,.83,bay*2+.06,.05,.03)
 // Inside: warm floor, cream ceiling with a light strip, rows of red seats.
 k.box(0x9b6b4f,x,.8,0,carLength-.1,.06,1.56)
 k.box(0xfff3dc,x,lintel+.14,0,carLength-.1,.05,1.56)
 k.box(0xfff8d8,x,lintel+.11,0,carLength-.5,.03,.18)
 k.box(0xe8dccb,x,(sill+lintel)/2,-.78,carLength-.1,lintel-sill+.4,.02)
 for(let i=-2;i<=2;i++)for(const s of [-1,1]){
  k.box(0xc4664f,x+i*.95,1.05,s*.45,.5,.12,.56)
  k.box(0xc4664f,x+i*.95-.22,1.4,s*.45,.1,.62,.56)
  k.box(0xd9c7a4,x+i*.95-.22,1.74,s*.45,.12,.08,.4)
 }
 const glass=new T.Mesh(new T.PlaneGeometry(bay*2,lintel-sill),new T.MeshStandardMaterial({color:0xd8f2f6,roughness:.05,metalness:.1,transparent:true,opacity:.22,depthWrite:false}))
 glass.position.set(x,(sill+lintel)/2,.845);glass.name='city-train-panorama';root.add(glass)
 const seat=new T.Group();seat.name='city-train-seat';seat.position.set(x+.1,.8,.42);root.add(seat)
 return seat
}

export function cityTrain(cars=3,open=-1){
 const root=new T.Group();root.name='city-train'
 const k=kit(),shell=section(carLength)
 const span=carLength+carGap
 for(let c=0;c<cars;c++){
  const x=-c*span,lead=c===0,tail=c===cars-1
  if(c===open)root.userData.seat=cabin(k,root,x)
  else k.geo(shell,body,x,0,0)
  sideDetail(k,x,carLength,lead||tail,c===open)
  bogie(k,x-carLength*.33);bogie(k,x+carLength*.33)
  if(c===1||cars===1)pantograph(k,x)
  if(!tail)gangway(k,x-carLength/2-carGap/2)
  if(lead)cab(k,root,x+carLength/2,1,true)
  if(tail)cab(k,root,x-carLength/2,-1,false)
 }
 root.add(k.mesh('city-train-body',new T.MeshStandardMaterial({vertexColors:true,roughness:.42,metalness:.08})))
 return root
}
export const trainLength=(cars=3)=>cars*carLength+(cars-1)*carGap+2.3

// Street cars: a body with hood and boot, a glazed cabin, wheels with hubs,
// lights at both ends; the yellow one is a taxi with a roof sign.
export function cityCar(color:number,taxi=false){
 const k=kit()
 k.box(color,0,.42,0,1.24,.46,2.3)
 k.box(color,0,.62,.78,1.18,.16,.7,0,-.12)
 k.box(color,0,.9,-.18,1.08,.44,1.2)
 k.box(glass,0,.92,-.18,1.1,.3,1.04)
 k.box(glass,0,.9,.44,1,.34,.06,0,-.5)
 k.box(glass,0,.92,-.8,1,.3,.06,0,.4)
 k.box(color,0,1.13,-.18,1.06,.04,1.18)
 for(const s of [-1,1])for(const z of [-.72,.72]){k.cyl(0x26323c,s*.6,.27,z,.26,.16,12,1,0,0,PI/2);k.cyl(0xc9d3d7,s*.69,.27,z,.12,.02,8,1,0,0,PI/2)}
 for(const s of [-1,1]){k.box(0xfff1c2,s*.4,.5,1.16,.26,.12,.04);k.box(0xe8585a,s*.42,.5,-1.16,.24,.1,.04)}
 for(const z of [-1.17,1.17])k.box(0xd6dcd8,0,.28,z,1.26,.14,.08)
 if(taxi){k.box(0xfff4e2,0,1.24,-.18,.5,.16,.26);k.box(0x26323c,0,1.24,-.04,.4,.06,.01)}
 return k.mesh('city-car',new T.MeshStandardMaterial({vertexColors:true,roughness:.4,metalness:.1}))
}
