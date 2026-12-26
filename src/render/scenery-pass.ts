import * as T from 'three'

// Only opt in scenery whose vertex motion fits the extra world-space margin.
// Instancing normally draws a whole island's worth of leaves for a single tree.
const batches=new Set<WeakRef<T.InstancedMesh>>()
const registered=new WeakMap<T.InstancedMesh,WeakRef<T.InstancedMesh>>()
export function sceneryBatch(mesh:T.InstancedMesh){
 if(registered.has(mesh))return
 const ref=new WeakRef(mesh)
 registered.set(mesh,ref);batches.add(ref)
 mesh.addEventListener('dispose',()=>{
  registered.delete(mesh);batches.delete(ref)
 })
}

function visibleInScene(node:T.Object3D,scene:T.Scene){
 let cur:T.Object3D|null=node
 while(cur){
  if(!cur.visible)return false
  if(cur===scene)return true
  cur=cur.parent
 }
 return false
}

function frustumContains(frustum:T.Frustum,cx:number,cy:number,cz:number,r:number){
 const planes=frustum.planes
 for(let p=0;p<6;p++){
  const plane=planes[p]!,n=plane.normal
  if(n.x*cx+n.y*cy+n.z*cz+plane.constant<-r)return false
 }
 return true
}

function sameMatrix(a:ArrayLike<number>,b:ArrayLike<number>){
 for(let i=0;i<16;i++)if(a[i]!==b[i])return false
 return true
}

type Backup={matrices:Float32Array,colors?:Float32Array,count:number}
type BoundCache={spheres:Float32Array,world:Float64Array,count:number,version:number,geometry:T.BufferGeometry,sphere:T.Sphere}
export function sceneryPass(scene:T.Scene,shadowView?:(view:T.Frustum)=>T.Frustum|undefined){
 const copies=new WeakMap<T.InstancedMesh,Backup>()
 const bounds=new WeakMap<T.InstancedMesh,BoundCache>()
 const changed:T.InstancedMesh[]=[]
 let shadow:T.Frustum|undefined
 const view=new T.Frustum(),matrix=new T.Matrix4(),bound=new T.Sphere()
 function instanceSpheres(mesh:T.InstancedMesh,count:number){
  const {geometry,instanceMatrix}=mesh
  const dynamic=instanceMatrix.usage===T.DynamicDrawUsage
  let cache=bounds.get(mesh)
  if(cache&&!dynamic&&cache.count===count&&cache.version===instanceMatrix.version&&cache.geometry===geometry&&cache.sphere.equals(geometry.boundingSphere!)&&sameMatrix(cache.world,mesh.matrixWorld.elements)){
   return cache.spheres
  }
  if(!cache||cache.spheres.length<count*4){
   cache={spheres:new Float32Array(count*4),world:new Float64Array(16),count,version:instanceMatrix.version,geometry,sphere:geometry.boundingSphere!.clone()}
   bounds.set(mesh,cache)
  }
  const spheres=cache.spheres,geoSphere=geometry.boundingSphere!
  for(let i=0;i<count;i++){
   mesh.getMatrixAt(i,matrix)
   bound.copy(geoSphere).applyMatrix4(matrix).applyMatrix4(mesh.matrixWorld)
   const o=i*4
   spheres[o]=bound.center.x
   spheres[o+1]=bound.center.y
   spheres[o+2]=bound.center.z
   spheres[o+3]=bound.radius+.6
  }
  cache.geometry=geometry;cache.sphere.copy(geometry.boundingSphere!)
  cache.world.set(mesh.matrixWorld.elements)
  cache.count=count
  cache.version=instanceMatrix.version
  return spheres
 }
 function pack(mesh:T.InstancedMesh){
  const {geometry,instanceMatrix,instanceColor,count}=mesh
  if(!count)return
  mesh.updateWorldMatrix(true,false)
  if(!geometry.boundingSphere)geometry.computeBoundingSphere()
  // Three must use the bounds of the full batch when the camera moves again.
  if(!mesh.boundingSphere)mesh.computeBoundingSphere()
  const spheres=instanceSpheres(mesh,count)
  const transforms=instanceMatrix.array,colors=instanceColor?.array
  const checkShadow=mesh.castShadow?shadow:undefined
  let n=0
  for(let i=0;i<count;i++){
   const o=i*4,cx=spheres[o]!,cy=spheres[o+1]!,cz=spheres[o+2]!,r=spheres[o+3]!
   if(!frustumContains(view,cx,cy,cz,r)&&!(checkShadow&&(bound.center.set(cx,cy,cz),bound.radius=r,checkShadow.intersectsSphere(bound)))){
    if(i===n){
     let copy=copies.get(mesh)
     if(!copy){
      copy={matrices:new Float32Array(transforms.length),colors:colors?new Float32Array(colors.length):undefined,count}
      copies.set(mesh,copy)
     }
     if(colors&&copy.colors?.length!==colors.length)copy.colors=new Float32Array(colors.length)
     copy.count=count
     copy.matrices.set(transforms)
     if(colors)copy.colors!.set(colors)
     changed.push(mesh)
    }
    continue
   }
   if(n!==i){
    transforms.copyWithin(n*16,i*16,i*16+16)
    colors?.copyWithin(n*3,i*3,i*3+3)
   }
   n++
  }
  mesh.count=n
  if(n<count&&n>0){
   instanceMatrix.clearUpdateRanges()
   instanceMatrix.addUpdateRange(0,n*16)
   instanceMatrix.needsUpdate=true
   if(instanceColor){
    instanceColor.clearUpdateRanges()
    instanceColor.addUpdateRange(0,n*3)
    instanceColor.needsUpdate=true
   }
  }
 }
 // Keep off-screen shadow casters within the sun camera as well as the view.
 // The shadow-free fallback supplies no shadow camera. Restore all indices after drawing.
 return (camera:T.Camera,render:()=>void)=>{
  camera.updateWorldMatrix(true,false)
  view.setFromProjectionMatrix(matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
  try{
   shadow=shadowView?.(view)
   for(const ref of batches){
    const mesh=ref.deref()
    if(!mesh)batches.delete(ref)
    else if(visibleInScene(mesh,scene))pack(mesh)
   }
   render()
  }finally{
   for(const mesh of changed){
    const copy=copies.get(mesh)!
    mesh.count=copy.count
    mesh.instanceMatrix.array.set(copy.matrices)
    mesh.instanceMatrix.clearUpdateRanges()
    mesh.instanceMatrix.needsUpdate=true
    const cache=bounds.get(mesh)
    if(cache)cache.version=mesh.instanceMatrix.version
    if(mesh.instanceColor){
     mesh.instanceColor.array.set(copy.colors!)
     mesh.instanceColor.clearUpdateRanges()
     mesh.instanceColor.needsUpdate=true
    }
   }
   changed.length=0
  }
 }
}
