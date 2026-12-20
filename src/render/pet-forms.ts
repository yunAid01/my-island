import {BufferGeometry,Float32BufferAttribute} from 'three'
import {parts,triangles} from './pet-meshes.ts'

function geometry([topology,coordinates]:[string,number[]]){
 const mesh=new BufferGeometry()
 mesh.setAttribute('position',new Float32BufferAttribute(coordinates.map(v=>v/1000),3))
 mesh.setIndex(triangles[topology]!)
 mesh.computeVertexNormals()
 return mesh
}
export const petForms=Object.fromEntries(
 Object.entries(parts).map(([name,data])=>[name,geometry(data)])
) as Record<keyof typeof parts,BufferGeometry>
