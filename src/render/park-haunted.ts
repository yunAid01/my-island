import * as T from 'three'
import {batch,box,group,oval,shape} from './toys.ts'
import {hauntedSite,hauntView,hauntDuration} from '../world/park-haunt.ts'
const slate=0x55516a,stone=0x6a697b,wood=0x4d3a52,purple=0x755d98,gold=0xffc77c,ink=0x211f36
function lantern(p:T.Object3D,x:number,y:number,z:number){
 box(p,wood,x,y+.19,z,.27,.12,.27)
 box(p,gold,x,y,z,.18,.25,.18)
 box(p,wood,x,y-.17,z,.27,.1,.27)
}
function pumpkin(p:T.Object3D,x:number,y:number,z:number){
 for(let k=0;k<6;k++){
  const a=k*Math.PI/3
  oval(p,0xc8793a,x+.105*Math.cos(a),y,z+.105*Math.sin(a),.19,.19,.19)
 }
 box(p,0x678d63,x,y+.2,z,.065,.12,.065)
}
export function hauntedExterior(scene:T.Scene){
 const g=group(scene,hauntedSite.x,0,hauntedSite.z)
 g.name='park-haunted-house'
 box(g,stone,0,.26,0,8.7,.5,9.2)
 box(g,slate,0,2.5,0,7.6,4.4,8.5)
 const roof=shape(g,new T.ConeGeometry(6.08,2.8,4),purple,0,5.84,0)
 roof.rotation.y=Math.PI/4
 for(const side of [-1,1]){
  box(g,wood,side*1.55,1.75,4.28,.28,3.3,.32)
  box(g,0xa9b7d6,side*2.59,2.78,4.3,.79,1.33,.1)
  box(g,wood,side*2.59,2.78,4.39,.09,1.32,.07)
  box(g,wood,side*2.59,2.78,4.39,.79,.08,.07)
  lantern(g,side*1.93,1.8,4.45)
  pumpkin(g,side*2.65,.57,4.65)
 }
 box(g,ink,0,1.65,4.27,2.64,2.8,.16)
 shape(g,new T.CircleGeometry(1.32,20,0,Math.PI),ink,0,2.94,4.36)
 box(g,gold,0,3.94,4.36,2.75,.4,.16)
 for(const x of [-.7,0,.7])oval(g,0xffedc9,x,3.95,4.47,.17,.12,.08)
 batch(g)
 return g
}
function ghost(parent:T.Object3D,x:number,z:number){
 const g=group(parent,x,.9,z)
 const c=0xe3dfef
 oval(g,c,0,0,0,.53,.64,.46)
 for(const s of [-1,1]){
  oval(g,c,s*.46,-.16,0,.25,.16,.22)
  oval(g,ink,s*.17,.14,.42,.062,.09,.028)
 }
 oval(g,purple,0,-.09,.45,.09,.045,.023)
 batch(g)
 return g
}
export function hauntedInterior(){
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(67,1,.07,65)
 scene.background=new T.Color(ink)
 scene.fog=new T.FogExp2(ink,.031)
 scene.add(new T.HemisphereLight(0xb8baf8,0x655777,2.2))
 const sun=new T.DirectionalLight(0xffd7a1,1.35);sun.position.set(-4,7,6);scene.add(sun)
 const g=group(scene);g.name='haunted-corridor'
 box(g,0x53425c,0,-.19,-4,9,.36,29)
 for(let i=0;i<30;i++)for(const side of [-1,1]){
  box(g,i%2?0x5d4d6d:0x635673,side*2,.006,9-i,.95,.025,.98)
  box(g,slate,side*4.05,2.1,9-i,.22,4.3,1.0)
 }
 box(g,ink,0,4.35,-4,8.4,.22,29)
 for(const z of [5,-1,-7,-13]){
  for(const s of [-1,1]){
   box(g,stone,s*2.8,1.75,z,.39,3.5,.62)
   lantern(g,s*2.61,2.16,z+.15)
   box(g,wood,s*3.4,.58,z+1.4,1,.99,1.08)
   pumpkin(g,s*3.4,1.25,z+1.4)
  }
  box(g,stone,0,3.42,z,6,.44,.65)
 }
 // Friendly ghost paintings and moonlit windows between the stone arches.
 for(const z of [2,-4,-10])for(const s of [-1,1]){
  box(g,purple,s*3.92,2.2,z,.12,1.6,1.8)
  const moon=shape(g,new T.CircleGeometry(.52,24),0xf2d8ac,s*3.83,2.38,z)
  moon.rotation.y=-s*Math.PI/2
 }
 box(g,wood,0,1.65,-16.8,8,3.5,.25)
 box(g,0xf3ce94,0,1.3,-16.6,2.15,2.6,.1)
 batch(g)
 const spirits=[ghost(scene,-2.35,2),ghost(scene,2.34,-3.7),ghost(scene,-2.45,-9.1)]
 const bats=Array.from({length:5},(_,i)=>{
  const b=group(scene,i%2?2.1:-2.1,3.12,4-i*3.7)
  oval(b,ink,0,0,0,.11,.17,.12)
  const wings=[-1,1].map(side=>{const w=group(b,side*.08,0,0);oval(w,0x47415b,side*.22,0,0,.30,.08,.16);return w})
  return {b,wings}
 })
 function tick(t:number,renderer:T.WebGLRenderer){
  const [x,y,z]=hauntView(t)
  spirits.forEach((s,i)=>{
   const side=i===1?1:-1
   const near=Math.max(0,1-Math.abs(z-s.position.z)/4)
   s.position.x=side*(2.45-.68*near)
   s.position.y=1.04+.19*Math.sin(t*2+i)
   s.rotation.y=Math.atan2(x-s.position.x,z-s.position.z)
   s.rotation.z=.06*Math.sin(t*2+i)
  })
  bats.forEach(({b,wings},i)=>{b.position.y=3.08+.15*Math.sin(t*1.3+i);wings.forEach((w,j)=>w.rotation.z=(j?1:-1)*.52*Math.sin(t*8+i))})
  camera.position.set(x,y,z)
  camera.lookAt(x+.12*Math.sin(t*.6),y-.13,z-4.3)
  camera.aspect=innerWidth/innerHeight;camera.fov=camera.aspect<.7?74:67
  camera.updateProjectionMatrix();renderer.render(scene,camera)
  return t>=hauntDuration
 }
 return {tick,scene,camera}
}
