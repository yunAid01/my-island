import * as T from 'three'

/** A sparse skin of points, enough to tell where a leaning or rolling cat touches the ground. */
export function skin(meshes:readonly T.Mesh[],every:number){
 const points:T.Vector3[]=[]
 for(const mesh of meshes){
  mesh.updateMatrix()
  const pos=mesh.geometry.getAttribute('position')
  for(let i=0;i<pos.count;i+=every)points.push(new T.Vector3().fromBufferAttribute(pos,i).applyMatrix4(mesh.matrix))
 }
 return points
}
/** Height of the lowest point under a transform. */
export function lowest(points:readonly T.Vector3[],m:T.Matrix4){
 const e=m.elements
 let low=Infinity
 for(const p of points)low=Math.min(low,e[1]!*p.x+e[5]!*p.y+e[9]!*p.z+e[13]!)
 return low
}
