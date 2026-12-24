import {solstice} from './plaza-data.ts'
import * as T from 'three'
import {unzlibSync} from 'three/examples/jsm/libs/fflate.module.js'
import {enamel as originals} from './atelier-data.ts'
import {holiday} from './festive-data.ts'
import {meadow} from './meadow-data.ts'
import {teatime} from './teatime-data.ts'
import {parkProps} from './park-props-data.ts'
const enamel={...originals,...holiday,...meadow,...solstice,...teatime,...parkProps}

export type Part=keyof typeof enamel
const cache=new Map<Part,T.BufferGeometry>()
const enamelPaint=new T.MeshStandardMaterial({vertexColors:true,roughness:.71})
const metal=new T.MeshStandardMaterial({vertexColors:true,roughness:.38,metalness:.19})
// Identical vertices may belong to different paint panels or normals at a seam.
// Decode on first use, and keep one position/index buffer per rigid part.
export function atelierGeometry(name:Part){
 const ready=cache.get(name)
 if(ready)return ready
 const data=unzlibSync(Uint8Array.from(atob(enamel[name]),s=>s.charCodeAt(0)))
 const v=new DataView(data.buffer,data.byteOffset,data.byteLength)
 const count=v.getUint16(0,true),size=v.getUint32(2,true),swatches=v.getUint8(6)
 let at=7
 const palette=Array.from({length:swatches},()=>{
  const c=v.getUint8(at)*65536+v.getUint8(at+1)*256+v.getUint8(at+2)
  at+=3
  return new T.Color(c)
 })
 const pos=new Float32Array(count*3),normal=new Int8Array(count*3),tint=new Uint8Array(count*3)
 for(let i=0;i<count;i++,at+=10){
  const c=palette[v.getUint8(at+9)]!
  for(let k=0;k<3;k++){
   pos[3*i+k]=v.getInt16(at+2*k,true)/4096
   normal[3*i+k]=v.getInt8(at+6+k)
  }
  const y=pos[3*i+1]!
  const shade=.935+.06*Math.tanh(1.2*y)+.037*normal[3*i+1]!/127
  tint[3*i]=Math.min(255,Math.round(c.r*shade*255))
  tint[3*i+1]=Math.min(255,Math.round(c.g*shade*255))
  tint[3*i+2]=Math.min(255,Math.round(c.b*(.15+.85*shade)*255))
 }
 const index=new Uint16Array(size)
 for(let i=0;i<size;i++)index[i]=v.getUint16(at+2*i,true)
 const geo=new T.BufferGeometry()
 geo.name='atelier-'+name
 geo.setAttribute('position',new T.BufferAttribute(pos,3))
 geo.setAttribute('normal',new T.BufferAttribute(normal,3,true))
 geo.setAttribute('color',new T.BufferAttribute(tint,3,true))
 geo.setIndex(new T.BufferAttribute(index,1))
 geo.computeBoundingBox()
 geo.computeBoundingSphere()
 cache.set(name,geo)
 return geo
}
export function atelierMesh(name:Part){
 const mesh=new T.Mesh(atelierGeometry(name),name==='sword'||name==='spear'?metal:enamelPaint)
 mesh.name='atelier-'+name
 mesh.castShadow=mesh.receiveShadow=true
 return mesh
}
