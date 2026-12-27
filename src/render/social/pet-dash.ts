import type * as T from 'three'
import type {friend} from '../friends.ts'

// Borrow the dressed model only during the draw. Its trail, daycare, ownership
// and the next animation frame all keep the normal ground coordinates.
export function drawDash(actor:Pick<ReturnType<typeof friend>,'root'|'cradle'>,pet:T.Group,t:number,draw:()=>void){
 const p=actor.root.position,yaw=actor.root.rotation.y
 const position=pet.position.clone(),rotation=pet.quaternion.clone(),scale=pet.scale.clone()
 const shade=pet.getObjectByName('contact-shade'),visible=shade?.visible
 actor.cradle()
 if(shade)shade.visible=false
 pet.scale.setScalar(.57)
 pet.position.set(p.x+.59*Math.sin(yaw),p.y+.39+.026*Math.sin(t*10),p.z+.59*Math.cos(yaw))
 pet.rotation.set(-.14,yaw,.045*Math.sin(7*t))
 try{draw()}finally{
  if(shade)shade.visible=!!visible
  pet.position.copy(position);pet.quaternion.copy(rotation);pet.scale.copy(scale)
 }
}
