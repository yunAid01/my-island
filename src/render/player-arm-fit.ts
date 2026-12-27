import * as T from 'three'
// Shoulder-to-palm centre is the motion contract. Keep tool/contact poses at
// the exact established socket; gently lengthen only the unoccupied silhouette.
export const palmSocket=-.291,relaxedReach=.375,relaxedArmLength=relaxedReach/-palmSocket
export function relaxedArmFit(arms:readonly T.Group[]){
 const pieces=arms.flatMap(arm=>arm.children.filter((mesh):mesh is T.InstancedMesh=>mesh instanceof T.InstancedMesh).map(mesh=>({
  mesh,turn:Math.sign(arm.position.x)*.58,hand:mesh.geometry.name.startsWith('player-hand-'),baseY:mesh.position.y,baseScale:mesh.scale.y
 })))
 let previous:boolean|undefined
 return (relaxed:boolean)=>{
  if(previous===relaxed)return
  previous=relaxed
  for(const {mesh,hand,turn,baseY,baseScale} of pieces){
   if(hand){
    mesh.position.y=baseY+palmSocket*(relaxed?relaxedArmLength-1:0)
    mesh.rotation.y=relaxed?turn:0
   }
   else mesh.scale.y=baseScale*(relaxed?relaxedArmLength:1)
  }
 }
}
