import * as T from 'three'

// Free a finished island's meshes. Instanced crowds share their geometry and
// material unless they say that they own them.
export function releaseMeshes(root:T.Object3D){
 root.traverse(o=>{
  if(o instanceof T.Mesh){
   if(o instanceof T.InstancedMesh){
    o.dispose()
    if(o.userData.ownGeometry||o.userData.owned)o.geometry.dispose()
    if(o.userData.owned||o.userData.ownMaterial)o.material.dispose()
   }
   else {o.geometry.dispose();o.material.dispose()}
  }
 })
}
