import {sceneryBatch} from './scenery-pass.ts'
import * as T from 'three'
import {unzlibSync} from 'three/examples/jsm/libs/fflate.module.js'
import {groves,homeHeight} from '../world/home.ts'
import {span,rise} from '../world/harbor.ts'
import {woodlandData} from './woodland-data.ts'

type Tree=keyof typeof woodlandData
// Match existing grove anchors, keeping the willows near the west stream.
const planting:readonly Tree[]=[
 'pine','birch','maple','pine','birch','maple','birch','willow','willow','willow','maple','pine'
]
const cache=new Map<Tree,T.BufferGeometry>()
export function woodlandGeometry(kind:Tree){
 const cached=cache.get(kind)
 if(cached)return cached.clone()
 const bytes=unzlibSync(Uint8Array.from(atob(woodlandData[kind]),c=>c.charCodeAt(0)))
 const view=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength)
 const n=view.getUint16(0,true)
 const position=new Float32Array(n*3),color=new Uint8Array(n*3),paint=new T.Color()
 // Three fixed-point coordinates and three bytes of sRGB per vertex,
 // followed by the triangle indices emitted by Blender's tessellator.
 let at=2
 for(let i=0;i<n;i++,at+=9){
  for(let j=0;j<3;j++)position[3*i+j]=view.getInt16(at+2*j,true)/1024
  paint.setHex(bytes[at+6]!*65536+bytes[at+7]!*256+bytes[at+8]!)
  const light=.77+.23*T.MathUtils.smoothstep(position[3*i+1]!,1.6,7.6)
  color[3*i]=Math.round(255*light*paint.r)
  color[3*i+1]=Math.round(255*light*paint.g)
  color[3*i+2]=Math.round(255*light*paint.b)
 }
 const index=new Uint16Array((bytes.length-at)/2)
 for(let i=0;i<index.length;i++)index[i]=view.getUint16(at+2*i,true)
 const mesh=new T.BufferGeometry()
 mesh.setAttribute('position',new T.BufferAttribute(position,3))
 mesh.setAttribute('color',new T.BufferAttribute(color,3,true))
 mesh.setIndex(new T.BufferAttribute(index,1))
 mesh.computeVertexNormals()
 mesh.computeBoundingBox()
 mesh.computeBoundingSphere()
 cache.set(kind,mesh)
 return mesh.clone()
}

export function woodland(home:T.Scene,time?:{value:number},gust?:string){
 const root=new T.Group()
 root.name='woodland'
 home.add(root)
 const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.9,flatShading:true,side:T.DoubleSide})
 if(time&&gust){
  material.customProgramCacheKey=()=>'woodland-wind:'+gust
  material.onBeforeCompile=shader=>{
   shader.uniforms.windTime=time
   shader.vertexShader='uniform float windTime;\n'+gust+'\n'+shader.vertexShader.replace('#include <begin_vertex>',`
    vec3 transformed=position;
    vec3 localTree=(instanceMatrix*vec4(position,1.)).xyz;
    float wind=breeze(localTree.xz,windTime)*smoothstep(1.5,8.6,position.y);
    transformed+=inverse(mat3(instanceMatrix))*vec3(.067,-.014,.029)*wind;
   `)
  }
 }
 const pose=new T.Object3D()
 for(const kind of Object.keys(woodlandData) as Tree[]){
  const anchors=groves.filter((_,i)=>planting[i]===kind)
  const mesh=new T.InstancedMesh(woodlandGeometry(kind),material,anchors.length)
  mesh.name=kind
  mesh.castShadow=mesh.receiveShadow=true
  anchors.forEach(([x,z],i)=>{
   pose.position.set(x,homeHeight(x,z),z)
   pose.rotation.y=x*2.4+z
   pose.scale.set(1/span,1/rise,1/span).multiplyScalar(.98+.11*Math.sin(x+z*2.4))
   pose.updateMatrix()
   mesh.setMatrixAt(i,pose.matrix)
  })
  sceneryBatch(mesh)
  root.add(mesh)
 }
 return root
}
