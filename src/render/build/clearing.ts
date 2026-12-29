import * as T from 'three'
import {inside} from '../../world/build/shape.ts'
import type {Site} from '../../world/build/site.ts'
// Wild grass and lawn flowers step aside where something stands, and grow back
// when it is taken away.
export function clearing(home:T.Object3D){
 const hidden=new Map<T.InstancedMesh,Map<number,T.Matrix4>>(),matrix=new T.Matrix4(),gone=new T.Matrix4()
 return (sites:readonly Site[])=>{
  const root=home.parent??home
  for(const [mesh,items] of hidden){for(const [i,m] of items)mesh.setMatrixAt(i,m);mesh.instanceMatrix.needsUpdate=true}
  hidden.clear()
  for(const child of [...root.getObjectByName('wild-grass')?.children??[],...['lawn-stones','lawn-blooms'].map(n=>root.getObjectByName(n))]){
   if(!(child instanceof T.InstancedMesh))continue
   const items=new Map<number,T.Matrix4>()
   for(let i=0;i<child.count;i++){
    child.getMatrixAt(i,matrix)
    const {12:x,14:z}=matrix.elements
    if(Math.abs(x!)<60&&z!>-118||!sites.some(site=>site.near(x!,z!).some(s=>!s.on&&inside(s,s.kind.base,x!,z!,.28))))continue
    items.set(i,matrix.clone());child.setMatrixAt(i,gone.makeScale(0,0,0).setPosition(x!,-1000,z!))
   }
   if(items.size){hidden.set(child,items);child.instanceMatrix.needsUpdate=true}
  }
 }
}
