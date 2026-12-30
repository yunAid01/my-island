import * as T from 'three'
import {batch,box,group,shape} from '../pets/toys.ts'
import {idleTubes,tubeAt,tubeSlots} from '../../world/waterpark/waterpark-tubes.ts'
import {aqua,coral,cream,navy,teal} from './parts.ts'

const ring=new T.TorusGeometry(.5,.17,10,28).rotateX(Math.PI/2),tints=[coral,0xffc95c,0x5bbcd6,0xf59ab5,teal]
const taken=new Set<number>()
// Asked for every frame that a pet sits in this place or is hopping towards it.
export const takeTube=(slot:number)=>{taken.add(slot)}
export function riverTubes(root:T.Group){
 const rings=new Map<number,{g:T.Group,size:number}>()
 let last=0
 function make(slot:number){
  const i=Math.floor(slot/4)%5,k=slot%4?(slot*3+1)%5:i,g=group(root)
  shape(g,ring,tints[k]!,0,0,0)
  for(let n=0;n<4;n++){const a=n*Math.PI/2;box(g,cream,.5*Math.cos(a),0,.5*Math.sin(a),.37,.36,.17).rotation.y=-a}
  if(slot===4)box(g,navy,0,.06,0,.2,.05,.2)
  if(slot===8)box(g,aqua,0,-.02,0,.84,.05,.84)
  batch(g)
  const made={g,size:slot%4?0:1};rings.set(slot,made);return made
 }
 const idle=new Set<number>(idleTubes)
 for(const slot of idle)make(slot)
 return (seconds:number,t:number)=>{
  const ease=1-Math.exp(-Math.max(0,Math.min(.1,t-last))*9);last=t
  for(let slot=0;slot<tubeSlots;slot++){
   const busy=taken.has(slot)
   if(!busy&&!rings.has(slot))continue
   const r=rings.get(slot)??make(slot)
   r.size+=((busy||idle.has(slot)?1:0)-r.size)*ease
   r.g.visible=r.size>.02
   if(!r.g.visible)continue
   const p=tubeAt(slot,seconds)
   r.g.scale.setScalar(r.size);r.g.position.set(p.x,p.y,p.z);r.g.rotation.set(p.pitch,seconds*.24+slot*1.3,p.roll)
  }
  taken.clear()
 }
}
