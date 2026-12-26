import * as T from 'three'

// Boutique and voyage hats are drafted on the owners' skull. Selected faces
// reuse the rig, but the sculpt, proportions and crown height are not uniform.
// Map the native skull's dimensions and centre into the chosen face's local
// head space without touching the head animation, face texture or shared cut.
type Fit={skull?:T.Object3D,scale:T.Vector3,offset:T.Vector3}
const fitted=new WeakMap<T.Object3D,Fit>()
function boxIn(head:T.Object3D,face:T.Mesh){
 face.updateWorldMatrix(true,false)
 const matrix=head.matrixWorld.clone().invert().multiply(face.matrixWorld)
 const geometry=face.geometry
 if(!geometry.boundingBox)geometry.computeBoundingBox()
 return geometry.boundingBox!.clone().applyMatrix4(matrix)
}
const size=new T.Vector3(),centre=new T.Vector3(),other=new T.Vector3()
export function fitHeadwear(head:T.Object3D,hat:T.Object3D){
 const chosen=head.children.find(part=>part.name.startsWith('play-')&&part.name!=='play-hair')
 let origin=fitted.get(hat)
 if(!origin){origin={scale:hat.scale.clone(),offset:hat.position.clone()};fitted.set(hat,origin)}
 // The face mount changes only when another avatar is selected. In particular
 // this avoids walking every vertex on each frame/online pose packet.
 if(origin.skull===(chosen??head))return
 origin.skull=chosen??head
 hat.scale.copy(origin.scale);hat.position.copy(origin.offset)
 if(!chosen)return
 const native=head.getObjectByName('face')
 let face:T.Mesh|undefined
 chosen.traverse(o=>{if(o instanceof T.Mesh&&o.name.endsWith('-face'))face=o})
 if(!(native instanceof T.Mesh)||!face)return
 const first=boxIn(head,native),next=boxIn(head,face)
 const ratio=next.getSize(size).divide(first.getSize(other))
 hat.scale.multiply(ratio)
 hat.position.multiply(ratio).add(next.getCenter(centre).sub(first.getCenter(other).multiply(ratio)))
}
