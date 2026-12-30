import {BufferGeometry,Float32BufferAttribute} from 'three'
import {meshes} from '../atelier/sculpted.ts'
function form([points,faces]:number[][]){
 const geometry=new BufferGeometry()
 geometry.setAttribute('position',new Float32BufferAttribute(points!.map(p=>p*.001),3))
 geometry.setIndex(faces!)
 geometry.computeVertexNormals()
 return geometry
}
export const forms={
 ear:form(meshes.ear),lock:form(meshes.lock),feather:form(meshes.feather),
 leaf:form(meshes.leaf),roof:form(meshes.roof)
}
