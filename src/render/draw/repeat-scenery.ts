import * as T from 'three'
import {sceneryBatch} from './scenery-pass.ts'

// Rigid models are built at the origin. Keep their shared buffers and let the
// camera/shadow pass select individual placements, even for small batches.
export function repeatScenery(parent:T.Object3D,model:T.Mesh,places:readonly T.Matrix4[]){
 const batch=new T.InstancedMesh(model.geometry,model.material,places.length)
 batch.name=model.name
 batch.castShadow=model.castShadow
 batch.receiveShadow=model.receiveShadow
 places.forEach((matrix,i)=>batch.setMatrixAt(i,matrix))
 parent.add(batch)
 sceneryBatch(batch)
 return batch
}
