import * as T from 'three'

// A mirrored part shows its other side, so its triangles are wound the other way.
function shapeFor(source:T.BufferGeometry,mapped:boolean,painted:boolean,mirrored:boolean,roughness:number,metalness:number){
 const {position,normal,color,uv}=source.attributes,count=position!.count,flat=(a:typeof position|undefined,size:number,none=0)=>{
  const out=new Float32Array(count*size).fill(none)
  if(a)for(let i=0;i<count;i++)for(let k=0;k<size;k++)out[i*size+k]=a.getComponent(i,k)
  return new T.BufferAttribute(out,size)
 }
 const g=new T.BufferGeometry().setAttribute('position',flat(position,3)).setAttribute('normal',flat(normal,3)).setAttribute('color',flat(painted?color:undefined,3,1))
 if(mapped)g.setAttribute('uv',flat(uv,2))
 g.setAttribute('partFinish',new T.BufferAttribute(new Uint8Array(count*2).map((_,i)=>Math.round((i%2?metalness:roughness)*255)),2,true))
 const index=Array.from({length:source.index?.count??count},(_,i)=>source.index?.getX(i)??i)
 if(mirrored)for(let i=0;i<index.length;i+=3){const a=index[i]!;index[i]=index[i+1]!;index[i+1]=a}
 g.setIndex(index)
 return g
}

// The finish that a material holds for all of its surface comes with the part instead.
function ownFinish(material:T.MeshStandardMaterial,source:T.MeshStandardMaterial){
 // The part that lent its material may be painted anew later. The pool stays as it was.
 const patch=source.onBeforeCompile,key=source.customProgramCacheKey()+'|parts'
 material.onBeforeCompile=(shader,renderer)=>{
  patch.call(source,shader,renderer)
  shader.vertexShader='attribute vec2 partFinish; varying vec2 partGloss;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n partGloss=partFinish;')
  shader.fragmentShader='varying vec2 partGloss;\n'+shader.fragmentShader.replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n roughnessFactor=partGloss.x;')
   .replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\n metalnessFactor=partGloss.y;')
 }
 material.customProgramCacheKey=()=>key
}

// Shapes copied in one frame, in corners: a street full of new things comes in over a few.
const helping=24000
type Shape={id:number,version:number,used:number,vertices:number,corners:number}
// Every part of one family in one draw. Parts are handed in afresh for each frame;
// a shape is copied in when it first turns up and forgotten when the pool is remade.
export function partPool(scene:T.Scene,source:T.MeshStandardMaterial,cast:boolean,receive:boolean,prepare:(mesh:T.Object3D)=>Promise<unknown>){
 const material=source.clone()
 material.name=source.name.split(':')[0]!
 ownFinish(material,source)
 material.vertexColors=true;material.color.setRGB(1,1,1)
 const mapped=!!source.map
 let shapes=new Map<string,WeakMap<T.BufferGeometry,Shape>>(),all:Shape[]=[]
 let mesh:T.BatchedMesh,room=0,cornerRoom=0,filled=0,cornersFilled=0,places=0,shown=0,n=0,taken=0,tints=new Float32Array(0),ready=false,asked=false
 function remake(vertices:number,corners:number,copies:number){
  mesh?.removeFromParent();mesh?.dispose()
  shapes=new Map();all=[]
  room=vertices;cornerRoom=corners;places=copies;filled=cornersFilled=shown=0
  mesh=new T.BatchedMesh(copies,vertices,corners,material)
  mesh.name='crowd-parts';mesh.frustumCulled=mesh.perObjectFrustumCulled=mesh.sortObjects=mesh.matrixAutoUpdate=false
  mesh.boundingSphere=new T.Sphere();mesh.castShadow=cast;mesh.receiveShadow=receive;mesh.visible=false
  tints=new Float32Array(copies*3).fill(-1)
  scene.add(mesh)
 }
 remake(6000,18000,48)
 function shape(g:T.BufferGeometry,version:number,mirrored:boolean,m:T.MeshStandardMaterial,now:number){
  const kind=m.roughness+(mirrored?'~':'/')+m.metalness+m.vertexColors
  let set=shapes.get(kind)
  if(!set){set=new WeakMap();shapes.set(kind,set)}
  const known=set.get(g)
  if(known?.version===version){known.used=now;return known.id}
  const vertices=g.attributes.position!.count,corners=g.index?.count??vertices
  if(filled+vertices>room||cornersFilled+corners>cornerRoom)return
  if(taken>helping)return NaN
  taken+=vertices
  const id=mesh.addGeometry(shapeFor(g,mapped,m.vertexColors,mirrored,m.roughness,m.metalness)),made={id,version,used:now,vertices,corners}
  filled+=vertices;cornersFilled+=corners
  set.set(g,made);all.push(made)
  return id
 }
 let wanted=[0,0,0]
 return {
  hide(){mesh.visible=false},
  dispose(){mesh.removeFromParent();mesh.dispose();material.dispose()},
  // Before the first part: make more room if the last frame ran out of it.
  begin(now:number){
   n=taken=0
   if(!wanted.some(Boolean))return
   let live=0,corners=0
   for(const s of all)if(now-s.used<300){live+=s.vertices;corners+=s.corners}
   remake(Math.max(room,(live+wanted[0]!)*2),Math.max(cornerRoom,(corners+wanted[1]!)*2),Math.max(places,(wanted[2]!*2)))
   wanted=[0,0,0]
  },
  // False when the part has to be drawn the ordinary way in this frame.
  put(g:T.BufferGeometry,version:number,at:T.Matrix4,m:T.MeshStandardMaterial,now:number){
   const {color}=m
   const id=n<places?shape(g,version,at.determinant()<0,m,now):undefined
   if(id!==id)return false
   if(id===undefined){wanted[0]!+=g.attributes.position!.count;wanted[1]!+=g.index?.count??g.attributes.position!.count;wanted[2]=Math.max(wanted[2]!,places)+1;return false}
   if(n===shown){mesh.addInstance(id);shown++}
   else{
    // Three redoes its list of draws only when a part appears or goes. Without that
    // step the old shape stays: a tiny fin in the place of a whole head.
    if(mesh.getGeometryIdAt(n)!==id)mesh.setVisibleAt(n,false).setGeometryIdAt(n,id)
    mesh.setVisibleAt(n,true)
   }
   mesh.setMatrixAt(n,at)
   const o=n*3,like=Math.fround
   if(tints[o]!==like(color.r)||tints[o+1]!==like(color.g)||tints[o+2]!==like(color.b)){color.toArray(tints,o);mesh.setColorAt(n,color)}
   n++
   return ready
  },
  end(){
   for(let i=n;i<shown;i++)mesh.setVisibleAt(i,false)
   // Until its program is built the parts go on being drawn one by one.
   if(!asked&&n){asked=true;void prepare(mesh).then(()=>{ready=true},()=>{})}
   mesh.visible=ready&&n>0
  }
 }
}
export type PartPool=ReturnType<typeof partPool>
