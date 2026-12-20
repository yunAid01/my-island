import {Box3,type Scene} from 'three'
import {berths} from '../world/marina.ts'
import {harbor,rise,span} from '../world/harbor.ts'
import type {Region} from '../world/terrain.ts'
import {ride} from './ride.ts'
import {group} from './toys.ts'

export function fleet(home:Scene,scene:Scene){
 const yard=group(home)
 yard.scale.set(1/span,1/rise,1/span)
 yard.visible=false
 const mounts=new Map<Region,ReturnType<typeof ride>>()
 const port=harbor('home',0)
 function get(id:Region){
  if(!mounts.has(id))mounts.set(id,ride(scene,id))
  return mounts.get(id)!
 }
 function park(id:Region){
  const b=berths.find(b=>b.id===id)!
  const mount=get(id),root=mount.root
  root.rotation.set(0,b.x<0?0:Math.PI,0)
  root.position.set(0,0,0)
  // Hold the feathers folded above the gunwale.
  const rate=id==='lava'?4.96:id==='ice'?6.15:id==='squirrel'?2.13:3.4
  mount.flap(1.97/rate)
  root.updateWorldMatrix(true,true)
  const sole=new Box3().setFromObject(root,true).min.y
  yard.add(root)
  root.position.set(b.x,port.y-sole,b.z)
  root.visible=true
 }
 function release(id:Region){
  const mount=get(id)
  scene.add(mount.root)
  return mount
 }
 let initialized=false
 function show(on:boolean,away?:Region){
  yard.visible=on
  if(on&&!initialized){
   for(const b of berths)if(b.id!==away)park(b.id)
   initialized=true
  }
 }
 return {show,park,release,get}
}
