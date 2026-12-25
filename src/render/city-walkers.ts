import * as T from 'three'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import {cityWalkers,walkerAt} from '../world/city-walkers.ts'
import {onRoadway} from '../world/city-signals.ts'
import {sweep,v3} from './sweep.ts'

// 미래도시 passers-by at adult scale (1.6–1.75 m), all drawn by one instanced
// mesh. Each vertex knows its part (leg or arm, left or right) and the
// vertex shader swings that part about its hip or shoulder, opposite arm
// against leg, from the distance each walker has covered. Each vertex also
// knows its colour slot (skin, top, trousers, hair, shoes), so one mesh
// dresses every walker differently.
const {sin,cos,PI}=Math
const Part={body:0,legL:1,legR:2,armL:3,armR:4} as const
const Slot={skin:0,top:1,pants:2,hair:3,shoes:4} as const
type Part=typeof Part[keyof typeof Part];type Slot=typeof Slot[keyof typeof Slot]
const hip=.88,shoulder=1.4

function tag(g:T.BufferGeometry,part:Part,slot:Slot|((y:number)=>Slot)){
 g=g.index?g.toNonIndexed():g
 for(const k of Object.keys(g.attributes))if(k!=='position'&&k!=='normal')g.deleteAttribute(k)
 if(!g.getAttribute('normal'))g.computeVertexNormals()
 const n=g.getAttribute('position').count,p=g.getAttribute('position')
 g.setAttribute('part',new T.Float32BufferAttribute(new Float32Array(n).fill(part),1))
 g.setAttribute('slot',new T.Float32BufferAttribute(Float32Array.from({length:n},(_,i)=>typeof slot==='function'?slot(p.getY(i)):slot),1))
 return g
}
const lathe=(pts:[number,number][],seg=12)=>new T.LatheGeometry(pts.map(([r,y])=>new T.Vector2(r,y)),seg)
export function walkerGeometry(){
 const parts:T.BufferGeometry[]=[]
 for(const s of [-1,1]){
  // Leg from the hip to the ankle: full thigh, knee, calf, slim ankle.
  const leg=sweep(v3([[s*.095,hip+.04,0],[s*.1,.6,.01],[s*.095,.45,.015],[s*.09,.25,-.005],[s*.085,.07,-.01]]),
   u=>u<.04?.02+u*1.6:.085-.04*u+.01*sin(PI*u*2),16,9)
  parts.push(tag(leg,s<0?Part.legL:Part.legR,Slot.pants))
  const shoe=new T.BoxGeometry(.1,.08,.25,1,1,1);shoe.translate(s*.085,.04,.04)
  parts.push(tag(shoe,s<0?Part.legL:Part.legR,Slot.shoes))
  // Arm from the shoulder to the hand: sleeve to just above the elbow, then skin.
  const arm=sweep(v3([[s*.215,shoulder,0],[s*.235,1.2,-.01],[s*.24,1.03,.01],[s*.235,.86,.04],[s*.23,.76,.05]]),
   u=>u<.05?.03+u*.6:u<.9?.058-.022*u:.05*Math.sqrt(Math.max(0,(1-u)/.1))+.005,16,8)
  parts.push(tag(arm,s<0?Part.armL:Part.armR,y=>y>1.16?Slot.top:Slot.skin))
 }
 // Hips and torso as one skin: waistband, waist, chest, shoulders, neck.
 const torso=lathe([[0,hip-.06],[.15,hip-.05],[.165,hip+.06],[.15,1.05],[.165,1.22],[.2,1.36],[.17,1.43],[.06,1.46],[.05,1.52],[0,1.52]],14)
 torso.scale(1,1,.68)
 parts.push(tag(torso,Part.body,y=>y<hip+.05?Slot.pants:y>1.45?Slot.skin:Slot.top))
 const head=lathe([[0,1.5],[.06,1.51],[.095,1.56],[.105,1.62],[.1,1.68],[.075,1.73],[0,1.75]],12)
 head.scale(.92,1,1);parts.push(tag(head,Part.body,Slot.skin))
 // Hair: a cap over the crown and down the back of the head.
 const hair=new T.SphereGeometry(.112,12,8,0,2*PI,0,PI*.55);hair.scale(.95,.95,1);hair.translate(0,1.645,-.012)
 parts.push(tag(hair,Part.body,Slot.hair))
 for(const e of [-1,1]){const eye=new T.BoxGeometry(.022,.03,.02);eye.translate(e*.038,1.64,.094);parts.push(tag(eye,Part.body,Slot.shoes))}
 const nose=new T.BoxGeometry(.03,.04,.03);nose.translate(0,1.615,.1);parts.push(tag(nose,Part.body,Slot.skin))
 return mergeGeometries(parts,false)!
}

