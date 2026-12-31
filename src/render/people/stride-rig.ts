import * as T from 'three'
import {footTrack} from '../../world/land/stride.ts'
import {tailored} from '../wardrobe/tailoring.ts'
import {batch,box,group} from '../pets/toys.ts'

const up=new T.Vector3(0,1,0)
const origin=new T.Vector3()
const ivory=0xfff6d8

// The hips stay under the shirt. The feet are posed in the character's coordinate
// system, independent of the torso. A forward pole keeps the knees from flipping.
export function strideLeg(body:T.Group,side:number,park:boolean){
 const leg=group(body,side*.18,.4,0)
 const thigh=tailored(leg,'sleeve',0x344666,0,0,0,.285,.22,.289)
 const calf=tailored(leg,'sleeve',0x30405e,0,0,0,.252,.21,.265)
 const boot=group(leg,0,-.4,0)
 boot.name='stride-boot'
 thigh.name='stride-thigh'
 calf.name='stride-shin'
 const leather=park?0xc44839:0x73432d
 tailored(boot,'shoe',leather,0,.131,.05,.316,.226,.445)
 tailored(boot,'brim',ivory,0,.033,.052,.323,.066,.451)
 tailored(boot,'brim',park?0x862e30:0x482937,0,.064,.052,.319,.02,.445)
 for(let j=0;j<2;j++)box(boot,ivory,0,.194-j*.026,.139+j*.051,.143,.02,.038)
 box(boot,park?0xfd947d:0xc78e52,0,.205,-.116,.061,.109,.04)
 batch(boot)
 const ankle=new T.Vector3(),axis=new T.Vector3(),pole=new T.Vector3(),knee=new T.Vector3()
 const inv=new T.Quaternion(),roll=new T.Quaternion(),forward=new T.Vector3(1,0,0)
 function link(m:T.Mesh,a:T.Vector3,b:T.Vector3){
  m.position.lerpVectors(a,b,.5)
  m.scale.y=a.distanceTo(b)+.108
  m.quaternion.setFromUnitVectors(up,axis.subVectors(a,b).normalize())
 }
 function bend(){
  ankle.set(0,.168,-.012).applyQuaternion(boot.quaternion).add(boot.position)
  axis.copy(ankle).normalize()
  pole.set(.075*side,0,1)
  pole.addScaledVector(axis,-pole.dot(axis)).normalize()
  const half=ankle.length()*.5
  // Soft stretch at maximum reach, bounded flexion when the foot is tucked.
  const bend=Math.sqrt(Math.max(.00032,.157**2-half**2))
  knee.copy(ankle).multiplyScalar(.5).addScaledVector(pole,bend)
  link(thigh,origin,knee)
  link(calf,knee,ankle)
 }
 function neutral(){
  leg.userData.resting=false
  leg.position.set(side*.18,.4,0)
  leg.rotation.set(0,0,0)
  boot.rotation.set(0,0,0)
  boot.position.set(0,-.4,0)
  bend()
 }
 function place(y:number,z:number,pitch:number,out=0,turn=0){
  leg.userData.resting=false
  leg.position.set(side*.18,.4,0)
  leg.rotation.set(0,0,0)
  inv.copy(body.quaternion).invert()
  boot.position.set(side*(.18+out),y,z)
  boot.quaternion.copy(inv)
  if(turn){
   roll.setFromAxisAngle(up,turn)
   boot.position.applyQuaternion(roll)
   boot.quaternion.multiply(roll)
  }
  boot.position.sub(body.position).applyQuaternion(inv).sub(leg.position)
  boot.quaternion.multiply(roll.setFromAxisAngle(forward,pitch))
  bend()
 }
 function step(phase:number,run:number,weight:number){
  const p=footTrack(phase+(side<0?.5:0),run)
  place(p.y*weight,p.z*weight,p.pitch*weight)
 }
 // Seated: the knee is given, so the thigh lies along the cushion. All in hip space.
 function sit(at:T.Vector3,foot:T.Vector3,turn:T.Euler){
  leg.userData.resting=true
  leg.position.set(side*.18,.4,0)
  leg.rotation.set(0,0,0)
  boot.quaternion.setFromEuler(turn)
  ankle.copy(foot)
  boot.position.set(0,-.168,.012).applyQuaternion(boot.quaternion).add(foot)
  link(thigh,origin,at)
  link(calf,at,ankle)
 }
 neutral()
 return {leg,step,place,neutral,sit}
}
