import * as T from 'three'

function sameMatrix(a:ArrayLike<number>,b:ArrayLike<number>){
 for(let i=0;i<16;i++)if(a[i]!==b[i])return false
 return true
}

type BoundCache={spheres:Float32Array,world:Float64Array,count:number,version:number,geometry:T.BufferGeometry,sphere:T.Sphere}

export function sceneryBounds(){
 const bounds=new WeakMap<T.InstancedMesh,BoundCache>()
 const matrix=new T.Matrix4(),bound=new T.Sphere()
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
 return {instanceSpheres,restored(mesh:T.InstancedMesh){
  const cache=bounds.get(mesh)
  if(cache)cache.version=mesh.instanceMatrix.version
 }}
}
