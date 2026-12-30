import * as T from 'three'
import {rareModel} from '../forge/rare-model.ts'
import type {IslandId} from '../../world/land/islands.ts'
// Cached orthographic thumbnail from the same indexed, vertex-colored 3D model
// mounted in the player's hand. No additional WebGL context or animation loop.
const photos=new Map<string,string>()
export function relicPhoto(id:IslandId,rank=1){
 const key=id+':'+rank,icon=document.createElement('img')
 icon.alt='';icon.width=64;icon.height=64
 icon.style.cssText='object-fit:contain;display:block;flex:none'
 const cached=photos.get(key)
 if(cached){icon.src=cached;return icon}
 const canvas=document.createElement('canvas');canvas.width=canvas.height=96
 const ctx=canvas.getContext('2d');if(!ctx)return icon
 const root=rareModel(id,rank)
 const view=new T.Quaternion().setFromEuler(new T.Euler(-.63,.25,-.72,'XYZ'))
 type Face={points:T.Vector3[],depth:number,color:string}
 const faces:Face[]=[],bounds=new T.Box3()
 root.traverse(obj=>{
  if(!(obj instanceof T.Mesh))return
  const geometry=obj.geometry as T.BufferGeometry,p=geometry.getAttribute('position'),color=geometry.getAttribute('color'),index=geometry.index
  if(!p||!color||!index)return
  const vertices=Array.from({length:p.count},(_,j)=>new T.Vector3(p.getX(j),p.getY(j),p.getZ(j)).applyQuaternion(view))
  for(let j=0;j<index.count;j+=3){
   const a=index.getX(j),b=index.getX(j+1),c=index.getX(j+2),points=[vertices[a]!,vertices[b]!,vertices[c]!]
   const normal=new T.Vector3().subVectors(points[1]!,points[0]!).cross(new T.Vector3().subVectors(points[2]!,points[0]!)).normalize()
   if(normal.z<=0)continue
   for(const point of points)bounds.expandByPoint(point)
   const shade=.67+.33*Math.max(0,normal.dot(new T.Vector3(-.3,.5,.8).normalize()))
   const tint=new T.Color((color.getX(a)+color.getX(b)+color.getX(c))/3*shade,(color.getY(a)+color.getY(b)+color.getY(c))/3*shade,(color.getZ(a)+color.getZ(b)+color.getZ(c))/3*shade)
   faces.push({points,depth:(points[0]!.z+points[1]!.z+points[2]!.z)/3,color:'#'+tint.getHexString()})
  }
 })
 if(bounds.isEmpty())return icon
 const center=bounds.getCenter(new T.Vector3()),size=bounds.getSize(new T.Vector3()),scale=82/Math.max(size.x,size.y)
 for(const face of faces.sort((a,b)=>a.depth-b.depth)){
  ctx.beginPath()
  face.points.forEach((p,i)=>{const x=48+(p.x-center.x)*scale,y=48-(p.y-center.y)*scale;i?ctx.lineTo(x,y):ctx.moveTo(x,y)})
  ctx.closePath();ctx.fillStyle=face.color;ctx.fill()
 }
 const src=canvas.toDataURL();photos.set(key,src);icon.src=src;return icon
}
