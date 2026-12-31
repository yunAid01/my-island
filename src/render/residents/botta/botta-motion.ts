import * as T from 'three'
import {group,box,oval} from '../../pets/toys.ts'
const ink=0x211c22,honey=0xffb630
import type {Host} from './botta-visit.ts'
export function perform(bones:T.Bone[],id:Host['id'],time:number,walking:boolean,accent:number){
 const step=walking?.46*Math.sin(time*8.6):0
 bones[1]!.rotation.x=step;bones[2]!.rotation.x=-step
 const left=bones[3]!.rotation,right=bones[4]!.rotation
 const sway=.5+.5*Math.sin(time*3.3)
 left.set(.14*step,0,0);right.set(-.14*step,0,0)
 if(id==='chicken'){
  // Lift the drumstick like a dumbbell, then switch to the empty hand.
  right.x=-.52*(.25+accent*.75)*sway
  left.x=-.64*accent*(1-sway)
 }else if(id==='toast'){
  left.x=.48*accent
  right.z=-.42*accent
  right.x=-.26*sway
 }else if(id==='spoon'){
  left.y=(.41+.084*sway)*accent
  right.z=(.057+.16*accent)*Math.sin(time*14)
 }else{
  right.z=-(.09+.31*accent)*Math.sin(time*8)
  left.z=.18+.37*accent
 }
}
// A little camera on a stick for whoever is filming, one mesh like the rest.
export function stick(hand:T.Object3D,bake:(set:T.Group,details:T.Group)=>void){
 const holder=group(hand,0,.025,.229),parts=new T.Group(),rod=group(parts)
 rod.rotation.x=.42
 box(rod,ink,0,.21,0,.036,.5,.036)
 box(rod,0x656279,0,.0,0,.066,.14,.066)
 const lens=group(parts,0,.44,.2)
 box(lens,ink,0,0,0,.25,.17,.1);box(lens,honey,-.07,.1,0,.07,.035,.06);box(lens,0x9adbe4,0,0,-.055,.2,.125,.012)
 oval(lens,0x9adbe4,.02,0,.06,.058,.058,.03);oval(lens,0xe24f3d,.095,.05,.052,.014,.014,.01)
 bake(holder,parts)
 return holder
}
const soap=new T.SphereGeometry(1,10,8),film=new T.MeshStandardMaterial({color:0xd9f6ff,roughness:.08,transparent:true,opacity:.42,depthWrite:false})
const spot=new T.Matrix4()
// Bubbles leave the shaken vial, slow down in the air and drift with the breeze.
export function bubbles(actor:T.Object3D){
 const mesh=new T.InstancedMesh(soap,film,9)
 mesh.frustumCulled=false;actor.add(mesh)
 return (t:number,on:number)=>{
  mesh.visible=on>.05
  if(!mesh.visible)return
  for(let i=0;i<9;i++){
   const u=(t*.27+i/9)%1,rise=1.5*(1-(1-u)**2),r=on*.075*(1+.5*Math.sin(i*4.3))*Math.min(1,u*7,(1-u)*14)
   spot.makeScale(r,r,r).setPosition(.54+.26*u*Math.sin(i*2.4)+.05*Math.sin(t*2+i),1.46+rise,.45+.3*u+.12*u*Math.cos(i*3.1))
   mesh.setMatrixAt(i,spot)
  }
  mesh.instanceMatrix.needsUpdate=true
 }
}
// The toy hammer of the old joke, made when it is first swung.
export function bonk({actor,bones,hammer}:{actor:T.Object3D,bones:T.Bone[],hammer:T.Group|undefined},on:boolean,time:number){
 if(!on){if(hammer)hammer.visible=false;return hammer}
 if(!hammer){
  hammer=group(actor,.53,1.13,.38)
  box(hammer,0x8f6b43,0,.17,0,.095,.48,.095)
  box(hammer,0xffb636,0,.43,0,.43,.21,.26)
  for(const x of [-.22,.22])oval(hammer,0xed6c76,x,.43,0,.11,.13,.14)
 }
 hammer.visible=true;hammer.rotation.z=-.8+.65*Math.sin(time*5)
 bones[4]!.rotation.x=-.7+.5*Math.sin(time*5)
 return hammer
}
