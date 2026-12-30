import * as T from 'three'
import {group,shape} from '../../pets/toys.ts'

export type Point=[number,number,number]
export type XY=[number,number]
export const {PI,sin,cos}=Math,tau=2*PI
export const scarlet=0xe34d50,berry=0xa92f47,mango=0xffad37,lemon=0xffdf76,cream=0xfff2ca
export const jade=0x16998b,teal=0x11666b,blue=0x4189cf,navy=0x253f60,sky=0x99e3e7
export const oak=0x713838,wood=0xba6035,biscuit=0xe3934e,ink=0x2f2531
export const box=new T.BoxGeometry(),button=new T.IcosahedronGeometry(1,0)
const enamel=new T.MeshStandardMaterial({vertexColors:true,roughness:.63,side:T.DoubleSide})
const up=new T.Vector3(0,1,0)
// One draw per moving assembly. Preserve indexed surfaces and pack the enamel
// colours into three bytes per vertex, including each bolt and painted trim.
export function assemble(parent:T.Group,name:string,paint:(part:T.Group)=>void,at=.095){
 const part=new T.Group()
 paint(part)
 part.updateMatrixWorld()
 const points:number[]=[],normals:number[]=[],colors:number[]=[],index:number[]=[]
 const v=new T.Vector3(),transform=new T.Matrix3()
 part.traverse(node=>{
  if(!(node instanceof T.Mesh))return
  const {position,normal}=node.geometry.attributes,col=node.material.color
  const offset=points.length/3
  transform.getNormalMatrix(node.matrixWorld)
  for(let i=0;i<position.count;i++){
   v.fromBufferAttribute(position,i).applyMatrix4(node.matrixWorld)
   points.push(v.x,v.y,v.z)
   v.fromBufferAttribute(normal,i).applyNormalMatrix(transform)
   normals.push(v.x,v.y,v.z)
   colors.push(Math.round(255*col.r),Math.round(255*col.g),Math.round(255*col.b))
  }
  const src=node.geometry.index
  for(let i=0;i<(src?.count??position.count);i++)index.push(offset+(src?src.getX(i):i))
 })
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(points,3))
 g.setAttribute('normal',new T.Float32BufferAttribute(normals,3))
 g.setAttribute('color',new T.Uint8BufferAttribute(colors,3,true))
 g.setIndex(index)
 const m=new T.Mesh(g,enamel)
 m.castShadow=m.receiveShadow=true
 m.name=name
 m.userData.installAt=at
 parent.add(m)
 return m
}
export function plank(p:T.Group,c:number,x:number,y:number,z:number,w:number,h:number,d:number){
 return shape(p,box,c,x,y,z,w,h,d)
}
export function stud(p:T.Group,c:number,x:number,y:number,z:number,r:number){
 return shape(p,button,c,x,y,z,r,r,r)
}
export function strut(p:T.Group,c:number,width:number,a:Point,b:Point,d=width){
 const x=new T.Vector3(...a),y=new T.Vector3(...b),axis=y.clone().sub(x)
 const mid=x.lerp(y,.5)
 const beam=plank(p,c,mid.x,mid.y,mid.z,width,axis.length(),d)
 beam.quaternion.setFromUnitVectors(up,axis.normalize())
}
export function cord(p:T.Group,c:number,r:number,points:Point[]){
 const path=new T.CatmullRomCurve3(points.map(a=>new T.Vector3(...a)))
 return shape(p,new T.TubeGeometry(path,points.length*3,r,6),c,0,0,0)
}
export function cutout(p:T.Group,c:number,points:XY[],thickness:number,z=0){
 const drawing=new T.Shape(points.map(a=>new T.Vector2(...a)))
 drawing.closePath()
 const b=Math.min(.023,thickness*.22)
 const panel=new T.ExtrudeGeometry(drawing,{depth:thickness,bevelSize:b,bevelThickness:b,bevelSegments:1})
 return shape(p,panel,c,0,0,z-thickness*.5)
}
export function star(p:T.Group,c:number,x:number,y:number,z:number,r:number){
 const panel=cutout(p,c,Array.from({length:10},(_,i)=>{
  const a=i*PI/5,d=i%2?.52*r:r
  return [x+sin(a)*d,y+cos(a)*d]
 }),r*.26,z)
 return panel
}
export function ring(p:T.Group,c:number,x:number,y:number,z:number,r:number,w:number){
 return shape(p,new T.TorusGeometry(r,w,6,40),c,x,y,z)
}
export function lathe(p:T.Group,c:number,rows:XY[],n=40,start=0,arc=tau){
 const path=rows.map(point=>new T.Vector2(...point))
 return shape(p,new T.LatheGeometry(path,n,start,arc),c,0,0,0)
}
export function anchor(parent:T.Group,x:number,y:number,z:number){
 const seat=group(parent,x,y,z)
 seat.name='ride-seat'
 return seat
}
export function steps(p:T.Group,z:number){
 for(let i=0;i<3;i++){
  const h=(3-i)*.08
  plank(p,wood,0,h*.5,z+i*.26,2.54,h,.27)
  plank(p,biscuit,0,h,z+i*.26,2.6,.041,.255)
 }
 for(const s of [-1,1]){
  for(let i=0;i<2;i++)plank(p,teal,1.27*s,.38,z+i*.54,.071,.76,.078)
  strut(p,mango,.08,[1.27*s,.86,z-.1],[1.27*s,.73,z+.68])
 }
}
export const releaseAt=2.99
