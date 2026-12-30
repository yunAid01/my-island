import * as T from 'three'

// Works out where everything on show stands, as `scene.updateMatrixWorld()` does,
// but passes over whatever is hidden: about half of the island at any moment.
// A hidden branch is marked, so all of it is placed anew the moment it is shown.
const ordinary=T.Object3D.prototype.updateMatrixWorld
export function placeShown(o:T.Object3D,moved=false){
 if(!o.visible){o.matrixWorldNeedsUpdate=true;return}
 // Cameras, skinned bodies and helpers keep more than a matrix.
 if(o.updateMatrixWorld!==ordinary){o.updateMatrixWorld(moved);return}
 if(o.matrixAutoUpdate)o.updateMatrix()
 if(o.matrixWorldNeedsUpdate||moved){
  if(o.matrixWorldAutoUpdate){
   if(o.parent)o.matrixWorld.multiplyMatrices(o.parent.matrixWorld,o.matrix)
   else o.matrixWorld.copy(o.matrix)
  }
  o.matrixWorldNeedsUpdate=false;moved=true
 }
 for(const child of o.children)placeShown(child,moved)
}
