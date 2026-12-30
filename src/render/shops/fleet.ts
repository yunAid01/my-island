import {Box3,type Scene} from 'three'
import {berths,heave,draft,tideLine} from '../../world/harbor/marina.ts'
import {harbor,rise,span} from '../../world/harbor/harbor.ts'
import type {Region} from '../../world/land/terrain.ts'
import {ride} from '../vehicles/ride.ts'
import {group,box,batch} from '../pets/toys.ts'

export function fleet(home:Scene,scene:Scene){
 const yard=group(home)
 yard.scale.set(1/span,1/rise,1/span)
 yard.visible=false
 const mounts=new Map<Region,ReturnType<typeof ride>>()
 const floats=berths.map(b=>{
  const raft=group(yard,b.x,tideLine,b.z);raft.rotation.y=-Math.PI/2
  if(!draft(b.id)&&b.id!=='moon'){
   for(let i=-3;i<=3;i++)box(raft,i%2?0x99573b:0xc47c49,0,.129,i*.44,6.94,.222,.43)
   for(const s of [-1,1]){
    box(raft,0x35435b,0,-.079,s*1.28,6.86,.38,.46)
    box(raft,0xffc867,0,.066,s*1.51,6.87,.119,.062)
   }
   batch(raft)
  }
  return raft
 })
 const port=harbor('home',0)
 function get(id:Region){
  if(!mounts.has(id))mounts.set(id,ride(scene,id))
  return mounts.get(id)!
 }
 function park(id:Region){
  const b=berths.find(b=>b.id===id)!
  const mount=get(id),root=mount.root
  root.rotation.set(0,-Math.PI/2,0)
  root.position.set(0,0,0)
  // Hold the feathers folded above the gunwale.
  const rate=id==='lava'?4.96:id==='ice'?6.15:id==='squirrel'?2.13:3.4
  root.userData.berthed=true
  mount.flap(1.97/rate)
  root.updateWorldMatrix(true,true)
  const sole=new Box3().setFromObject(root,true).min.y
  yard.add(root)
  root.userData.keel=sole
  const base=b.id==='moon'?port.y:tideLine+(draft(id)?-draft(id):.24)
  root.position.set(b.x,base-sole,b.z)
  root.visible=true
 }
 function release(id:Region){
  const mount=get(id)
  mount.root.userData.berthed=false
  scene.add(mount.root)
  return mount
 }
 let initialized=false
 function show(on:boolean,away?:Region,t=0){
  yard.visible=on
  if(on&&!initialized){
   for(const b of berths)if(b.id!==away)park(b.id)
   initialized=true
  }
  if(on)berths.forEach((b,i)=>{
   if(b.id==='moon')return
   const boat=mounts.get(b.id)?.root
   const y=tideLine+heave(b.x,b.z,t)
   const roll=.026*Math.sin(t*1.77+i)
   floats[i]!.position.y=y
   floats[i]!.rotation.x=roll
   if(!boat||boat.parent!==yard)return
   boat.position.y=y-boat.userData.keel+(draft(b.id)?-draft(b.id):.24)
   boat.rotation.x=roll
  })
 }
 return {show,park,release,get}
}
