import * as T from 'three'
import {yard,sheet,type V,type Paint} from '../boats/boat-form.ts'
const motions=new WeakMap<T.Object3D,(time:number)=>void>()
export const waveTallShip=(root:T.Object3D,t:number)=>motions.get(root)?.(t)
/** Cloth mesh is separately batched, keeping the hull and all rigging static.
 * Parametric edge vertices are pinned to the real spar and ropes. */
export function clothYard(){
 const batch=yard(),weights:number[]=[]
 function sail(rows:number,cols:number,point:(u:number,v:number)=>V,paint:Paint,smooth=false){
  const g=sheet(rows,cols,point),index=g.index!
  for(let i=0;i<index.count;i++){
   const n=index.getX(i),u=Math.floor(n/(cols+1))/rows,v=n%(cols+1)/cols
   weights.push(Math.sin(u*Math.PI)*Math.sin(v*Math.PI))
  }
  if(smooth&&typeof paint==='function'){
   const at=g.getAttribute('position'),colors=new Float32Array(at.count*3),color=new T.Color()
   for(let i=0;i<at.count;i++)color.setHex(paint(at.getX(i),at.getY(i),at.getZ(i))).toArray(colors,i*3)
   g.setAttribute('color',new T.BufferAttribute(colors,3))
   batch.put(g,undefined)
  }else batch.put(g,paint)
 }
 function launch(root:T.Object3D){
  const mesh=batch.launch(root,.88),p=mesh.geometry.getAttribute('position'),base=Float32Array.from(p.array)
  let last=-Infinity
  mesh.geometry.computeBoundingSphere()
  if(mesh.geometry.boundingSphere)mesh.geometry.boundingSphere.radius+=.06
  motions.set(root,t=>{
   if(t>=last&&t-last<.09)return
   last=t
   for(let i=0;i<p.count;i++){
    const x=base[i*3]!,y=base[i*3+1]!,z=base[i*3+2]!,w=weights[i]!
    const flutter=.04*w*Math.sin(t*2.3+z*1.8+y*.7)
    p.setXYZ(i,x+flutter,y,z+flutter*.45)
   }
   p.needsUpdate=true
  })
  return mesh
 }
 return {sail,launch}
}
