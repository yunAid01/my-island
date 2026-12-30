import * as T from 'three'
import {box,group} from '../render/pets/toys.ts'
const wood=0x8a6347,brass=0xc28f43,cream=0xe4c996,stone=0x9c9c89
// A small grounded gantry lifts a strapped crate. The cable length and end
// position follow the load, so nothing detaches during the repeated work cycle.
export function constructionLift(parent:T.Group,w:number,d:number){
 const g=group(parent),size=Math.min(1,w/4,d/4)
 g.name='local-material-lift';g.scale.setScalar(size)
 const z=0,top=2.7
 for(const x of [-.85,.85]){
  box(g,stone,x,.07,z,.43,.14,.54)
  box(g,wood,x,top*.5,z,.16,top,.16)
  box(g,brass,x,top-.08,z,.26,.16,.25)
  for(const side of [-1,1]){
   const b=box(g,wood,x,.6,z+side*.35,.12,1.2,.12);b.rotation.x=side*.55
   box(g,stone,x,.06,z+side*.65,.3,.12,.3)
  }
 }
 box(g,wood,0,top,z,1.94,.19,.22)
 box(g,brass,0,top-.18,z,.42,.18,.29)
 const cable=box(g,0x6f6251,0,1.45,z,.035,1.6,.035);cable.name='connected-hoist-cable'
 const cargo=group(g,0,.12,z);cargo.name='material-crate'
 box(cargo,cream,0,.22,0,.64,.44,.49)
 for(const x of [-.22,.22])box(cargo,wood,x,.22,0,.075,.46,.52)
 box(cargo,brass,0,.48,0,.15,.1,.15)
 g.userData.tick=(seconds:number)=>{
  const u=(1-Math.cos((seconds%5)/5*Math.PI*2))*.5
  cargo.position.y=.12+u*1.52
  const lower=cargo.position.y+.53,upper=top-.25
  cable.position.y=(lower+upper)*.5;cable.scale.y=upper-lower
 }
 g.userData.tick(0);return g
}
export function tickConstruction(root:T.Object3D,seconds:number){
 for(const child of root.children){
  const lift=child.getObjectByName('local-material-lift');if(lift)lift.userData.tick(seconds)
 }
}