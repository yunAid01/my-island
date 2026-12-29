import { softNormals,relaxNormals } from './grove-normals.ts'
import * as T from 'three'
import { byteView,readUint16Array } from './binary-mesh.ts'
import { decodeWoodland } from './woodland-binary.ts'
import { woodlandData } from './woodland-data.ts'
type Tree=keyof typeof woodlandData
// Match existing grove anchors, keeping the willows near the west stream.
const cache=new Map<Tree,T.BufferGeometry>()
export function woodlandGeometry(kind:Tree){
 const cached=cache.get(kind)
 if(cached)return cached.clone()
 const bytes=decodeWoodland(woodlandData[kind])
 const view=byteView(bytes)
 const n=view.getUint16(0,true)
 const position=new Float32Array(n*3),color=new Uint8Array(n*3),paint=new T.Color()
 const foliage=kind==='maple'?new Uint8Array(n):undefined
 // Three fixed-point coordinates and three bytes of sRGB per vertex,
 // followed by the triangle indices emitted by Blender's tessellator.
 let at=2
 for(let i=0;i<n;i++,at+=9){
  for(let j=0;j<3;j++)position[3*i+j]=view.getInt16(at+2*j,true)/1024
  const pigment=bytes[at+6]!*65536+bytes[at+7]!*256+bytes[at+8]!
  paint.setHex(pigment)
  if(foliage)foliage[i]=pigment===0x794532?0:255
  const light=.77+.23*T.MathUtils.smoothstep(position[3*i+1]!,1.6,7.6)
  color[3*i]=Math.round(255*light*paint.r)
  color[3*i+1]=Math.round(255*light*paint.g)
  color[3*i+2]=Math.round(255*light*paint.b)
 }
 const index=readUint16Array(view,at,(bytes.length-at)/2)
 const mesh=new T.BufferGeometry()
 mesh.setAttribute('position',new T.BufferAttribute(position,3))
 mesh.setAttribute('color',new T.BufferAttribute(color,3,true))
 if(foliage)mesh.setAttribute('mapleFoliage',new T.BufferAttribute(foliage,1,true))
 mesh.setIndex(new T.BufferAttribute(index,1))
 if(kind==='maple')mesh.computeVertexNormals()
 else softNormals(mesh)
 relaxNormals(mesh,3,1.9)
 mesh.computeBoundingBox()
 mesh.computeBoundingSphere()
 cache.set(kind,mesh)
 return mesh.clone()
}

export type {Tree}