export function cityWalkersView(root:T.Object3D){
 const geo=walkerGeometry(),n=cityWalkers.length
 const pal=(k:'shirt'|'pants'|'hair')=>new T.InstancedBufferAttribute(Float32Array.from(cityWalkers.flatMap(w=>new T.Color(w[k]).toArray())),3)
 const skins=[0xf1c7a5,0xe0ac85,0xc98e68,0xf5d2b8]
 geo.setAttribute('aTop',pal('shirt'));geo.setAttribute('aPants',pal('pants'));geo.setAttribute('aHair',pal('hair'))
 geo.setAttribute('aSkin',new T.InstancedBufferAttribute(Float32Array.from(cityWalkers.flatMap((_,i)=>new T.Color(skins[i%skins.length]).toArray())),3))
 const walk=new T.InstancedBufferAttribute(new Float32Array(n*2),2);geo.setAttribute('aWalk',walk)
 const mat=new T.MeshStandardMaterial({roughness:.8})
 mat.onBeforeCompile=sh=>{
  sh.vertexShader=sh.vertexShader.replace('#include <common>',`#include <common>
attribute float part;attribute float slot;attribute vec3 aTop;attribute vec3 aPants;attribute vec3 aHair;attribute vec3 aSkin;attribute vec2 aWalk;
varying vec3 vTint;
mat3 swingX(float a){float c=cos(a),s=sin(a);return mat3(1.,0.,0.,0.,c,s,0.,-s,c);}`)
  .replace('#include <beginnormal_vertex>',`#include <beginnormal_vertex>
float side=part<.5?0.:(part<1.5||part>3.5&&part<4.5?1.:-1.);
float isArm=step(2.5,part);
// Legs swing ±amp, arms against them a little less; the knee bends on the back swing.
float swing=part<.5?0.:side*aWalk.y*sin(aWalk.x)*(isArm>.5?.75:1.);
mat3 R=swingX(swing);
objectNormal=R*objectNormal;`)
  .replace('#include <begin_vertex>',`#include <begin_vertex>
vec3 pivot=vec3(0.,isArm>.5?${shoulder.toFixed(2)}:${hip.toFixed(2)},0.);
if(part>.5)transformed=pivot+R*(transformed-pivot);
transformed.y+=.018*aWalk.y*abs(cos(aWalk.x));
vTint=slot<.5?aSkin:slot<1.5?aTop:slot<2.5?aPants:slot<3.5?aHair:vec3(.16,.15,.15);`)
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vTint;')
   .replace('vec4 diffuseColor = vec4( diffuse, opacity );','vec4 diffuseColor = vec4( diffuse*vTint, opacity );')
 }
 mat.customProgramCacheKey=()=>'city-walkers'
 const mesh=new T.InstancedMesh(geo,mat,n);mesh.name='city-walkers';mesh.frustumCulled=false;root.add(mesh)
 // Soft contact shadow under each walker.
 const shadeGeo=new T.CircleGeometry(.32,14);shadeGeo.rotateX(-PI/2)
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
   amp[i]=amp[i]!+((st.moving?.42:0)-amp[i]!)*(1-Math.exp(-dt*6))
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
