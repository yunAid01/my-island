import type {neighborModel} from '../visual/neighbor-model.ts'
import type {Voice} from '../../travel-dialogue.ts'
type Rig=ReturnType<typeof neighborModel>
type Spot={x:number,z:number}
// Gestures on top of a neighbour's walk and stance.
export function everydayAct(rig:Rig,social:string|undefined,t:number,i:number,wet:boolean){
 if(social==='observe'){
  rig.head.rotation.y+=.48*Math.sin(t*1.4+i)
  rig.head.rotation.x+=.20*Math.sin(t*.9+i)
 }else if(social==='stretch'){
  const sway=Math.sin(t*2.2+i)
  rig.body.rotation.z+=.18*sway
  rig.head.rotation.z-=.10*sway
  rig.head.rotation.x-=.12
 }
 if(wet&&social!=='walk'&&social!=='fish'){
  // Up to the chest in the pool: bob, and scull with both arms.
  const swell=Math.sin(t*1.9+i),scull=Math.sin(t*(social==='swim'?4.6:2.4)+i)
  rig.body.position.y+=.06*swell+.04;rig.body.rotation.z+=.05*swell
  rig.rightHand.parent!.rotation.set(-.5+.45*scull,0,-1.15-.25*scull);rig.leftHand.parent!.rotation.set(-.5-.45*scull,0,1.15-.25*scull)
  if(social==='swim'){rig.body.rotation.x+=.16;rig.head.rotation.x-=.16;rig.body.rotation.y+=.12*scull}
 }
 if(social==='run'){
  // Draw the shoulder in and up while supporting the running banner.
  if(rig.root.name==='club-beomjin')rig.rightHand.parent!.position.set(-.294,.876,-.062)
  rig.body.position.y+=.075*Math.abs(Math.sin(t*9+i));rig.body.rotation.x+=.1
  rig.head.rotation.z+=.07*Math.sin(t*9+i)
 }else if(social==='talk'||social==='hear'){
  // Nod along; every now and then the listener giggles.
  const giggle=social==='hear'&&Math.sin(t*.37+i)>.72
  rig.head.rotation.x+=giggle?.1*Math.sin(t*11):social==='hear'?.08*Math.max(0,Math.sin(t*2.6)):0
  rig.body.rotation.z+=social==='talk'?.03*Math.sin(t*3.1):0
 }
}
export function spokenMood(rig:Rig,{mood,seconds}:Voice){
 if(mood==='laugh'){rig.body.position.y+=.05*Math.abs(Math.sin(seconds*9))*Math.max(0,1-seconds/2.4);rig.head.rotation.x-=.08}
 else if(mood==='gloom'){rig.head.rotation.x+=.24;rig.body.rotation.x+=.05}
 else if(mood==='shy'){rig.head.rotation.z+=.14*Math.sin(seconds*2.2);rig.head.rotation.y+=.22}
 else if(mood==='shine')rig.body.position.y+=.13*Math.max(0,Math.sin(Math.min(seconds,.9)*Math.PI/.9))
}
// Seated friends look inward, a standing pair is filmed across the talk.
export function acrossTalk(a:Spot,b:Spot,middle:Spot,p:Spot){
 const length=Math.hypot(b.x-a.x,b.z-a.z)||1,nx=-(b.z-a.z)/length,nz=(b.x-a.x)/length
 const side=(p.x-middle.x)*nx+(p.z-middle.z)*nz<0?-1:1,along=((p.x-middle.x)*nz-(p.z-middle.z)*nx)*side>0?-1:1
 const turn=.12*along,x=side*nx,z=side*nz
 return {x:x*Math.cos(turn)+z*Math.sin(turn),z:z*Math.cos(turn)-x*Math.sin(turn)}
}
