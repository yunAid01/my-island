import * as T from 'three'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import {cityWalkers,walkerAt} from '../../world/city/city-walkers.ts'
import {onRoadway} from '../../world/city/city-signals.ts'
import {sweep,v3} from '../draw/sweep.ts'

// 미래도시 passers-by, round and big-headed like everyone on 꾸익섬 and as tall
// as they are (1.6–1.75 m), all drawn by one instanced mesh. Each vertex knows its part (leg or arm, left or right) and the
// vertex shader swings that part about its hip or shoulder, opposite arm
// against leg, from the distance each walker has covered. Each vertex also
// knows its colour slot (skin, top, trousers, hair, shoes), so one mesh
// dresses every walker differently; hair and hats are parts some leave at home.
const {sin,cos,PI}=Math
const Part={body:0,legL:1,legR:2,armL:3,armR:4,long:5,bun:6,cap:7} as const
const Slot={skin:0,top:1,pants:2,hair:3,shoes:4,blush:5,white:6} as const
type Part=typeof Part[keyof typeof Part];type Slot=typeof Slot[keyof typeof Slot]
const hip=.44,shoulder=.86,mid=1.3

function tag(g:T.BufferGeometry,part:Part,slot:Slot|((y:number)=>Slot)){
 g=g.index?g.toNonIndexed():g
 for(const k of Object.keys(g.attributes))if(k!=='position'&&k!=='normal')g.deleteAttribute(k)
 if(!g.getAttribute('normal'))g.computeVertexNormals()
 const n=g.getAttribute('position').count,p=g.getAttribute('position')
 g.setAttribute('part',new T.Float32BufferAttribute(new Float32Array(n).fill(part),1))
 // A whole triangle takes one colour, so hems and collars are clean lines.
 g.setAttribute('slot',new T.Float32BufferAttribute(Float32Array.from({length:n},(_,i)=>{const a=i-i%3;return typeof slot==='function'?slot((p.getY(a)+p.getY(a+1)+p.getY(a+2))/3):slot}),1))
 return g
}
const lathe=(pts:[number,number][],seg=16)=>new T.LatheGeometry(pts.map(([r,y])=>new T.Vector2(r,y)),seg)
const ball=(x:number,y:number,z:number,w:number,h:number,d:number,seg=12)=>new T.SphereGeometry(1,seg,Math.round(seg*.7)).scale(w,h,d).translate(x,y,z)
export function walkerGeometry(){
 const parts:T.BufferGeometry[]=[]
 for(const s of [-1,1]){
  const leg=s<0?Part.legL:Part.legR,arm=s<0?Part.armL:Part.armR
  // Short sturdy legs in rolled trousers, round-toed shoes with a pale sole.
  parts.push(tag(sweep(v3([[s*.1,hip+.05,0],[s*.105,.28,.005],[s*.105,.1,0]]),u=>u<.06?.03+u*1.3:.108-.012*u+(u>.9?.012:0),10,10),leg,Slot.pants))
  parts.push(tag(ball(s*.108,.075,.045,.092,.07,.15),leg,Slot.shoes),tag(ball(s*.108,.03,.045,.1,.03,.158),leg,Slot.white))
  // A soft sleeve with a mitten hand and thumb.
  parts.push(tag(sweep(v3([[s*.2,shoulder,0],[s*.275,.74,.01],[s*.31,.6,.04]]),u=>u<.08?.04+u*.55:.084-.014*u,10,9),arm,Slot.top))
  parts.push(tag(ball(s*.318,.545,.05,.068,.074,.068,10),arm,Slot.skin),tag(ball(s*.27,.565,.1,.026,.034,.026,6),arm,Slot.skin))
 }
 // Pear-shaped jumper over the waistband, a rolled collar, buttons down the front.
 const torso=lathe([[0,hip-.06],[.17,hip-.05],[.222,hip+.04],[.236,.55],[.225,.68],[.2,.8],[.15,.9],[.1,.94],[0,.95]],18);torso.scale(1,1,.8)
 parts.push(tag(torso,Part.body,y=>y<hip+.04?Slot.pants:Slot.top))
 parts.push(tag(new T.TorusGeometry(.112,.035,6,16).rotateX(PI/2).scale(1,1,.9).translate(0,.93,0),Part.body,Slot.white))
 for(const y of [.6,.71])parts.push(tag(ball(0,y,.187,.018,.018,.012,6),Part.body,Slot.white))
 // The head is nearly half of them, as everywhere in 꾸익섬: broad cheeks, a
 // small nose, brows, shining eyes and a blush.
 parts.push(tag(ball(0,mid,0,.36,.335,.325,22),Part.body,Slot.skin))
 for(const e of [-1,1]){
  parts.push(tag(ball(e*.345,mid-.03,-.01,.055,.075,.045,8),Part.body,Slot.skin))
  parts.push(tag(ball(e*.13,mid-.02,.296,.035,.052,.022,10),Part.body,Slot.shoes),tag(ball(e*.13+.012,mid+.002,.316,.011,.015,.006,6),Part.body,Slot.white))
  parts.push(tag(new T.BoxGeometry(.085,.016,.02).rotateZ(-e*.14).rotateY(e*.38).translate(e*.135,mid+.075,.302),Part.body,Slot.hair))
  parts.push(tag(ball(e*.205,mid-.11,.246,.045,.026,.02,8),Part.body,Slot.blush))
 }
 parts.push(tag(ball(0,mid-.06,.325,.026,.02,.022,8),Part.body,Slot.blush))
 parts.push(tag(new T.TorusGeometry(.045,.0085,5,10,PI).rotateZ(PI).translate(0,mid-.118,.313),Part.body,Slot.shoes))
 // Hair: a thick cap, a fringe of three locks; then long hair, a bun or a cap.
 parts.push(tag(new T.SphereGeometry(1,20,12,0,2*PI,0,PI*.52).scale(.395,.4,.365).rotateX(-.3).translate(0,mid+.045,-.028),Part.body,Slot.hair))
 for(const [x,r] of [[-.17,.12],[.02,.13],[.19,.11]] as const)parts.push(tag(ball(x,mid+.2,.235,r,.075,.07,9),Part.body,Slot.hair))
 for(const s of [-1,1])parts.push(tag(ball(s*.27,mid-.2,-.08,.12,.3,.17,10),Part.long,Slot.hair))
 parts.push(tag(ball(0,mid-.19,-.2,.29,.32,.15,12),Part.long,Slot.hair))
 parts.push(tag(ball(0,mid+.27,-.24,.15,.14,.14,10),Part.bun,Slot.hair))
 parts.push(tag(new T.SphereGeometry(1,20,8,0,2*PI,0,PI*.46).scale(.415,.4,.39).translate(0,mid+.05,-.01),Part.cap,Slot.top))
 parts.push(tag(ball(0,mid+.1,.36,.23,.022,.17,12),Part.cap,Slot.top))
 return mergeGeometries(parts,false)!
}

