import {distantScale} from '../plants/distant-tree.ts'
import {sceneryBounds} from './scenery-bounds.ts'
import * as T from 'three'

// Only opt in scenery whose vertex motion fits the extra world-space margin.
// Instancing normally draws a whole island's worth of leaves for a single tree.
const batches=new Set<WeakRef<T.InstancedMesh>>()
const registered=new WeakMap<T.InstancedMesh,WeakRef<T.InstancedMesh>>()
const reduced=new WeakMap<T.InstancedMesh,{far:T.InstancedMesh,nearer:number}>()
// `nearer` moves the change to the far shape closer: .5 is half the way of a tree.
export function sceneryBatch(mesh:T.InstancedMesh,far?:T.InstancedMesh,nearer=1){
 if(far)reduced.set(mesh,{far,nearer:nearer*nearer})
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

type Backup={matrices?:Float32Array,colors?:Float32Array,count:number,moved:boolean}
export function sceneryPass(scene:T.Scene,shadowView?:(view:T.Frustum)=>T.Frustum|undefined){
 const copies=new WeakMap<T.InstancedMesh,Backup>()
 const {instanceSpheres,restored}=sceneryBounds()
 const changed:T.InstancedMesh[]=[],distant:T.InstancedMesh[]=[]
 const eye=new T.Vector3()
 let threshold=0
 let shadow:T.Frustum|undefined
 const view=new T.Frustum(),matrix=new T.Matrix4(),bound=new T.Sphere()
 function pack(mesh:T.InstancedMesh){
  const {geometry,instanceMatrix,instanceColor,count}=mesh
  if(!count)return
  mesh.updateWorldMatrix(true,false)
  if(!geometry.boundingSphere)geometry.computeBoundingSphere()
  // Three must use the bounds of the full batch when the camera moves again.
  if(!mesh.boundingSphere)mesh.computeBoundingSphere()
  const spheres=instanceSpheres(mesh,count)
  const transforms=instanceMatrix.array,colors=instanceColor?.array
  const {far,nearer=1}=reduced.get(mesh)??{},tints=far?.instanceColor?.array
  if(far)far.count=0
  const checkShadow=mesh.castShadow?shadow:undefined
  let n=0,copy:Backup|undefined
  for(let i=0;i<count;i++){
   const o=i*4,cx=spheres[o]!,cy=spheres[o+1]!,cz=spheres[o+2]!,r=spheres[o+3]!
   const seen=frustumContains(view,cx,cy,cz,r)||checkShadow&&(bound.center.set(cx,cy,cz),bound.radius=r,checkShadow.intersectsSphere(bound))
   const small=seen&&far&&(cx-eye.x)**2+(cy-eye.y)**2+(cz-eye.z)**2>=threshold*nearer
   if(!seen||small){
    if(small&&far){
     for(let j=0;j<16;j++)far.instanceMatrix.array[far.count*16+j]=transforms[i*16+j]!
     if(tints&&colors)for(let j=0;j<3;j++)tints[far.count*3+j]=colors[i*3+j]!
     far.count++
    }
    if(!copy){
     copy=copies.get(mesh)??{count,moved:false}
     copies.set(mesh,copy)
     copy.count=count
     copy.moved=false
     changed.push(mesh)
    }
    continue
   }
   if(copy){
    // Cropping the tail only changes count. Save buffers on the first actual move.
    if(!copy.moved){
     if(copy.matrices?.length!==transforms.length)copy.matrices=new Float32Array(transforms.length)
     copy.matrices.set(transforms)
     if(colors){
      if(copy.colors?.length!==colors.length)copy.colors=new Float32Array(colors.length)
      copy.colors.set(colors)
     }
     copy.moved=true
    }
    transforms.copyWithin(n*16,i*16,i*16+16)
    colors?.copyWithin(n*3,i*3,i*3+3)
   }
   n++
  }
  if(far&&far.count){
   far.visible=true;distant.push(far)
   far.instanceMatrix.needsUpdate=true
   if(tints)far.instanceColor!.needsUpdate=true
  }
  mesh.count=n
  if(copy?.moved){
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
   eye.setFromMatrixPosition(camera.matrixWorld);threshold=distantScale(camera)
   shadow=shadowView?.(view)
   for(const ref of batches){
    const mesh=ref.deref()
    if(!mesh)batches.delete(ref)
    else if(visibleInScene(mesh,scene))pack(mesh)
   }
   render()
  }finally{
   for(const far of distant)far.visible=false
   distant.length=0
   for(const mesh of changed){
    const copy=copies.get(mesh)!
    mesh.count=copy.count
    if(!copy.moved)continue
    mesh.instanceMatrix.array.set(copy.matrices!)
    mesh.instanceMatrix.clearUpdateRanges()
    mesh.instanceMatrix.needsUpdate=true
    restored(mesh)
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
