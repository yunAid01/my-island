import * as T from 'three'

// Only opt in scenery whose vertex motion fits the extra world-space margin.
// Instancing normally draws a whole island's worth of leaves for a single tree.
const scenery=new WeakSet<T.Object3D>()
export function sceneryBatch(mesh:T.InstancedMesh){
 scenery.add(mesh)
}

type Backup={matrices:Float32Array,colors?:Float32Array,count:number}
export function sceneryPass(scene:T.Scene){
 const copies=new WeakMap<T.InstancedMesh,Backup>()
 const changed:T.InstancedMesh[]=[]
 const view=new T.Frustum(),matrix=new T.Matrix4(),bound=new T.Sphere()
 function pack(node:T.Object3D){
  if(!scenery.has(node))return
  const mesh=node as T.InstancedMesh
  const {geometry,instanceMatrix,instanceColor,count}=mesh
  if(!count)return
  mesh.updateWorldMatrix(true,false)
  if(!geometry.boundingSphere)geometry.computeBoundingSphere()
  // Three must use the bounds of the full batch when the camera moves again.
  if(!mesh.boundingSphere)mesh.computeBoundingSphere()
  const transforms=instanceMatrix.array,colors=instanceColor?.array
  let n=0
  for(let i=0;i<count;i++){
   mesh.getMatrixAt(i,matrix)
   bound.copy(geometry.boundingSphere!).applyMatrix4(matrix).applyMatrix4(mesh.matrixWorld)
   bound.radius+=.6
   if(!view.intersectsSphere(bound)){
    if(i===n){
     let copy=copies.get(mesh)
     if(!copy){
      copy={matrices:new Float32Array(transforms.length),colors:colors?new Float32Array(colors.length):undefined,count}
      copies.set(mesh,copy)
     }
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
  if(n<count){
   instanceMatrix.needsUpdate=true
   if(instanceColor)instanceColor.needsUpdate=true
  }
 }
 // This path is for the shadow-free CPU fallback only. Hardware shadow passes
 // still need objects outside the main camera. Keep full indices between draws.
 return (camera:T.Camera,render:()=>void)=>{
  camera.updateWorldMatrix(true,false)
  view.setFromProjectionMatrix(matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
  try{
   scene.traverseVisible(pack)
   render()
  }finally{
   for(const mesh of changed){
    const copy=copies.get(mesh)!
    mesh.count=copy.count
    mesh.instanceMatrix.array.set(copy.matrices)
    mesh.instanceMatrix.needsUpdate=true
    if(mesh.instanceColor){
     mesh.instanceColor.array.set(copy.colors!)
     mesh.instanceColor.needsUpdate=true
    }
   }
   changed.length=0
  }
 }
}
