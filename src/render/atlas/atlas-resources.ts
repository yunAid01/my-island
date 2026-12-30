import * as T from 'three'
import {restFaces} from '../people/folk-materials.ts'
export function releaseRemote(remote:T.Group){
  restFaces()
  remote.traverse(o=>{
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
