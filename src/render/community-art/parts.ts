import * as T from 'three'
import {shape,group} from '../pets/toys.ts'
import {bakePaint} from '../parts/bake-paint.ts'
export {T,group}
export const cream=0xffefd4,wood=0xa96e48,dark=0x674c43,blue=0x6c9da6,sage=0x8ba477,soil=0xcfad85,stone=0xaeb7ad,brick=0xc88068,gold=0xf1c26d
const cube=new T.BoxGeometry(1,1,1),tube=new T.CylinderGeometry(1,1,1,12),sphere=new T.SphereGeometry(1,16,8)
const paint=new T.MeshStandardMaterial({vertexColors:true,roughness:.82})
export const b=(g:T.Object3D,c:number,x:number,y:number,z:number,w:number,h:number,d:number)=>shape(g,cube,c,x,y,z,w,h,d)
export const cyl=(g:T.Object3D,c:number,x:number,y:number,z:number,r:number,h:number)=>shape(g,tube,c,x,y,z,r,h,r)
export const orb=(g:T.Object3D,c:number,x:number,y:number,z:number,w:number,h=w,d=w)=>shape(g,sphere,c,x,y,z,w,h,d)
export type V=[number,number,number]
export function beam(g:T.Object3D,c:number,a:V,e:V,r=.06){
 const v=new T.Vector3(...e).sub(new T.Vector3(...a)),m=new T.Vector3(...a).addScaledVector(v,.5)
 const o=b(g,c,m.x,m.y,m.z,r,v.length(),r)
 o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());return o
}
export function bake(g:T.Group){
 g.updateMatrixWorld(true);const m=new T.Mesh(bakePaint(g),paint);m.castShadow=m.receiveShadow=true;return m
}
export function ground(g:T.Group,c=0xb1c58d,w=5.8,d=5.8){
 b(g,soil,0,.12,0,w,.24,d);b(g,c,0,.265,0,w-.07,.05,d-.07)
}
export function deck(g:T.Group,x=0,z=0,w=5,d=4,y=.38){
 b(g,dark,x,y-.05,z,w,.18,d)
 const n=Math.ceil(d/.27)
 for(let i=0;i<n;i++)b(g,i%3===0?0xc58b5f:0xd2a077,x,y+.061,z-d/2+(i+.5)*d/n,w,.08,d/n-.018)
}
export function fence(g:T.Group,x1:number,z1:number,x2:number,z2:number,y=.4){
 const n=Math.max(1,Math.ceil(Math.hypot(x2-x1,z2-z1)/.85))
 for(let i=0;i<=n;i++)b(g,wood,x1+(x2-x1)*i/n,y+.27,z1+(z2-z1)*i/n,.095,.54,.095)
 for(const h of [.16,.40])beam(g,wood,[x1,y+h,z1],[x2,y+h,z2],.08)
}
export function stool(g:T.Group,x:number,z:number,y=.3,c=wood){
 for(const i of [-1,1])for(const j of [-1,1])b(g,dark,x+i*.13,y+.19,z+j*.13,.06,.38,.06)
 b(g,c,x,y+.40,z,.39,.08,.39)
}
export function table(g:T.Group,x:number,z:number,y=.3,w=.74,d=.74){
 for(const i of [-1,1])for(const j of [-1,1])b(g,wood,x+i*(w/2-.07),y+.31,z+j*(d/2-.07),.09,.62,.09)
 b(g,cream,x,y+.65,z,w,.09,d)
}
export function lamp(g:T.Group,x:number,z:number,y=.3){
 cyl(g,dark,x,y+.6,z,.055,1.2);b(g,dark,x,y+.075,z,.21,.15,.21)
 b(g,gold,x,y+1.28,z,.18,.21,.18);b(g,dark,x,y+1.415,z,.25,.06,.25)
}
export function planter(g:T.Group,x:number,z:number,y=.3){
 b(g,wood,x,y+.15,z,.39,.30,.39);b(g,soil,x,y+.31,z,.31,.04,.31)
 for(const s of [-1,1]){beam(g,sage,[x,y+.32,z],[x+s*.15,y+.64,z+s*.05],.045)
  orb(g,sage,x+s*.17,y+.6,z+s*.05,.14,.08,.09)}
 cyl(g,gold,x,y+.67,z,.10,.10)
}
export function bench(g:T.Group,x:number,z:number,y=.3,c=wood){
 for(const s of [-1,1]){
  b(g,dark,x+s*.41,y+.18,z,.09,.36,.40)
  b(g,dark,x+s*.41,y+.43,z-.18,.07,.38,.07)
 }
 b(g,c,x,y+.37,z,.98,.09,.45);b(g,c,x,y+.63,z-.17,.98,.16,.08)
}
export function gable(g:T.Group,x:number,y:number,z:number,w:number,d:number,rise:number,c:number){
 // Two planar sloping slabs and triangular front/back gables, all meet at ridge.
 const a=Math.atan2(rise,w/2),len=Math.hypot(w/2,rise)
 for(const s of [-1,1]){
  b(g,c,x+s*w*.25,y+rise*.5,z,len+.18,.13,d+.26).rotation.z=-s*a
  for(const end of [-1,1])beam(g,dark,[x,y+rise,z+end*(d/2+.13)],[x+s*(w/2+.08),y,z+end*(d/2+.13)],.09)
 }
 for(const end of [-1,1]){
  const tri=new T.Shape();tri.moveTo(-w*.5,0);tri.lineTo(w*.5,0);tri.lineTo(0,rise);tri.closePath()
  shape(g,new T.ExtrudeGeometry(tri,{depth:.09,bevelEnabled:false}),cream,x,y,z+end*d/2-.045)
 }
 beam(g,c,[x,y+rise+.04,z-d/2-.18],[x,y+rise+.04,z+d/2+.18],.16)
}
export function slattedWindow(g:T.Group,x:number,y:number,z:number,w:number,h:number){
 b(g,wood,x,y,z,w+.10,h+.10,.11);b(g,blue,x,y,z+.075,w,h,.045)
 b(g,cream,x,y,z+.109,.045,h,.045);b(g,cream,x,y,z+.109,w,.045,.045)
}