import * as T from 'three'
import {box,group,shape} from '../pets/toys.ts'
import {emptyPotCenters,emptyPotRadius} from '../../world/park/park-footprints.ts'
import {paint} from './island/paint.ts'

const terra=0xb76e51,cream=0xf8dfae,soil=0x7d5d42,leaf=0x4f9070
const rim=new T.CylinderGeometry(1,1,1,24)
const petal=new T.SphereGeometry(1,9,6)
const palette=[0xf6b14e,0xd97783,0xa592cc,0xf2e3be]
function bloom(p:T.Group,x:number,z:number,s:number,c:number,turn:number){
 box(p,leaf,x,.29*s,z,.036,.58*s,.036)
 for(let i=0;i<2;i++){
  const a=turn+i*Math.PI
  shape(p,petal,leaf,x+Math.cos(a)*.095*s,.18*s,z+Math.sin(a)*.095*s,.13*s,.04*s,.07*s).rotation.y=-a
 }
 const head=group(p,x,.58*s,z)
 head.rotation.y=turn
 for(let i=0;i<5;i++){
  const a=i*Math.PI*2/5
  shape(head,petal,c,Math.cos(a)*.112*s,0,Math.sin(a)*.112*s,.117*s,.035*s,.066*s).rotation.y=-a
 }
 shape(head,petal,0xe7a33d,0,.023*s,0,.073*s,.046*s,.073*s)
}
// Keep the four buildable plots visually finished until the player buys a
// ride. The flowers and planters exist only in the already blocked plot.
export function emptyRideGarden(parent:T.Group,variant:number){
 const g=new T.Group()
 shape(g,rim,0xbca686,0,.018,0,3.9,.04,3.9)
 shape(g,rim,0xe6c69a,0,.042,0,3.77,.025,3.77)
 shape(g,rim,0xa7be82,0,.065,0,3.48,.032,3.48)
 for(const [i,{x,z}] of emptyPotCenters.entries()){
  const a=i*Math.PI/4
  const bed=group(g,x,0,z)
  shape(bed,rim,terra,0,.15,0,.63,.26,.63)
  shape(bed,rim,cream,0,.30,0,emptyPotRadius,.09,emptyPotRadius)
  shape(bed,rim,soil,0,.352,0,.57,.025,.57)
  const stems=group(bed,0,.35,0)
  for(let j=0;j<5;j++){
   const k=j*2.4
   bloom(stems,Math.cos(k)*.32,Math.sin(k)*.32,.77+(j%3)*.17,palette[(i+j+variant)%4]!,a+j)
  }
 }
 // Framed information pedestal, central star mosaic and mosaic spokes.
 for(let i=0;i<8;i++){
  const a=i*Math.PI/4
  box(g,0xf8e5bc,Math.sin(a)*1.28,.085,Math.cos(a)*1.28,.28,.025,1.42).rotation.y=a
 }
 const ring=shape(g,new T.RingGeometry(.94,1.02,32),0xd5a957,0,.108,0);ring.rotation.x=-Math.PI/2
 const mesh=paint(g,'park-empty-plot-garden')
 parent.add(mesh)
 return mesh
}
