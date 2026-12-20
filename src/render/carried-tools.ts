import * as T from 'three'
import {group,oval,shape,batch} from './toys.ts'
import {handTools} from './labor.ts'
import type {Tool} from '../world/equipment.ts'

const navy=0x24404f,gold=0xffbf48,cream=0xfff7dc,red=0xef493d
const pipe=new T.CylinderGeometry(1,1,1,10)
const shaft=new T.CylinderGeometry(.014,.036,1.52,10)
const rim=new T.TorusGeometry(.385,.029,7,28)
const mesh=new T.ConeGeometry(.38,.39,16,4,true).translate(0,-.195,0)
const thread=new T.MeshBasicMaterial({color:cream,wireframe:true})

function fishingRod(grip:T.Group){
 const rod=group(grip)
 const handle=group(rod)
 shape(handle,pipe,navy,0,0,0,.05,.5,.05).rotation.x=Math.PI/2
 shape(handle,shaft,gold,0,0,1).rotation.x=Math.PI/2
 for(const z of [-.24,.23])shape(handle,pipe,gold,0,0,z,.055,.04,.055).rotation.x=Math.PI/2
 for(const z of [.36,.89,1.47,1.74]){
  const r=.049-z*.016
  shape(handle,pipe,red,0,0,z,r,.056,r).rotation.x=Math.PI/2
 }
 shape(handle,pipe,red,-.068,-.075,-.12,.089,.098,.089).rotation.z=Math.PI/2
 oval(handle,gold,-.123,-.075,-.12,.018,.049,.049)
 batch(handle)
 const line=group(rod,0,0,1.76)
 shape(line,pipe,cream,0,-.285,0,.008,.57,.008)
 oval(line,cream,0,-.61,0,.057,.074,.057)
 oval(line,red,0,-.568,0,.059,.049,.059)
 batch(line)
 return {rod,line}
}
function scoop(grip:T.Group){
 const net=group(grip)
 shape(net,pipe,0xb5773d,0,0,.345,.042,1.06,.042).rotation.x=Math.PI/2
 for(const z of [-.168,.164,.832])shape(net,pipe,gold,0,0,z,.05,.04,.05).rotation.x=Math.PI/2
 shape(net,rim,gold,0,0,1.25).rotation.x=Math.PI/2
 batch(net)
 const lace=new T.Mesh(mesh,thread)
 lace.position.z=1.25
 net.add(lace)
 return net
}

function rack(grip:T.Group){
 const {chop:axe,build:hammer,dig:shovel,water:can}=handTools(grip)
 const {rod,line}=fishingRod(grip)
 const models={rod,net:scoop(grip),shovel,hammer,axe,can}
 return {models,line}
}

export function carriedTools(right:T.Group){
 // This frame follows the same mitten point as the work animation.
 const grip=group(right,0,-.291,0)
 grip.name='held-tool'
 grip.visible=false
 let kit:ReturnType<typeof rack>|undefined
 const angles=new T.Euler(0,0,0,'YXZ'),orientation=new T.Quaternion()
 function hide(){grip.visible=false}
 function update(tool:Tool,t:number,swing:number){
  if(!tool){hide();return}
  kit??=rack(grip)
  if(grip.userData.tool!==tool){
   grip.userData.tool=tool
   for(const child of grip.children)child.visible=child===kit.models[tool]
  }
  grip.visible=true
  const can=tool==='can',long=tool==='rod'||tool==='net'
  const breath=.024*Math.sin(3*t)
  right.rotation.x=-1.13-.18*swing+breath
  right.rotation.z=can?-.82:-.58
  // Keep the bucket upright as the arm swings. Longer tools point diagonally
  // outward, clearing the face while the other arm waves.
  const tilt=can?-.047:long?-.89:tool==='shovel'?-.71:-.54
  angles.set(tilt-(can?.032:.092)*swing+breath,can?-.18:long?-.67:-.51,tool==='shovel'?.63:0)
  orientation.setFromEuler(angles)
  grip.quaternion.copy(right.quaternion).invert().multiply(orientation)
  if(tool==='rod'){
   angles.set(.12*swing+.04*Math.cos(t*3),0,.07*Math.sin(t*2.6))
   kit.line.quaternion.copy(orientation).invert().multiply(orientation.setFromEuler(angles))
  }
 }
 return {hide,update}
}