export function cityWalkersView(root:T.Object3D){
 const geo=walkerGeometry(),n=cityWalkers.length
 const pal=(k:'shirt'|'pants'|'hair')=>new T.InstancedBufferAttribute(Float32Array.from(cityWalkers.flatMap(w=>new T.Color(w[k]).toArray())),3)
 const skins=[0xf1c7a5,0xe0ac85,0xc98e68,0xf5d2b8]
 geo.setAttribute('aTop',pal('shirt'));geo.setAttribute('aPants',pal('pants'));geo.setAttribute('aHair',pal('hair'))
 geo.setAttribute('aSkin',new T.InstancedBufferAttribute(Float32Array.from(cityWalkers.flatMap((_,i)=>new T.Color(skins[i%skins.length]).toArray())),3))
 geo.setAttribute('aStyle',new T.InstancedBufferAttribute(Float32Array.from(cityWalkers,(_,i)=>[0,5,7,6,5,0][i%6]!),1))
 const walk=new T.InstancedBufferAttribute(new Float32Array(n*2),2);geo.setAttribute('aWalk',walk)
 const mat=new T.MeshStandardMaterial({roughness:.8})
 mat.onBeforeCompile=sh=>{
  sh.vertexShader=sh.vertexShader.replace('#include <common>',`#include <common>
attribute float part;attribute float slot;attribute vec3 aTop;attribute vec3 aPants;attribute vec3 aHair;attribute vec3 aSkin;attribute float aStyle;attribute vec2 aWalk;
varying vec3 vTint;
mat3 swingX(float a){float c=cos(a),s=sin(a);return mat3(1.,0.,0.,0.,c,s,0.,-s,c);}`)
  .replace('#include <beginnormal_vertex>',`#include <beginnormal_vertex>
float side=part<.5||part>4.5?0.:(part<1.5||part>3.5&&part<4.5?1.:-1.);
float isArm=step(2.5,part)*step(part,4.5);
// Legs swing ±amp, arms against them a little less; the knee bends on the back swing.
float swing=side==0.?0.:side*aWalk.y*sin(aWalk.x)*(isArm>.5?.75:1.);
mat3 R=swingX(swing);
objectNormal=R*objectNormal;`)
  .replace('#include <begin_vertex>',`#include <begin_vertex>
vec3 pivot=vec3(0.,isArm>.5?${shoulder.toFixed(2)}:${hip.toFixed(2)},0.);
if(part>4.5&&abs(part-aStyle)>.5)transformed=vec3(0.,1.3,0.);
if(abs(side)>.5)transformed=pivot+R*(transformed-pivot);
transformed.y+=.018*aWalk.y*abs(cos(aWalk.x));
vTint=slot<.5?aSkin:slot<1.5?aTop:slot<2.5?aPants:slot<3.5?aHair:slot<4.5?vec3(.05,.035,.03):slot<5.5?aSkin*vec3(1.,.6,.56):vec3(.95,.91,.82);`)
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vTint;')
   .replace('vec4 diffuseColor = vec4( diffuse, opacity );','vec4 diffuseColor = vec4( diffuse*vTint, opacity );')
 }
 mat.customProgramCacheKey=()=>'city-walkers'
 const mesh=new T.InstancedMesh(geo,mat,n);mesh.name='city-walkers';mesh.frustumCulled=false;mesh.receiveShadow=true;root.add(mesh)
 // Soft contact shadow under each walker.
 const shadeGeo=new T.CircleGeometry(.36,16);shadeGeo.rotateX(-PI/2)
 const shade=new T.InstancedMesh(shadeGeo,new T.MeshBasicMaterial({color:0x2c2620,transparent:true,opacity:.22,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3}),n)
 shade.name='city-walker-shade';shade.frustumCulled=false;root.add(shade)
 const m=new T.Matrix4(),q=new T.Quaternion(),up=new T.Vector3(0,1,0),p=new T.Vector3(),s=new T.Vector3()
 const amp=new Float32Array(n),yaw=new Float32Array(n)
 let last=0
 function tick(t:number){
  const dt=Math.min(.1,Math.max(0,t-last));last=t
  cityWalkers.forEach((w,i)=>{
   const st=walkerAt(t,i)
   // Strides of ~0.7 m; the swing fades in and out as they start and stop.
   amp[i]=amp[i]!+((st.moving?.62:0)-amp[i]!)*(1-Math.exp(-dt*6))
   let d=st.yaw-yaw[i]!;d=Math.atan2(sin(d),cos(d));yaw[i]=yaw[i]!+d*(1-Math.exp(-dt*10))
   walk.setXY(i,st.stride/.7*PI,amp[i]!)
   const y=onRoadway(st.x,st.z)?0:.125
   m.compose(p.set(st.x,y,st.z),q.setFromAxisAngle(up,yaw[i]!),s.setScalar(.95*w.height));mesh.setMatrixAt(i,m)
   m.compose(p.set(st.x,y+.006,st.z),q.identity(),s.setScalar(1));shade.setMatrixAt(i,m)
  })
  walk.needsUpdate=true;mesh.instanceMatrix.needsUpdate=true;shade.instanceMatrix.needsUpdate=true
 }
 tick(0)
 return {mesh,tick}
}
