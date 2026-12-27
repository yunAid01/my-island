import {capes} from './capes.ts'
import {groveScale,treeRadius,type TrunkKind} from '../tree-footprint.ts'
import {span} from '../scale.ts'

// A few trees at the back and along the outer side of each home, so that the
// middle of the plot and the view over the yard stay free for its owner.
const planting:readonly (readonly [cape:number,dx:number,dz:number,kind:TrunkKind])[]=[
 [0,-15,-13,'maple'],[0,10,-16,'birch'],[0,-18,5,'willow'],[0,14,12,'birch'],
 [1,15,-13,'birch'],[1,-9,-17,'pine'],[1,18,5,'maple'],[1,-15,13,'birch'],
 [2,-15,-11,'willow'],[2,11,-14,'maple'],[2,-18,7,'birch'],[2,14,13,'pine'],
 [3,14,-11,'pine'],[3,-10,-15,'birch'],[3,18,6,'willow'],[3,-13,11,'pine']
]
// The new meadows use the same trunk footprints on either side of the track.
const headlands:readonly (readonly [number,number,TrunkKind])[]=[
 [-94,13,'birch'],[-100,10,'maple'],[-97,-18,'birch'],[-93,-22,'pine'],[-86,-25,'pine'],
 [-81,17,'birch'],[-84,28,'pine'],[-89,29,'willow'],[-87,-15,'maple'],
 [-91,47,'birch'],[-85,19,'maple'],[-83,-24,'willow'],[-92,-16,'birch'],[-83,13,'pine'],
 [96,4,'birch'],[100,10,'willow'],[111,-6,'maple'],[110,14,'birch'],[90,-19,'pine']
]
export const capeTrees=[
 ...planting.map(([i,dx,dz,kind])=>({x:capes[i]!.x+dx,z:capes[i]!.z+dz,kind})),
 ...headlands.map(([x,z,kind])=>({x,z,kind}))
]
export const nearCapeTree=(x:number,z:number,margin=0)=>Math.abs(x)>80&&capeTrees.some(p=>Math.hypot(x-p.x,z-p.z)<1.7+margin)
export const capeTreeBlocked=(x:number,z:number)=>Math.abs(x)>80&&capeTrees.some(p=>Math.hypot(x-p.x,z-p.z)<treeRadius(p.kind,groveScale(p.x/span,p.z/span)))
