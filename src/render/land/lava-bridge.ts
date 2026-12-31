import type * as T from 'three'
import {lavaFlow} from '../../world/land/lava-flow.ts'
import {islandPaths} from '../../world/land/island-paths.ts'
import {stillGround as ground} from '../../world/travel/journey.ts'
import {box,group} from '../pets/toys.ts'

type Point={x:number,z:number}
const gap=.3
// Stretches where a road has no way around the lava, as evenly spaced points.
export function lavaCrossings(seed:number){
 const {lines,lots}=islandPaths('lava',seed),found:Point[][]=[]
 for(const line of lines.slice(1)){
  let span:Point[]=[],rest=9
  const close=()=>{if(span.length>4)found.push(span.slice(0,span.length-Math.max(0,rest-3)));span=[];rest=9}
  const recent:Point[]=[]
  for(let i=1;i<line.length;i++){
   const a=line[i-1]!,b=line[i]!,n=Math.max(1,Math.round(Math.hypot(b.x-a.x,b.z-a.z)/gap))
   for(let k=0;k<n;k++){
    const p={x:a.x+(b.x-a.x)*k/n,z:a.z+(b.z-a.z)*k/n}
    // Widen the test to both verges, so a glancing channel is spanned too.
    const vx=(b.z-a.z)/(n*gap)*1.3,vz=(a.x-b.x)/(n*gap)*1.3
    const hot=Math.max(lavaFlow(seed,p.x,p.z,lots),lavaFlow(seed,p.x+vx,p.z+vz,lots),lavaFlow(seed,p.x-vx,p.z-vz,lots))>-.03
    if(hot){
     if(!span.length)span.push(...recent)
     span.push(p);rest=0
    }else if(span.length){
     span.push(p)
     if(++rest>6)close()
    }
    recent.push(p);if(recent.length>3)recent.shift()
   }
  }
  close()
 }
 return found
}

// Basalt slabs laid across the channel, with a kerb on both sides and squat
// posts at the ends. Each slab rests on the slope it crosses, so walking over
// the bridge follows exactly the same ground as before.
export function lavaBridges(root:T.Object3D,seed:number){
 const basalt=[0x7d6a70,0x8d777a,0x6f5d66],kerb=0x54454f,brass=0xf0a24a,laid:Point[]=[]
 const y=(x:number,z:number)=>ground('lava',seed,x,z)??0
 for(const points of lavaCrossings(seed)){
  const slabs:Point[]=[]
  points.forEach((p,i)=>{if(i%2===0)slabs.push(p)})
  slabs.forEach((p,i)=>{
   if(laid.some(q=>Math.hypot(q.x-p.x,q.z-p.z)<.45))return
   const a=slabs[Math.max(0,i-1)]!,b=slabs[Math.min(slabs.length-1,i+1)]!
   const dx=b.x-a.x,dz=b.z-a.z,d=Math.hypot(dx,dz)||1,ux=dx/d,uz=dz/d
   const pitch=Math.atan2(y(p.x+ux*.5,p.z+uz*.5)-y(p.x-ux*.5,p.z-uz*.5),1)
   const roll=Math.atan2(y(p.x+uz*1.4,p.z-ux*1.4)-y(p.x-uz*1.4,p.z+ux*1.4),2.8)
   const step=group(root,p.x,y(p.x,p.z),p.z)
   step.name='lava-bridge'
   step.rotation.set(-pitch,Math.atan2(ux,uz),roll,'YXZ')
   box(step,basalt[i%3]!,0,-.045,0,3.5,.22,.64)
   box(step,kerb,0,-.23,0,3.3,.26,.67)
   for(const s of [-1,1]){
    box(step,kerb,1.71*s,.13,0,.3,.3+.03*(i%2),.62)
    if(i===0||i===slabs.length-1){
     box(step,basalt[1]!,1.71*s,.38,0,.44,.8,.44)
     box(step,brass,1.71*s,.8,0,.5,.1,.5)
     box(step,kerb,1.71*s,.91,0,.32,.16,.32)
    }
   }
  })
  laid.push(...slabs)
 }
}
