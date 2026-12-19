import * as T from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'

const materials=new Map<number,T.MeshStandardMaterial>()
const sphere=new T.SphereGeometry(1,20,14)
const cube=new RoundedBoxGeometry(1,1,1,2,.08)
export function group(p:T.Object3D,x=0,y=0,z=0){
 const g=new T.Group()
 g.position.set(x,y,z)
 p.add(g)
 return g
}
export function shape(p:T.Object3D,geo:T.BufferGeometry,c:number,x:number,y:number,z:number,w=1,h=1,d=1){
 if(!materials.has(c)) materials.set(c,new T.MeshStandardMaterial({color:c,roughness:.83}))
 const m=new T.Mesh(geo,materials.get(c))
 m.scale.set(w,h,d)
 m.position.set(x,y,z)
 m.castShadow=m.receiveShadow=true
 p.add(m)
 return m
}
export const oval=(p:T.Object3D,c:number,x:number,y:number,z:number,w:number,h=w,d=w)=>shape(p,sphere,c,x,y,z,w,h,d)
export const box=(p:T.Object3D,c:number,x:number,y:number,z:number,w:number,h:number,d:number)=>shape(p,cube,c,x,y,z,w,h,d)
export function batch(root:T.Group){
 const batches=new Map<string,T.Mesh[]>()
 root.updateWorldMatrix(true,true)
 const local=root.matrixWorld.clone().invert()
 root.traverse(o=>{
  if(o instanceof T.Mesh){
   const k=o.geometry.uuid+o.material.uuid
   if(!batches.has(k))batches.set(k,[])
   batches.get(k)!.push(o)
  }
 })
 root.clear()
 for(const list of batches.values()){
  const m=list[0]!
  const b=new T.InstancedMesh(m.geometry,m.material,list.length)
  list.forEach((a,i)=>b.setMatrixAt(i,a.matrixWorld.clone().premultiply(local)))
  b.castShadow=b.receiveShadow=true
  root.add(b)
 }
}
