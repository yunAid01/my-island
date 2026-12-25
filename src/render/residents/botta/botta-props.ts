import * as T from 'three'
import {group,box,oval} from '../../toys.ts'
import {honey,ink} from './botta-faces.ts'
import {bake} from './botta-figure.ts'

// A little camera on a stick for whoever is filming, one mesh like the rest.
export function stick(hand:T.Object3D){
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
