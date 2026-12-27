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
// The new western cliff and the two beaches use the same trunk footprints.
const headlands:readonly (readonly [number,number,TrunkKind])[]=[
 [-83,-106,'birch'],[-91,-112,'maple'],[-96,-107,'birch'],[-106,-135,'pine'],[-113,-138,'pine'],
 [-128,-119,'birch'],[-136,-127,'pine'],[-87,-140,'willow'],[-120,-110,'maple'],
 [-94,133,'birch'],[-99,138,'maple'],[-86,151,'willow'],[-112,155,'birch'],[-126,139,'pine'],
 [92,132,'birch'],[98,144,'willow'],[110,158,'maple'],[116,156,'birch'],[131,151,'pine']
]
export const capeTrees=[
 ...planting.map(([i,dx,dz,kind])=>({x:capes[i]!.x+dx,z:capes[i]!.z+dz,kind})),
 ...headlands.map(([x,z,kind])=>({x,z,kind}))
]
export const nearCapeTree=(x:number,z:number,margin=0)=>Math.abs(x)>80&&capeTrees.some(p=>Math.hypot(x-p.x,z-p.z)<1.7+margin)
export const capeTreeBlocked=(x:number,z:number)=>Math.abs(x)>80&&capeTrees.some(p=>Math.hypot(x-p.x,z-p.z)<treeRadius(p.kind,groveScale(p.x/span,p.z/span)))
