import * as T from 'three'
import {sceneryBatch} from '../draw/scenery-pass.ts'
import {bakePaint} from '../parts/bake-paint.ts'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'

const materials=new Map<number,T.MeshStandardMaterial>()
const sphere=new T.SphereGeometry(1,16,10)
const cube=new RoundedBoxGeometry(1,1,1,1,.08)
const painted=new T.MeshStandardMaterial({vertexColors:true,roughness:.83})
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
// `still` is for buildings nobody takes apart later: their few-of-a-kind parts
// in plain colours are painted onto one mesh, one draw instead of many.
export function batch(root:T.Group,still=false){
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
 const plain=new T.Group(),paints=new Set<unknown>(materials.values())
 for(const list of batches.values()){
  const m=list[0]!
  if(still&&list.length<40&&paints.has(m.material)&&!list.some(a=>a instanceof T.InstancedMesh)){
   for(const a of list)a.matrixWorld.premultiply(local)
   plain.children.push(...list);continue
  }
  // Parts that arrive already instanced keep every one of their copies.
  const places=list.flatMap(a=>{
   const world=a.matrixWorld.clone().premultiply(local)
   return a instanceof T.InstancedMesh?Array.from({length:a.count},(_,i)=>{const one=new T.Matrix4();a.getMatrixAt(i,one);return one.premultiply(world)}):[world]
  })
  const b=new T.InstancedMesh(m.geometry,m.material,places.length)
  places.forEach((place,i)=>b.setMatrixAt(i,place))
  b.castShadow=b.receiveShadow=true
  // A model baked for this place alone goes when the place goes.
  if(list.some(a=>a.userData.ownGeometry))b.userData.ownGeometry=true
  // A wide set of small things: only those on screen need drawing.
  if(places.length>=40)sceneryBatch(b)
  root.add(b)
 }
 if(!plain.children.length)return
 const b=new T.InstancedMesh(bakePaint(plain),painted,1)
 b.setMatrixAt(0,new T.Matrix4());b.castShadow=b.receiveShadow=b.userData.ownGeometry=true
 root.add(b)
}
