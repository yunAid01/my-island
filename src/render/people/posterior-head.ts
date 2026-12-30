import * as T from 'three'
// Soft 4 cm at the centre of the back, fading to zero at the crown, nape,
// and side plane. Face UV, face silhouette, ear sockets and brim stay put.
export const posteriorBulge=.04
export function roundedBackZ(y:number,z:number){
 const height=T.MathUtils.smoothstep(y,-.54,-.26)*(1-T.MathUtils.smoothstep(y,.10,.30))
 return z-posteriorBulge*height*T.MathUtils.smoothstep(-z,.10,.48)
}
const rounded=new WeakSet<T.BufferGeometry>()
export function roundPosterior(geometry:T.BufferGeometry){
 if(rounded.has(geometry))return geometry
 const p=geometry.getAttribute('position')
 for(let i=0;i<p.count;i++)p.setZ(i,roundedBackZ(p.getY(i),p.getZ(i)))
 p.needsUpdate=true;geometry.computeVertexNormals();geometry.computeBoundingBox();geometry.computeBoundingSphere()
 rounded.add(geometry);return geometry
}
export function roundHair(head:T.Object3D){
 const hair=head.getObjectByName('new-hair')
 if(hair instanceof T.Mesh)roundPosterior(hair.geometry)
}
