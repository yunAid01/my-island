import * as T from 'three'
import {surfaceGrain} from './monster-grain.ts'
import {byteView,readUint16Array,unpackSignedBytes} from '../atelier/binary-mesh.ts'
import {decodeMonster} from './monster-binary.ts'
import {moulds} from './monster-data.ts'

type Mould=keyof typeof moulds
const sources=new Map<Mould,T.BufferGeometry>()
const v=(x:number,y:number,z:number)=>new T.Vector3(x,y,z)
export function form(id:Mould){
 const ready=sources.get(id)
 if(ready)return ready
 const packed=decodeMonster(moulds[id])
 const bytes=byteView(packed)
 const n=bytes.getUint16(0,true)*3
 const points=unpackSignedBytes(packed,2,n)
 const indices=readUint16Array(bytes,2+n,(packed.length-n-2)/2)
 let geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.BufferAttribute(points,3))
 geo.setIndex(new T.BufferAttribute(indices,1))
 if(id==='rock'||id==='crystal')geo=geo.toNonIndexed()
 geo.computeVertexNormals()
 geo.name='monster-'+id
 sources.set(id,geo)
 return geo
}

export type Point=[number,number,number]
export type Stroke=[number,number,number,number]
const beads=new T.SphereGeometry(1,9,6)
const dye=new T.Color()
const castings=new Map<string,T.BufferGeometry>()
const paints=new Map<number,T.MeshStandardMaterial>()

// Rigid details are baked together per joint. A school of the same species
// reuses a single set of buffers, including the normals on polished seams.
export class Sculpture {
 private coords:number[]=[]
 private col:number[]=[]
 private indices:number[]=[]
 private vertex(p:T.Vector3,c:number,light:number){
  this.coords.push(p.x,p.y,p.z)
  dye.setHex(c).multiplyScalar(light)
  for(const tone of dye.toArray())this.col.push(Math.min(255,Math.round(tone*255)))
 }
 part(kind:Mould|'bead',c:number,x:number,y:number,z:number,w:number,h=w,d=w,tilt=0,lean=0,yaw=0){
  const g=kind==='bead'?beads:form(kind)
  const p=g.attributes.position!,base=this.coords.length/3
  const rotation=new T.Euler(lean,yaw,tilt,'YXZ')
  for(let i=0;i<p.count;i++){
   const q=v(p.getX(i)*w,p.getY(i)*h,p.getZ(i)*d).applyEuler(rotation)
   const shade=.914+.136*q.y/Math.max(w,h,d)
   this.vertex(q.add(v(x,y,z)),c,shade)
  }
  const index=g.index
  for(let i=0;i<(index?.count??p.count);i++)this.indices.push(base+(index?index.getX(i):i))
 }
 surface(cols:number,rows:number,point:(u:number,t:number)=>T.Vector3,ink:(u:number,t:number)=>number){
  for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
   const u=i/cols,t=j/rows
   const b=this.coords.length/3,a=b-cols-1
   this.vertex(point(u,t),ink(u,t),.83+.17*t)
   if(i&&j)this.indices.push(a-1,b-1,b,a-1,b,a)
  }
 }
 // Swept varying-radius segments. The terminal points meet at the tip or
 // overlap their socket, so no open tube is visible from the walking camera.
 stroke(c:number,path:Stroke[],tip=c,n=6){
  const line=new T.CatmullRomCurve3(path.map(([x,y,z])=>v(x,y,z)))
  const count=(path.length-1)*3
  const basis=line.computeFrenetFrames(count,false)
  this.surface(n,count,(u,t)=>{
   const i=Math.round(t*count),a=t*(path.length-1),j=Math.min(path.length-2,Math.floor(a))
   const r=T.MathUtils.lerp(path[j]![3],path[j+1]![3],a-j)
   return line.getPoint(t)
    .addScaledVector(basis.normals[i]!,r*Math.cos(u*2*Math.PI))
    .addScaledVector(basis.binormals[i]!,r*Math.sin(u*2*Math.PI))
  },(_,t)=>t>.68?tip:c)
 }
 star(c:number,x:number,y:number,z:number,r:number){
  const origin=this.coords.length/3
  this.vertex(v(x,y,z+r*.35),c,1.16)
  for(let i=0;i<8;i++){
   const q=i%2?.37*r:r
   this.vertex(v(x+q*Math.cos(i*Math.PI/4),y+q*Math.sin(i*Math.PI/4),z),c,i%2?.8:1)
   this.indices.push(origin,origin+1+i,origin+1+(i+1)%8)
  }
 }
 build(){
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(this.coords,3))
  geo.setAttribute('color',new T.Uint8BufferAttribute(this.col,3,true))
  geo.setIndex(this.indices)
  geo.computeVertexNormals()
  return geo
 }
}
export function casting(root:T.Group,key:string,name:string,make:(p:Sculpture)=>void,roughness=.68){
 const id=key+'-'+name
 let geo=castings.get(id)
 if(!geo){
  const p=new Sculpture()
  make(p)
  geo=p.build()
  geo.name=id
  castings.set(id,geo)
 }
 let paint=paints.get(roughness)
 if(!paint){
  paint=new T.MeshStandardMaterial({vertexColors:true,roughness,side:T.DoubleSide})
  paints.set(roughness,paint)
 }
 if(roughness>.4&&!geo.hasAttribute('uv'))paint.map=surfaceGrain(geo,roughness)
 const m=new T.Mesh(geo,paint)
 m.castShadow=m.receiveShadow=true
 m.name='monster-'+name
 root.add(m)
 return m
}
