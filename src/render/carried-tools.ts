import type {IslandId} from '../world/islands.ts'
import {rareModel} from './rare-model.ts'
import {fits} from '../world/rare-weapons.ts'
import {atelierMesh} from './atelier.ts'
import * as T from 'three'
import {group,oval,shape,batch} from './toys.ts'
import {handTools} from './labor.ts'
import type {Tool} from '../world/equipment.ts'

const gold=0xffbf48,cream=0xfff7dc,red=0xef493d
const pipe=new T.CylinderGeometry(1,1,1,10)
const shaft=new T.CylinderGeometry(.014,.036,1.52,10)
function fishingRod(grip:T.Group){
 const rod=group(grip)
 const handle=group(rod)
 shape(handle,shaft,gold,0,0,1).rotation.x=Math.PI/2
 for(const z of [.36,.89,1.47,1.74]){
  const r=.049-z*.016
  shape(handle,pipe,red,0,0,z,r,.056,r).rotation.x=Math.PI/2
 }
 rod.add(atelierMesh('reel'))
 batch(handle)
 const line=group(rod,0,0,1.76)
 shape(line,pipe,cream,0,-.285,0,.008,.57,.008)
 oval(line,cream,0,-.61,0,.057,.074,.057)
 oval(line,red,0,-.568,0,.059,.049,.059)
 batch(line)
 return {rod,line}
}
function scoop(grip:T.Group){
 const net=group(grip),rim=group(net,0,0,1.58)
 net.add(atelierMesh('handle'))
 rim.add(atelierMesh('rim'),atelierMesh('lace'))
 return net
}

function rack(grip:T.Group){
 const {chop:axe,build:hammer,dig:shovel,water:can}=handTools(grip)
 const {rod,line}=fishingRod(grip)
 const sword=atelierMesh('sword'),spear=atelierMesh('spear')
 grip.add(sword,spear)
 const models={rod,net:scoop(grip),shovel,hammer,axe,can,sword,spear}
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
 const rare=new Map<IslandId,T.Group>()
 function update(tool:Tool,t:number,swing:number,relic?:IslandId){
  if(!tool){hide();return}
  kit??=rack(grip)
  const id=fits(relic,tool)?relic:undefined
  if(grip.userData.tool!==tool||grip.userData.relic!==id){
   grip.userData.relic=id
   if(id&&!rare.has(id)){
    const blade=rareModel(id)
    rare.set(id,blade)
    grip.add(blade)
   }
   const display=id?rare.get(id):kit.models[tool]
   grip.userData.tool=tool
   for(const child of grip.children)child.visible=child===display
  }
  grip.visible=true
  const can=tool==='can',long=tool==='rod'||tool==='net'
  const breath=.024*Math.sin(3*t)
  right.rotation.x=-1.13-.18*swing+breath
  right.rotation.z=can?-.82:tool==='spear'?-.91:tool==='sword'?-.78:-.58
  // Keep the bucket upright as the arm swings. Longer tools point diagonally
  // outward, clearing the face while the other arm waves.
  const tilt=tool==='spear'?-.55:tool==='sword'?-.61:can?-.047:long?-.89:tool==='shovel'?-.71:-.54
  angles.set(tilt-(can?.032:.092)*swing+breath,can?-.18:long?-.67:tool==='sword'?-.44:tool==='spear'?-.33:-.51,tool==='shovel'?.63:0)
  orientation.setFromEuler(angles)
  grip.quaternion.copy(right.quaternion).invert().multiply(orientation)
  if(tool==='rod'){
   angles.set(.12*swing+.04*Math.cos(t*3),0,.07*Math.sin(t*2.6))
   kit.line.quaternion.copy(orientation).invert().multiply(orientation.setFromEuler(angles))
  }
 }
 return {grip,hide,update}
}
