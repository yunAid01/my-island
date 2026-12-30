import * as T from 'three'
import {kit,type Kit} from './city-kit.ts'
import {finish,made,type Made} from './city-finish.ts'
import {cityRoads,cityPlaza} from '../../world/city/city-district.ts'
import {masts,signPosts,streetlights,walkPosts} from '../../world/city/city-props.ts'
import {signalAt,walkAt,stopLineAt,laneOf,type Junction,type SignalGroup} from '../../world/city/city-traffic.ts'
import {PI,sin,cos,white,kerb,pole,reach,lineY,cut} from './streets/paint.ts'
import {roadway} from './streets/road.ts'
import {Lenses,carHead,walkHead,streetlight,lamps} from './streets/lamps.ts'
import {SignFaces,postSign} from './streets/signs.ts'

// Zebra crossing: bars 45 cm wide, 45 cm apart, running with the traffic.
function zebra(k:Kit,alongX:boolean,at:number,centre:number,half:number,len=4){
 for(let u=-half+.4;u+.45<=half-.25;u+=.9){
  if(alongX)k.box(white,at,.056,centre+u+.225,len,.007,.45);else k.box(white,centre+u+.225,.056,at,.45,.007,len)
 }
}
// Road arrows in (forward, left) coordinates, laid flat.
const arrowShapes={
 straight:[[0,.08],[2.5,.08],[2.5,.3],[3.6,0],[2.5,-.3],[2.5,-.08],[0,-.08]],
 right:[[0,.08],[2.31,.08],[2.31,-.66],[2.62,-.66],[2.23,-1.2],[1.84,-.66],[2.15,-.66],[2.15,-.08],[0,-.08]]
} as const
function arrow(k:Kit,kind:'straight'|'right'|'left',x:number,z:number,yaw:number){
 const pts=kind==='straight'?arrowShapes.straight:arrowShapes.right
 const s=new T.Shape(pts.map(([u,v])=>new T.Vector2(u,kind==='left'?-v:v)))
 const g=new T.ShapeGeometry(s);g.rotateX(-PI/2)
 k.geo(g,white,x,lineY+.002,z,1,1,1,yaw-PI/2)
}
// Signal lenses: one mesh; each lens knows its signal group and colour slot.
// state per group: car 0 red / 1 yellow / 2 green; walk 0 stop / 2 walk / 3 dark.
const groups:[Junction,SignalGroup,'car'|'walk'][]=[['avenue','main','car'],['avenue','side','car'],['street','main','car'],['street','side','car'],['avenue','main','walk'],['avenue','side','walk'],['street','main','walk'],['street','side','walk']]
const gid=(j:Junction,g:SignalGroup,kind:'car'|'walk')=>groups.findIndex(([a,b,c])=>a===j&&b===g&&c===kind)
// Pole with a mast arm reaching `arm` metres out along `armYaw`; the head hangs at its tip.
function mast(k:Kit,L:Lenses,x:number,z:number,armYaw:number,arm:number,faceYaw:number,sig:number){
 k.box(0xb9b3a7,x,.18,z,.6,.36,.6)
 k.cyl(pole,x,3.2,z,.15,6.1,12,.7)
 const ax=sin(armYaw),az=cos(armYaw),top=5.9
 k.box(pole,x+ax*arm/2,top,z+az*arm/2,.12,.14,arm,armYaw)
 k.box(pole,x+ax*arm*.25,top-.45,z+az*arm*.25,.05,.05,arm*.55,armYaw,-.32)
 carHead(k,L,x+ax*(arm-.2),top-.42,z+az*(arm-.2),faceYaw,sig)
}
function walkPost(k:Kit,L:Lenses,x:number,z:number,faceYaw:number,sig:number){
 k.cyl(pole,x,1.5,z,.06,3,8);k.box(0xb9b3a7,x,.16,z,.3,.12,.3)
 walkHead(k,L,x+sin(faceYaw)*.14,2.55,z+cos(faceYaw)*.14,faceYaw,sig)
 // Push button for the crossing.
 k.box(0xf0c23a,x+sin(faceYaw)*.08,1.1,z+cos(faceYaw)*.08,.14,.22,.1,faceYaw)
}
export function cityStreets(k:Kit,root:T.Object3D){
 const {avenue,street,spine,half}=cityRoads,sh=2
 // Carriageways. The spine is a T at the avenue and a crossroads at the street.
 roadway(k,{alongX:true,centre:avenue,a:-reach,b:reach,half,double:true,marks:[[stopLineAt.eastAvenue,stopLineAt.westAvenue],[-16.2,-11.8]],openings:[[1,[spine-half,spine+half]]]})
 roadway(k,{alongX:true,centre:street,a:-reach,b:reach,half:sh,double:false,marks:[[stopLineAt.eastStreet,8.2],[21.8,26.2]],openings:[[-1,[spine-half,spine+half]],[1,[spine-half,spine+half]]]})
 roadway(k,{alongX:false,centre:spine,a:avenue+half,b:street-sh,half,double:true,marks:[[avenue+half,stopLineAt.northSpine],[stopLineAt.southSpine,street-sh]],openings:[]})
 roadway(k,{alongX:false,centre:spine,a:street+sh,b:38.4,half,double:true,marks:[[street+sh,20.8]],openings:[]})
 k.box(kerb,spine,.075,38.5,half*2+.5,.15,.25)
 // Crossings, stop lines and arrows (stop lines from the traffic rules).
 for(const x of [-6,6,-14])zebra(k,true,x,avenue,half)
 zebra(k,false,-13,spine,half)
 for(const x of [-5.5,5.5,24])zebra(k,true,x,street,sh)
 for(const z of [9.5,18.6])zebra(k,false,z,spine,half)
 const stop=(x:number,z:number,w:number,d:number)=>k.box(white,x,.057,z,w,.008,d)
 stop(stopLineAt.eastAvenue,avenue+half/2,.45,half);stop(stopLineAt.westAvenue,avenue-half/2,.45,half)
 stop(spine+half/2,stopLineAt.northSpine,half,.45);stop(spine-half/2,stopLineAt.southSpine,half,.45)
 stop(stopLineAt.eastStreet,street,.45,sh*2);stop(-stopLineAt.eastStreet,street,.45,sh*2)
 arrow(k,'straight',-20,laneOf('avenue',1),PI/2);arrow(k,'right',-20,laneOf('avenue',1),PI/2)
 arrow(k,'straight',20,laneOf('avenue',-1),-PI/2)
 arrow(k,'left',laneOf('spine',-1),-3,PI);arrow(k,'right',laneOf('spine',-1),-3,PI)
 arrow(k,'left',laneOf('spine',1),1,0)
 arrow(k,'straight',-16,street,PI/2);arrow(k,'left',-16,street,PI/2)
 // Raised sidewalks (block paving) with tactile strips where crossings land.
 const walk:[number,number,number,number][]=[]
 const pave=(x0:number,x1:number,z0:number,z1:number)=>{if(x1>x0&&z1>z0)walk.push([x0,x1,z0,z1])}
 const plazaHalf=cityPlaza.w/2
 for(const [p,q] of cut(-reach,reach,[[-plazaHalf,plazaHalf]]))pave(p,q,avenue-half-2.2,avenue-half-.25)
 pave(-plazaHalf,plazaHalf,avenue-half-.95,avenue-half-.25)
 for(const [p,q] of cut(-reach,reach,[[spine-half-.25,spine+half+.25]])){pave(p,q,avenue+half+.25,avenue+half+2.4);pave(p,q,street-sh-2.1,street-sh-.25);pave(p,q,street+sh+.25,street+sh+2.1)}
 for(const s of [-1,1]){pave(...(s<0?[spine-half-2.1,spine-half-.25]:[spine+half+.25,spine+half+2.1]) as [number,number],avenue+half+2.4,street-sh-.25);pave(...(s<0?[spine-half-2.1,spine-half-.25]:[spine+half+.25,spine+half+2.1]) as [number,number],street+sh+.25,38.6)}
 const S=new SignFaces(),L=new Lenses()
 {
  const pave=kit(),slab=(x0:number,x1:number,z0:number,z1:number,c:number,top=.125,kind:Made=made.pavers)=>pave.as(kind).box(c,(x0+x1)/2,top/2,(z0+z1)/2,x1-x0,top,z1-z0)
  for(const [x0,x1,z0,z1] of walk)slab(x0,x1,z0,z1,0xd2c5b2)
  // Tactile strips: 60 cm of yellow dots at each crossing landing.
  const tactile=(x:number,z:number,w:number,d:number)=>slab(x-w/2,x+w/2,z-d/2,z+d/2,0xe7bf3d,.135,made.tactile)
  for(const x of [-6,6,-14]){tactile(x,avenue-half-.6,3.2,.6);tactile(x,avenue+half+.6,3.2,.6)}
  for(const x of [-5.5,5.5,24]){tactile(x,street-sh-.6,3.2,.6);tactile(x,street+sh+.6,3.2,.6)}
  for(const z of [-13,9.5,18.6])for(const s of [-1,1])tactile(spine+s*(half+.6),z,.6,3.2)
  const mesh=pave.mesh('city-sidewalk-blocks',finish(new T.MeshStandardMaterial({vertexColors:true,roughness:.88}),false));mesh.castShadow=false;root.add(mesh)
 }
 // Signals: far-side mast arms over each approach, a walk light at both ends of every signalled crossing.
 // Arm lengths put each head over the middle of the lane it controls.
 mast(k,L,...masts.east,PI,avenue+half+.9-laneOf('avenue',1)+.2,-PI/2,gid('avenue','main','car'))
 mast(k,L,...masts.west,0,laneOf('avenue',-1)-(avenue-half-.9)+.2,PI/2,gid('avenue','main','car'))
 mast(k,L,...masts.north,-PI/2,spine+half+1.2-laneOf('spine',-1)+.2,0,gid('avenue','side','car'))
 mast(k,L,...masts.street,PI,sh+.9+.2,-PI/2,gid('street','main','car'))
 mast(k,L,...masts.south,PI/2,laneOf('spine',1)-(spine-half-1.1)+.2,PI,gid('street','side','car'))
 for(const [x,z,yaw,junction,group] of walkPosts)walkPost(k,L,x,z,yaw,gid(junction,group,'walk'))
 // Mast-arm guide signs and plates.
 const gantry=(x:number,z:number,armYaw:number,arm:number,faceYaw:number,name:string)=>{
  k.cyl(pole,x,3.4,z,.17,6.8,12,.75);k.box(0xb9b3a7,x,.2,z,.7,.4,.7)
  const ax=sin(armYaw),az=cos(armYaw)
  k.box(pole,x+ax*arm/2,6.3,z+az*arm/2,.16,.16,arm,armYaw)
  const cx=x+ax*(arm-1.6),cz=z+az*(arm-1.6),h=S.add(name,cx+sin(faceYaw)*.08,5.55,cz+cos(faceYaw)*.08,4,faceYaw)
  k.box(0x9aa2a8,cx+sin(faceYaw)*.03,5.55,cz+cos(faceYaw)*.03,4.06,h+.06,.05,faceYaw)
  for(const q of [-1,1])k.box(pole,cx+cos(faceYaw)*q*1.2,6.0,cz-sin(faceYaw)*q*1.2,.06,.5,.06,faceYaw)
 }
 gantry(...masts.guideEast,PI,half+.9-.3,-PI/2,'guideEast')
 gantry(...masts.guideNorth,-PI/2,half+.6-1.5+1.6,0,'guideNorth')
 for(const [x,z,yaw,stack,top] of signPosts)postSign(k,S,x,z,yaw,stack,top)
 for(const [x,z,yaw] of streetlights)streetlight(k,x,z,yaw)
 root.add(S.mesh())
 lamps(root)
 const state={value:groups.map(()=>0)}
 root.add(L.mesh(state))
 return {tick(t:number){
  groups.forEach(([j,g,kind],i)=>{
   if(kind==='car'){const s=signalAt(t,j,g);state.value[i]=s==='red'?0:s==='yellow'?1:2}
   else{const w=walkAt(t,j,g);state.value[i]=w==='stop'?0:w==='walk'||t%1<.5?2:3}
  })
 }}
}
