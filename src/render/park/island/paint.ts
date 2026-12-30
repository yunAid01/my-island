import * as T from 'three'
import {shape} from '../../pets/toys.ts'

export const pi=Math.PI,sides=[-1,1]
export const plum=0x613249,oak=0x8c4e36,berry=0xdb4053,teal=0x167974,honey=0xffbc42
export const cream=0xfff0cc,foam=0xcdffef,navy=0x234563
export const cube=new T.BoxGeometry(),gem=new T.IcosahedronGeometry(1,1)
export const wheel=new T.TorusGeometry(1,.117,6,20)
type Point=[number,number,number]
export function block(g:T.Group,c:number,x:number,y:number,z:number,w:number,h:number,d:number){
 return shape(g,cube,c,x,y,z,w,h,d)
}
export function rope(g:T.Group,c:number,r:number,points:Point[]){
 const path=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)))
 return shape(g,new T.TubeGeometry(path,22,r,5),c,0,0,0)
}
// Flatten each fixed assembly into one indexed, painted mesh. The scenery can
// be revisited without rebuilding the source models or adding per-tile draws.
export function paint(g:T.Group,name:string,lit=false){
 const xyz:number[]=[],rgb:number[]=[],normals:number[]=[],index:number[]=[]
 const m=new T.Matrix3(),v=new T.Vector3()
 g.updateMatrixWorld()
 g.traverse(o=>{
  if(!(o instanceof T.Mesh))return
  const pos=o.geometry.getAttribute('position'),normal=o.geometry.getAttribute('normal')
  const base=xyz.length/3,tint=o.material.color
  m.getNormalMatrix(o.matrixWorld)
  for(let i=0;i<pos.count;i++){
   v.fromBufferAttribute(pos,i).applyMatrix4(o.matrixWorld).toArray(xyz,xyz.length)
   v.fromBufferAttribute(normal,i).applyNormalMatrix(m).toArray(normals,normals.length)
   rgb.push(tint.r,tint.g,tint.b)
  }
  const ix=o.geometry.index
  for(let i=0;i<(ix?.count??pos.count);i++)index.push(base+(ix?ix.getX(i):i))
 })
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 geo.setAttribute('normal',new T.Float32BufferAttribute(normals,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 geo.setIndex(index)
 const mat=lit?new T.MeshBasicMaterial({vertexColors:true,toneMapped:false}):
  new T.MeshStandardMaterial({vertexColors:true,roughness:.77})
 const mesh=new T.Mesh(geo,mat)
 mesh.castShadow=mesh.receiveShadow=!lit
 mesh.name=name
 return mesh
}
