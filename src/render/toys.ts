import * as T from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'

const materials=new Map<number,T.MeshStandardMaterial>()
const sphere=new T.SphereGeometry(1,16,10)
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
  // Parts that arrive already instanced keep every one of their copies.
  const places=list.flatMap(a=>{
   const world=a.matrixWorld.clone().premultiply(local)
   return a instanceof T.InstancedMesh?Array.from({length:a.count},(_,i)=>{const one=new T.Matrix4();a.getMatrixAt(i,one);return one.premultiply(world)}):[world]
  })
  const b=new T.InstancedMesh(m.geometry,m.material,places.length)
  places.forEach((place,i)=>b.setMatrixAt(i,place))
  b.castShadow=b.receiveShadow=true
  root.add(b)
 }
}
