import * as T from 'three'
// Shoulder-to-palm centre is the motion contract. Keep tool/contact poses at
// the exact established socket; gently lengthen only the unoccupied silhouette.
export const palmSocket=-.291,relaxedReach=.375,relaxedArmLength=relaxedReach/-palmSocket
export function slimSleeves(head:T.Group){
 const choice=head.children.find(o=>o.name.startsWith('play-'))
 return choice?choice.name==='play-hyoseon'||choice.name==='play-hyerin'||choice.name==='play-beomjin':head.userData.guestColor!==undefined
}

// Palms wrap around the follower without changing the leg cycle.
export function cradle(arms:readonly T.Group[]){
 arms.forEach((arm,i)=>{
  const s=i?1:-1
  arm.position.set(s*.345,.78,.105)
  arm.rotation.set(-1.19,0,-s*.31)
 })
}
export function holdCards(arms:readonly T.Group[],reach:number){
 arms.forEach((arm,i)=>{
  const s=i?1:-1,out=i?reach:0
  arm.position.set(s*(.36-.05*out),.80+.05*out,.1+.12*out)
  arm.rotation.set(-1.28-.22*out,0,-s*(.52-.4*out))
 })
}
export function relaxedArmFit(arms:readonly T.Group[]){
 const pieces=arms.flatMap(arm=>arm.children.filter((mesh):mesh is T.InstancedMesh=>mesh instanceof T.InstancedMesh).map(mesh=>({
  mesh,turn:Math.sign(arm.position.x)*.58,hand:mesh.geometry.name.startsWith('player-hand-'),baseY:mesh.position.y,baseScale:mesh.scale.y
 })))
 let previous:boolean|undefined,narrow=false
 return (relaxed:boolean,slim=narrow)=>{
  if(previous===relaxed&&slim===narrow)return
  narrow=slim
  previous=relaxed
  for(const {mesh,hand,turn,baseY,baseScale} of pieces){
   if(hand){
    mesh.position.y=baseY+palmSocket*(relaxed?relaxedArmLength-1:0)
    mesh.rotation.y=relaxed?turn:0
   }
   else mesh.scale.set(slim?.87:1,baseScale*(relaxed?relaxedArmLength:1),slim?.91:1)
  }
 }
}
