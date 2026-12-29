import {distantTree} from './distant-tree.ts'
import {cover} from './walker-window.ts'
import {softNormals,relaxNormals} from './grove-normals.ts'
export {softNormals,relaxNormals} from './grove-normals.ts'
import {sceneryBatch} from './scenery-pass.ts'
import * as T from 'three'
import {byteView,readUint16Array} from './binary-mesh.ts'
import {decodeWoodland} from './woodland-binary.ts'
import {woodlandHeightScale} from '../world/tree-footprint.ts'
import {homeWoodlandSites} from '../world/home-woodland.ts'
import {treeFall} from './settlement-view.ts'
import {span,rise} from '../world/harbor.ts'
import {woodlandData} from './woodland-data.ts'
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

type WoodDraw=(cuts:number[],index:number,age:number,now:number)=>void
const residents=new WeakMap<T.Scene,()=>WoodDraw>()
export const woodlandFor=(home:T.Scene)=>residents.get(home)?.()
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
 const batches:{mesh:T.InstancedMesh,indices:number[]}[]=[]
 for(const kind of Object.keys(woodlandData) as Tree[]){
  const sites=homeWoodlandSites.filter(p=>p.kind===kind),anchors=sites.map(p=>[p.x/span,p.z/span] as const)
  const mesh=new T.InstancedMesh(woodlandGeometry(kind),kind==='maple'?mapleMaterial:material,anchors.length)
  mesh.name=kind
  mesh.castShadow=mesh.receiveShadow=true
  sites.forEach((p,i)=>{
   pose.position.set(p.x/span,p.y/rise,p.z/span)
   pose.rotation.y=p.x/span*2.4+p.z/span
   pose.scale.set(1/span,woodlandHeightScale(kind)/rise,1/span).multiplyScalar(p.width)
   pose.updateMatrix()
   mesh.setMatrixAt(i,pose.matrix)
  })
  cover(mesh)
  sceneryBatch(mesh,distantTree(mesh))
  root.add(mesh)
  batches.push({mesh,indices:sites.map(p=>p.index)})
 }
 // Build the same falling trunk and stump mechanics used by the expedition forest
 // only when the local content prototype is enabled. Existing render paths are unchanged.
 let controller:WoodDraw|undefined
 residents.set(home,()=>controller??(controller=(()=>{
  const falls=new T.Group();falls.name='home-woodland-falls'
  falls.scale.set(1/span,1/rise,1/span);home.add(falls)
  const poses=homeWoodlandSites.map(p=>{
   const g=new T.Group()
   g.position.set(p.x,p.y,p.z)
   g.scale.set(p.width,p.width*woodlandHeightScale(p.kind),p.width)
   g.rotation.y=p.x/span*2.4+p.z/span
   return g
  })
  const fall=treeFall(falls,poses,true),matrix=new T.Matrix4()
  let previous='',animating=false
  return (cuts,index,age,now)=>{
   const key=cuts.map(t=>t>now?'1':'0').join(''),moving=index>=0&&Number.isFinite(age)
   if(key===previous&&!moving&&!animating)return
   previous=key;animating=moving
   fall(cuts,moving?'chop':'',index,age,now)
   for(const {mesh,indices} of batches){
    mesh.count=0
    for(const i of indices){
     const g=poses[i]!
     if(!g.visible)continue
     matrix.identity()
     for(let cursor:T.Object3D|null=g;cursor&&cursor!==falls;cursor=cursor.parent){
      cursor.updateMatrix();matrix.premultiply(cursor.matrix)
     }
     falls.updateMatrix();matrix.premultiply(falls.matrix)
     mesh.setMatrixAt(mesh.count++,matrix)
    }
    mesh.visible=mesh.count>0;mesh.boundingSphere=null;mesh.instanceMatrix.needsUpdate=true
   }
  }
 })()))
 return root
}
