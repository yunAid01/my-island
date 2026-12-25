import type * as T from 'three'
import {berths,boardwalk} from '../world/marina.ts'
import type {Region} from '../world/terrain.ts'
import {carve} from './carvings.ts'
import {batch,box,group} from './toys.ts'

const plank=[0xfff7e8,0xe6efeb],beam=0x89acb4,brass=0xffdc83,sea=0x3678b6
// One long boardwalk across the pier; every island's boat lies along it in a
// single line. `start` is where the pier's own coordinates begin.
export function berthRow(port:T.Group,start:number,trim:Record<Region,number>){
 const g=group(port),{half,back,front}=boardwalk,z=(back+front)/2-start,d=front-back,n=Math.round(half*2/.5)
 for(let i=0;i<n;i++){
  const x=-half+(i+.5)*half*2/n
  if(Math.abs(x)>1.86)box(g,plank[i%3?0:1]!,x,-.117,z,half*2/n-.014,.23,d)
 }
 for(const s of [-1,1]){
  for(const e of [-1,1]){
   box(g,beam,s*(half+1.84)/2,-.33,z+e*(d/2-.2),half-1.84,.24,.22)
   box(g,sea,s*(half+1.84)/2,.003,z+e*(d/2-.2),half-1.84,.016,.1)
  }
  box(g,beam,s*(half+.03),-.12,z,.07,.27,d)
 }
 for(const b of berths){
  const deck=group(g,b.x,0,b.z-start),near=front-b.z
  // The train rests on boards of its own; everything else floats.
  if(b.id==='moon')for(let k=-3;k<=3;k++)box(deck,plank[k%2?0:1]!,0,-.13,k*.42,8.59,.25,.413)
  for(const x of [-4.4,4.4]){
   box(deck,beam,x,-3.8,near-.1,.25,8.3,.25);box(deck,trim[b.id],x,.42,near-.1,.36,.2,.36);box(deck,brass,x,.6,near-.1,.22,.17,.22)
   box(deck,beam,x,-3.8,2.9,.24,8.34,.24);box(deck,trim[b.id],x,.28,2.9,.34,.24,.34);carve('spark',deck,0xffea9b,x,.65,2.9,.18,.23,.18)
  }
  box(deck,beam,0,-3.9,back-b.z+.12,.24,7.9,.24)
  // Slack mooring lines run from the boardwalk down to the raft.
  if(b.id!=='moon')for(const s of [-1,1]){
   const line=group(deck,s*2.3,-.12,near)
   for(let part=0;part<5;part++){
    const v=(part+.5)/5,drop=-1.15*v-.3*Math.sin(Math.PI*v),run=-near-1.25
    box(line,0xeac990,0,drop,v*run,.06,.06,run/5*1.35).rotation.x=Math.atan((1.15+.94*Math.cos(Math.PI*v))/run)
   }
  }
 }
 // Lamps stand on the landward edge, between the boats.
 for(let i=0;i<4;i++)for(const s of [-1,1]){
  const x=s*(6.4+9.1*i+4.55),at=group(g,Math.sign(x)*Math.min(half-.4,Math.abs(x)),0,back-start+.22)
  box(at,0xfff6e2,0,.3,0,.34,.62,.34);box(at,sea,0,1.1,0,.13,1.2,.13);box(at,0xecac48,0,1.72,0,.38,.1,.38);box(at,0xffe4a4,0,1.96,0,.3,.4,.3);carve('cap',at,sea,0,2.24,0,.3,.16,.3)
 }
 batch(g)
}
