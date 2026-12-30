import * as T from 'three'
import {carve} from '../parts/carvings.ts'
import {group,shape} from '../pets/toys.ts'

export const {sin,cos,PI}=Math
export const cream=0xfff2cf,leaf=0x4b9850,gold=0xffba3d,rose=0xd73b51,ink=0x243d5c
export const yarn=new T.MeshStandardMaterial({vertexColors:true,roughness:.81,side:T.DoubleSide})
export const bead=new T.DodecahedronGeometry(1)
export type Point=[number,number,number]
export type Ring=[height:number,radius:number,offset?:number,wave?:number]

// Sew a profile around the head. A signed offset tips the crown, while a
// rippled hem or fluted cap can have a different fullness in each row.
export function sew(p:T.Group,c:number,rows:Ring[],depth=.9){
 const pos:number[]=[],indices:number[]=[],n=48
 rows.forEach(([y,r,offset=0,wave=0],i)=>{
  for(let j=0;j<n;j++){
   const a=j*2*PI/n,k=i*n+j,l=i*n+(j+1)%n
   pos.push(r*sin(a)+offset,y+wave*sin(6*a+.3),r*depth*cos(a)-.04)
   if(i)indices.push(k-n,l-n,k,k,l-n,l)
  }
 })
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setIndex(indices)
 g.computeVertexNormals()
 shape(p,g,c,0,0,0)
}
export function piping(p:T.Group,c:number,r:number,path:Point[]){
 const line=new T.CatmullRomCurve3(path.map(u=>new T.Vector3(...u)))
 shape(p,new T.TubeGeometry(line,path.length*3,r,5),c,0,0,0)
}
export function button(p:T.Group,c:number,x:number,y:number,z:number,r:number){
 shape(p,bead,c,x,y,z,r,r,r)
}
export function bow(p:T.Group,c:number){
 for(const s of [-1,1]){
  carve('roseHeart',p,c,s*.111,.682,.348,.083,.103,.042).rotation.z=-s*1.43
  carve('streak',p,c,s*.062,.578,.366,.037,.114,.018).rotation.z=s*.46
 }
 button(p,gold,0,.677,.407,.043)
}
// A flat embroidered petal at skirt scale. The headpiece uses folded, bevelled petals.
const stitch=new T.Shape()
stitch.moveTo(0,-1)
stitch.bezierCurveTo(-1.65,.32,-.84,1.56,0,.69)
stitch.bezierCurveTo(.84,1.56,1.65,.32,0,-1)
const petal=new T.ShapeGeometry(stitch,4)
export function flower(p:T.Group,x:number,y:number,z:number,r:number,c:number,count=5){
 const pin=group(p,x,y,z)
 pin.scale.setScalar(r)
 for(let i=0;i<count;i++){
  const a=i*2*PI/count
  const x=.57*sin(a),y=.57*cos(a)
  if(r<.1)shape(pin,petal,c,x,y,0,.363,.555,1).rotation.z=-a
  else carve('roseHeart',pin,c,x,y,0,.363,.555,.116).rotation.z=-a
 }
 button(pin,gold,0,0,.156,.288)
 return pin
}

export const bark=0x57301e,clover=0x3b8547
