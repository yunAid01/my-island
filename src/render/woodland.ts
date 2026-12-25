import {sceneryBatch} from './scenery-pass.ts'
import * as T from 'three'
import {byteView,decodeZlib,readUint16Array} from './binary-mesh.ts'
import {grovePlanting,groveScale} from '../world/tree-footprint.ts'
import {groves,homeHeight} from '../world/home.ts'
import {span,rise} from '../world/harbor.ts'
import {woodlandData} from './woodland-data.ts'

type Tree=keyof typeof woodlandData
// Match existing grove anchors, keeping the willows near the west stream.
const cache=new Map<Tree,T.BufferGeometry>()
// Blender splits vertices where the paint changes. Share the light across those
// splits so a crown turns softly, but keep real folds: leaf backs, bark ridges
// and the tips of a branch meet at more than about seventy degrees.
export function softNormals(geometry:T.BufferGeometry,crease=.34){
 geometry.computeVertexNormals()
 return shareNormals(geometry,crease)
}
function shareNormals(geometry:T.BufferGeometry,crease=.34){
 const position=geometry.getAttribute('position'),normal=geometry.getAttribute('normal')
 const sum=new T.Vector3(),mine=new T.Vector3(),other=new T.Vector3()
 const own=new Float32Array(normal.count*3),spots=new Map<string,number[]>()
 for(let i=0;i<position.count;i++){
  mine.fromBufferAttribute(normal,i).toArray(own,i*3)
  const key=[position.getX(i),position.getY(i),position.getZ(i)].map(v=>Math.round(v*512)).join()
  const spot=spots.get(key)
  if(spot)spot.push(i)
  else spots.set(key,[i])
 }
 for(const spot of spots.values())if(spot.length>1)for(const i of spot){
  mine.fromArray(own,i*3);sum.set(0,0,0)
  for(const j of spot)if(other.fromArray(own,j*3).dot(mine)>crease)sum.add(other)
  if(sum.lengthSq()>1e-6){sum.normalize();normal.setXYZ(i,sum.x,sum.y,sum.z)}
 }
 return geometry
}
// A sculpted crown has few faces. Let each normal lean on its neighbours, so a
// snow cap or leaf mass turns like one rounded volume. Folds stay crisp, bark
// below the crown is untouched, and no triangle is added.
export function relaxNormals(geometry:T.BufferGeometry,passes=3,from=-Infinity,crease=.2){
 const position=geometry.getAttribute('position'),normal=geometry.getAttribute('normal'),index=geometry.index!.array
 const a=new T.Vector3(),b=new T.Vector3()
 for(let pass=0;pass<passes;pass++){
  const own=new Float32Array(normal.count*3)
  for(let i=0;i<normal.count;i++)a.fromBufferAttribute(normal,i).toArray(own,i*3)
  const sum=own.slice()
  for(let t=0;t<index.length;t+=3)for(let e=0;e<3;e++){
   const i=index[t+e]!,j=index[t+(e+1)%3]!
   if(a.fromArray(own,i*3).dot(b.fromArray(own,j*3))<crease)continue
   for(let k=0;k<3;k++){sum[i*3+k]!+=own[j*3+k]!*.5;sum[j*3+k]!+=own[i*3+k]!*.5}
  }
  for(let i=0;i<normal.count;i++)if(position.getY(i)>=from){
   a.fromArray(sum,i*3).normalize()
   normal.setXYZ(i,a.x,a.y,a.z)
  }
 }
 return shareNormals(geometry)
}
export function woodlandGeometry(kind:Tree){
 const cached=cache.get(kind)
 if(cached)return cached.clone()
 const bytes=decodeZlib(woodlandData[kind])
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

export function woodland(home:T.Scene,time?:{value:number},gust?:string){
 const root=new T.Group()
 root.name='woodland'
 home.add(root)
 const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.9,flatShading:false,side:T.DoubleSide,shadowSide:T.BackSide})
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
 // Every family now shares soft vertex normals. The maple alone also carries
 // painted leaf flecks, masked by its foliage attribute.
 const mapleMaterial=new T.MeshStandardMaterial({vertexColors:true,roughness:.9,flatShading:false,side:T.FrontSide})
 mapleMaterial.customProgramCacheKey=()=>material.customProgramCacheKey()+':maple-leaf-finish'
 mapleMaterial.onBeforeCompile=(shader,renderer)=>{
  if(time&&gust)material.onBeforeCompile(shader,renderer)
  // Very soft scattered paint spots give each leaf mass texture without
  // repeating a flat image or spending a draw call. Smoothly remove tiny
  // marks with distance, masking the original bark pigment out entirely.
  shader.vertexShader='attribute float mapleFoliage; varying float leafInk; varying vec3 leafPoint;\n'+
   shader.vertexShader.replace('#include <project_vertex>',`
    leafInk=mapleFoliage;leafPoint=position;
    #include <project_vertex>
   `)
  shader.fragmentShader='varying float leafInk; varying vec3 leafPoint;\n'+
   shader.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    vec3 leafCell=leafPoint*5.5;
    vec3 hash=fract(floor(leafCell)*.1031);
    hash+=dot(hash,hash.yzx+33.33);
    float seed=fract((hash.x+hash.y)*hash.z);
    vec3 fleck=fract(leafCell)-vec3(.24+.46*seed,.5,.25+.5*fract(seed*13.7));
    float mark=1.-smoothstep(.10,.38,length(fleck));
    float calm=1.-smoothstep(.08,.35,length(fwidth(leafPoint)));
    diffuseColor.rgb*=1.+leafInk*calm*mark*(seed-.40)*.27;
   `)
 }
 for(const kind of Object.keys(woodlandData) as Tree[]){
  const anchors=groves.filter((_,i)=>grovePlanting[i]===kind)
  const mesh=new T.InstancedMesh(woodlandGeometry(kind),kind==='maple'?mapleMaterial:material,anchors.length)
  mesh.name=kind
  mesh.castShadow=mesh.receiveShadow=true
  anchors.forEach(([x,z],i)=>{
   pose.position.set(x,homeHeight(x,z),z)
   pose.rotation.y=x*2.4+z
   pose.scale.set(1/span,1/rise,1/span).multiplyScalar(groveScale(x,z))
   pose.updateMatrix()
   mesh.setMatrixAt(i,pose.matrix)
  })
  sceneryBatch(mesh)
  root.add(mesh)
 }
 return root
}
