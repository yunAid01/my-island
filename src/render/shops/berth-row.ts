import type * as T from 'three'
import {quays} from '../../world/harbor-town/quay.ts'
import {berths} from '../../world/harbor/marina.ts'
import type {Region} from '../../world/land/terrain.ts'
import {carve} from '../parts/carvings.ts'
import {batch,box,group} from '../pets/toys.ts'

const plank=[0xfff7e8,0xe6efeb],beam=0x89acb4,brass=0xffdc83
// Mooring for the line of island boats along the quay wall. `start` is where
// the pier's own coordinates begin.
export function berthRow(port:T.Group,start:number,trim:Record<Region,number>){
 const g=group(port),wall=quays.plaza.front+.42
 const pile=(x:number,z:number,color:number,star:boolean)=>{
  box(g,beam,x,-3.8,z,.25,8.3,.25);box(g,color,x,.42,z,.36,.2,.36)
  if(star)carve('spark',g,0xffea9b,x,.75,z,.18,.23,.18)
  else box(g,brass,x,.6,z,.22,.17,.22)
 }
 berths.forEach((b,i)=>{
  const z=b.z-start,near=wall-b.z
  // Piles in the owner's colour mark the lane between one boat and the next.
  pile(b.x-2.9,z+near+.5,trim[b.id],false);pile(b.x-2.9,z+4.2,trim[b.id],true)
  if(i===berths.length-1){pile(b.x+2.9,z+near+.5,trim[b.id],false);pile(b.x+2.9,z+4.2,trim[b.id],true)}
  // The train rests on boards of its own; everything else floats.
  if(b.id==='moon'){for(let k=0;k<20;k++)box(g,plank[k%3?0:1]!,b.x,-.13,z-4.4+(k+.5)*.44,3.3,.25,.425);return}
  // Slack lines run from the quay wall down to the stern.
  for(const s of [-1,1]){
   const line=group(g,b.x+s*1.1,-.12,z+near),run=-near-3.45
   for(let part=0;part<5;part++){
    const v=(part+.5)/5,drop=-1.15*v-.2*Math.sin(Math.PI*v)
    box(line,0xeac990,0,drop,v*run,.06,.06,run/5*1.6).rotation.x=Math.atan((1.15+.63*Math.cos(Math.PI*v))/run)
   }
  }
 })
 batch(g)
}
