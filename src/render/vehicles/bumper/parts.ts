import * as T from 'three'
import {group,box,shape} from '../../pets/toys.ts'
import {cut} from '../transport.ts'

export const dark=0x282842,tyre=0x292638,steel=0xa9c9da,ivory=0xfff4d9,gold=0xffc33c
export const pink=0xf04564,blue=0x317bd5,teal=0x29b79b,grape=0x8c57c4
export const paints=[pink,blue,teal,grape],sides=[-1,1],pi=Math.PI
export const bar=new T.CylinderGeometry(1,1,1,10),bead=new T.IcosahedronGeometry(1,1)
export const flat=new T.BoxGeometry(),tyreRim=new T.TorusGeometry(1,.139,10,32)
export const mount={seat:.599},seatZ=-.16
export function light(p:T.Group,c:number,x:number,y:number,z:number,r:number){
 return shape(p,bead,c,x,y,z,r,r,r)
}
// Compress each rigid assembly into one draw, sharing car moulds on re-entry.
const shells=new Map<string,T.BufferGeometry>()
const enamel=new T.MeshStandardMaterial({vertexColors:true,roughness:.47})
export function mould(parent:T.Group,name:string,key:string,build:(p:T.Group)=>void){
 let geometry=shells.get(key)
 if(!geometry){
  const rig=new T.Group(),positions:number[]=[],normals:number[]=[],colors:number[]=[],indices:number[]=[]
  build(rig)
  rig.updateMatrixWorld(true)
  const normal=new T.Matrix3(),v=new T.Vector3()
  rig.traverse(m=>{
   if(!(m instanceof T.Mesh))return
   const g=m.geometry as T.BufferGeometry,p=g.getAttribute('position'),n=g.getAttribute('normal')
   const offset=positions.length/3,c=(m.material as T.MeshStandardMaterial).color
   normal.getNormalMatrix(m.matrixWorld)
   for(let i=0;i<p.count;i++){
    v.fromBufferAttribute(p,i).applyMatrix4(m.matrixWorld).toArray(positions,positions.length)
    v.fromBufferAttribute(n,i).applyNormalMatrix(normal).toArray(normals,normals.length)
    colors.push(c.r,c.g,c.b)
   }
   for(let i=0;i<(g.index?.count??p.count);i++)indices.push(offset+(g.index?g.index.getX(i):i))
  })
  geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  geometry.setAttribute('normal',new T.Float32BufferAttribute(normals,3))
  geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geometry.setIndex(indices)
  shells.set(key,geometry)
 }
 const mesh=new T.Mesh(geometry,enamel)
 mesh.name=name
 mesh.castShadow=mesh.receiveShadow=true
 parent.add(mesh)
 return mesh
}
export function seat(p:T.Group){
 box(p,0x472a3c,0,.472,seatZ,1.024,.215,.656)
 box(p,0x82444f,0,.548,seatZ,.956,.105,.6)
 const back=group(p,0,.799,-.542)
 back.rotation.x=-.13
 cut(back,0x482636,[[-.491,-.277],[-.491,.287],[-.396,.377],[.396,.377],[.491,.287],[.491,-.277]],.155,.054)
 for(let i=-2;i<=2;i++)box(back,0x9b5054,i*.174,.051,.126,.161,.526,.083)
}
