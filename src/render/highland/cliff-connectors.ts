import type {Joiner} from '../parts/house-kit.ts'
import {highlandLevel,northGuardConnectorPaths} from '../../world/homestead/highland.ts'
import {browRails} from '../../world/homestead/hill-brow.ts'
import {terrainMesh} from '../land/garden-terrain-sample.ts'
const stone=0xbb634b,cap=0xe9dcc2,wood=0xa46943,oak=0xc18b57,iron=0x5d645b
// Use the triangulated terrain that actually reaches the screen. The
// analytic bank can be several metres higher along the cut edge.
export function guardBase(x:number,z:number,sample:(x:number,z:number)=>number){
 let bottom=sample(x,z)
 for(const a of [-.23,.23])for(const b of [-.23,.23])bottom=Math.min(bottom,sample(x+a,z+b))
 return bottom-.12
}
export function guardFoot(k:Joiner,x:number,y:number,z:number,sample:(x:number,z:number)=>number){
 const bottom=Math.min(y-.14,guardBase(x,z,sample)),top=y+.405
 k.box(stone,x,(bottom+top)/2,z,.42,top-bottom,.42,undefined,.05)
 if(top-bottom>.75)k.box(0xe3d2b2,x,y-.16,z,.49,.13,.49)
}
type Rail=readonly (readonly [x:number,ground:number,z:number])[]
// A rail over uneven ground: posts on stone footings, and two rails that bend
// with them. The first and last posts can belong to whatever it joins.
export function guardRail(k:Joiner,points:Rail,sample:(x:number,z:number)=>number,shared:readonly [boolean,boolean]=[true,true]){
 // Supports are embedded in the actual graded bank, not floating along a flat plane.
 for(const [x,y,z] of points.slice(shared[0]?1:0,shared[1]?-1:undefined)){
  guardFoot(k,x,y,z,sample)
  k.box(cap,x,y+.42,z,.47,.13,.47,undefined,.04)
  k.box(wood,x,y+.72,z,.17,.61,.17)
  k.box(oak,x,y+1.04,z,.24,.13,.24)
 }
 for(const h of [.52,1.04])k.tube(h>.8?wood:iron,h>.8?.075:.035,points.map(([x,y,z])=>[x,y+h,z]),7)
 for(let i=1;i<points.length;i++){
  const [a,b,c]=points[i-1]!,[x,y,z]=points[i]!,n=Math.max(2,Math.ceil(Math.hypot(x-a,z-c)/.64))
  for(let j=1;j<n;j++){const t=j/n;k.pole(iron,a+(x-a)*t,b+(y-b)*t+.77,c+(z-c)*t,.035,.49)}
 }
}
export function northCliffConnectors(k:Joiner,sample=terrainMesh(false)){
 for(const path of northGuardConnectorPaths)
  guardRail(k,path.map(([x,z],i)=>[x,i===0||i===path.length-1?highlandLevel:sample(x,z),z]),sample)
}
export function browGuards(k:Joiner,sample=terrainMesh(false)){
 for(const {points,shared,start=highlandLevel} of browRails())
  guardRail(k,points.map(([x,z],i)=>[x,shared[i?1:0]&&(i===0||i===points.length-1)?i?highlandLevel:start:sample(x,z),z]),sample,shared)
}
