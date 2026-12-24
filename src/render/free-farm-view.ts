import {Group,type Object3D} from 'three'
import {bed} from './crops.ts'
import {group,batch} from './toys.ts'
import {ground} from '../world/journey.ts'
import {stage} from '../world/settlement.ts'
import {regionLimit,type FreePlot} from '../world/free-farm-save.js'
import type {Region} from '../world/terrain.ts'

// Bounded reusable slots so revisiting islands or restoring beds cannot
// accumulate geometries, materials or hidden plant meshes.
export function freeFarmView(scene:Object3D){
 const root=new Group();root.name='private-free-farms';scene.add(root)
 const slots:{g:Group,draw:ReturnType<typeof bed>}[]=[]
 return (region:Region,seed:number,plots:readonly FreePlot[],now:number,t:number,visible:boolean)=>{
  root.visible=visible
  if(!visible)return
  const local=plots.filter(p=>p.region===region&&p.seed===seed).slice(0,regionLimit)
  local.forEach((p,i)=>{
   let slot=slots[i]
   if(!slot){
    const g=group(root),frame=group(g),draw=bed(g,frame,0,0,0)
    batch(frame);slot={g,draw};slots[i]=slot
   }
   const y=ground(region,seed,p.x,p.z)
   slot.g.visible=y!==null
   if(y!==null){
    slot.g.position.set(p.x,y+.03,p.z)
    slot.draw(stage(p,now),p.crop,t)
   }
  })
  slots.slice(local.length).forEach(({g})=>g.visible=false)
 }
}