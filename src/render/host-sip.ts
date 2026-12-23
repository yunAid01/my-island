import * as T from 'three'
import type {neighborModel} from './neighbor-model.ts'
import {group} from './toys.ts'
import {tailored} from './tailoring.ts'
import {snackModel} from './snack-model.ts'
import {snackDuration} from '../world/snack.ts'

const ease=T.MathUtils.smoothstep,down=new T.Vector3(0,-1,0)
const skin=0xffe6c7
function reach(root:T.Group,side:number,shoulder:T.Vector3){
 const upper=group(root),lower=group(root)
 tailored(upper,'shirt',0xffefcf,0,-.47,0,.197,1.35,.195)
 tailored(upper,'brim',0xf19b59,0,-.83,0,.194,.21,.199)
 tailored(lower,'mitt',skin,0,-.48,0,.15,1.42,.151)
 const hand=tailored(root,'mitt',skin,0,0,0,.178,.179,.173)
 const dir=new T.Vector3(),elbow=new T.Vector3()
 function bend(part:T.Group,start:T.Vector3,end:T.Vector3){
  part.position.copy(start)
  dir.subVectors(end,start)
  part.scale.y=dir.length()
  part.quaternion.setFromUnitVectors(down,dir.normalize())
 }
 return (cup:T.Group,lift:number)=>{
  hand.position.set(side>0?.189:-.144,-.039,.018).applyQuaternion(cup.quaternion).add(cup.position)
  elbow.set(side*.348,.636+.184*lift,.204+.158*lift)
  bend(upper,shoulder,elbow)
  bend(lower,elbow,hand.position)
 }
}

export function hostSip({head,body,leftHand,rightHand}:ReturnType<typeof neighborModel>){
 const arms=[leftHand.parent!,rightHand.parent!]
 const rig=group(body),cup=snackModel('tea')
 rig.name='host-sip';rig.visible=false
 rig.add(cup.root)
 const poses=arms.map(a=>reach(rig,Math.sign(a.position.x),a.position))
 const mouth=new T.Vector3(),rim=new T.Vector3()
 function pose(t?:number){
  rig.visible=t!==undefined
  arms.forEach(a=>a.visible=!rig.visible)
  if(t===undefined)return
  const lift=ease(t,.43,1.36)*(1-ease(t,2.03,2.8))
  const tilt=ease(t,1.05,1.69)*(1-ease(t,1.89,2.45))
  const show=ease(t,0,.35)*(1-ease(t,2.95,snackDuration))
  head.rotation.x=-.138+.24*lift-.224*tilt
  mouth.set(0,-.217,.544).applyQuaternion(head.quaternion).add(head.position)
  cup.root.rotation.x=-.43*tilt
  mouth.sub(rim.set(0,.108,-.15).applyQuaternion(cup.root.quaternion))
  cup.root.position.set(0,.49+.156*show,.439).lerp(mouth,lift)
  cup.root.scale.setScalar(.02+.98*show)
  cup.update(t)
  poses.forEach(place=>place(cup.root,lift))
 }
 return {pose,dispose(){pose();rig.removeFromParent()}}
}
