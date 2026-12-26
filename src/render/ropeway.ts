import {spanFor} from '../world/scale.ts'
import * as T from 'three'
import {batch,box,group} from './toys.ts'
import {span,rise} from '../world/harbor.ts'
import {deck,ropeBridge} from '../world/deck.ts'
import type {Region} from '../world/terrain.ts'
export function suspension(parent:T.Object3D,id:Region,seed:number){
 if(id!=='home'&&id!=='amazon')return
 const c=id==='home'?ropeBridge.x:0,w=id==='home'?ropeBridge.half:2.84*spanFor(id)
 const root=group(parent,c/span,0,0),n=Math.ceil(w*3.6)
 root.scale.set(1/span,1/rise,1/span)
 const level=(x:number)=>deck(id,seed,c+x,0)??0
 const planks=group(root)
 for(let i=0;i<n;i++){
  const x=((i+.5)*2/n-1)*w,h=level(x)
  const board=box(planks,i%3?0xac6737:0xd3894d,x,h-.08,0,w*2/n-.019,.16,3.18+.1*Math.sin(i))
  board.rotation.z=Math.atan2(level(x+.18)-level(x-.18),.36)
  for(const s of [-1,1]){
   if(i%5===0||i===n-1)box(planks,0x69422d,x,h+.51,s*1.52,.145,1.49,.145)
   const sag=.17*Math.sin(Math.PI*(i%5)/5)
   for(const y of [.55,1.18]){
    const rope=box(planks,0xe2bd75,x,h+y-sag,s*1.52,w*2/n+.045,.074,.078)
    rope.rotation.z=board.rotation.z-.19*Math.cos(Math.PI*(i%5)/5)
   }
  }
 }
 batch(planks)
 return (t:number)=>{planks.rotation.x=.018*Math.sin(t*1.73);planks.position.z=.063*Math.sin(t*1.73)}
}
