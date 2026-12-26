import type {Joiner} from '../house-kit.ts'
import {highlandLevel,northGuardConnectorPaths} from '../../world/homestead/highland.ts'
import {coastBed} from './shore-stairs-rocks.ts'
const stone=0xa8a497,cap=0xc4beb0,wood=0xa46943,oak=0xc18b57,iron=0x5d645b
export function northCliffConnectors(k:Joiner){
 for(const path of northGuardConnectorPaths){
  const points=path.map(([x,z],i)=>[x,i===0||i===path.length-1?highlandLevel:coastBed(x,z),z] as const)
  // Endpoints use the existing stair and rim posts. Infill supports are
  // embedded in the actual graded bank, not floating along a flat plane.
  for(const [x,y,z] of points.slice(1,-1)){
   k.box(stone,x,y+.12,z,.42,.56,.42,undefined,.05)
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
}
