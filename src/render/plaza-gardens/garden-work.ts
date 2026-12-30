import {greetingBlend,staffWeight} from '../staff/work-motions.ts'
import * as T from 'three'
import type {Helper} from '../../world/plaza/plaza-gardens.ts'
import type {animalFigure} from '../people/animal-crew.ts'

type Figure=ReturnType<typeof animalFigure>
const smooth=(a:number,b:number,t:number)=>{const u=Math.max(0,Math.min(1,(t-a)/(b-a)));return u*u*(3-2*u)}
// A slow shift: greet, turn toward the work, tend, and return to the public desk.
// Pure sampling makes a room reopened halfway through the day deterministic.
export function gardenWork(t:number,offset=0){
 const age=((t+offset)%16+16)%16
 return smooth(3,5,age)*(1-smooth(10,12,age))
}
const beds:Record<string,{x:number,z:number,gesture:number}>={
 who0:{x:-11.8,z:6.6,gesture:.66},who1:{x:11.8,z:6.6,gesture:.4},
 who2:{x:-11.8,z:0,gesture:.33},who3:{x:10.2,z:12.4,gesture:.52},
 who4:{x:-9.4,z:-13.9,gesture:.48}
}
// Helpers stay inside their existing stand; the public talk/collision anchor
// is fixed. They inspect/tend nearby plants rather than marching through them.
export function gardenHelperWork(f:Figure,helper:Helper,t:number,visitor?:{x:number,z:number}){
 const bed=beds[helper.id];if(!bed)return
 const n=Number(helper.id.slice(3)),hello=greetingBlend(f.model,t,!!visitor&&Math.hypot(visitor.x-helper.x,visitor.z-helper.z)<3.0),a=gardenWork(t,n*2.7)*(1-hello),turn=Math.atan2(bed.x-helper.x,bed.z-helper.z)
 staffWeight(f,t,n*2.7,1-a)
 f.model.rotation.y=helper.turn+Math.atan2(Math.sin(turn-helper.turn),Math.cos(turn-helper.turn))*a
 f.head.rotation.x=.04*Math.sin(t*1.6)+a*(.2+.05*Math.sin(t*2.6))
 f.arms[0]!.rotation.x=(1-a)*(-.5-.32*Math.max(0,Math.sin(t*2.1)))+a*(-bed.gesture-.14*Math.sin(t*2.8))
 f.arms[1]!.rotation.x=-a*(bed.gesture*.55+.08*Math.cos(t*2.8))
 f.arms[0]!.rotation.z=-.16-a*.09;f.arms[1]!.rotation.z=.16+a*.08
}

// The fawn's right hand already carries the modeled watering can. Its spout
// is authored in the rig's own arm coordinates (see keepers.ts). Droplets fall
// only while its spout is actually above the existing seedling tray.
const spoutLocal=new T.Vector3(.32,-.29,.36)
export const gardenDesk={keeperX:-.60,keeperZ:-.35,platformHeight:.24,trayX:-.95,trayZ:.50,trayHalfX:.5,trayHalfZ:.25,trayTop:1.20} as const
export function gardenDeskWork(root:T.Object3D,f:Figure,desk:{x:number,z:number}){
 const spout=new T.Vector3(),dummy=new T.Object3D()
 const drops=new T.InstancedMesh(new T.SphereGeometry(.027,6,4),new T.MeshStandardMaterial({color:0xa7e9f5,roughness:.25}),7)
 drops.name='garden-watering-drops';drops.visible=false;drops.frustumCulled=false;root.add(drops)
 const tray={x:desk.x+gardenDesk.trayX,z:desk.z+gardenDesk.trayZ}
 function tick(t:number,visitor?:{x:number,z:number}){
  const hello=greetingBlend(f.model,t,!!visitor&&Math.hypot(visitor.x-f.model.position.x,visitor.z-f.model.position.z)<3.1),a=gardenWork(t)*(1-hello)
  staffWeight(f,t,0,1-a)
  f.model.rotation.y=-1.45*a
  f.head.rotation.x=.04*Math.sin(t*1.6)+a*.18
  f.head.rotation.z=.035*Math.sin(t)*(1-a)
  f.arms[0]!.rotation.x=(1-a)*(-.5-.32*Math.max(0,Math.sin(t*2.1)))-a*.28
  f.arms[0]!.rotation.z=-.16
  f.arms[1]!.rotation.x=-2.1*a;f.arms[1]!.rotation.z=.16-.21*a
  spout.copy(spoutLocal);f.arms[1]!.localToWorld(spout);root.worldToLocal(spout)
  drops.visible=a>.99&&Math.abs(spout.x-tray.x)<gardenDesk.trayHalfX-.035&&Math.abs(spout.z-tray.z)<gardenDesk.trayHalfZ-.025&&spout.y>gardenDesk.trayTop+.12
  if(!drops.visible)return
  for(let i=0;i<drops.count;i++){
   const fall=((t*2.3+i/drops.count)%1+1)%1
   dummy.position.set(spout.x,spout.y-(spout.y-gardenDesk.trayTop)*fall*fall,spout.z)
   dummy.scale.setScalar(.85+.15*Math.sin(i*2.1));dummy.updateMatrix();drops.setMatrixAt(i,dummy.matrix)
  }
  drops.instanceMatrix.needsUpdate=true
 }
 return tick
}
