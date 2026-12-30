import {nearPoints} from '../land/near.ts'
import {capes} from './capes.ts'
import {groveScale,treeRadius,type TrunkKind} from '../land/tree-footprint.ts'
import {span} from '../land/scale.ts'

// A few trees at the back and along the outer side of each home, so that the
// middle of the plot and the view over the yard stay free for its owner.
const planting:readonly (readonly [cape:number,dx:number,dz:number,kind:TrunkKind])[]=[
 [0,-15,-13,'maple'],[0,10,-16,'birch'],[0,-18,5,'willow'],[0,14,12,'birch'],
 [1,15,-13,'birch'],[1,-9,-17,'pine'],[1,18,5,'maple'],[1,-15,13,'birch'],
 [2,-15,-11,'willow'],[2,11,-14,'maple'],[2,-18,7,'birch'],[2,14,13,'pine'],
 [3,14,-11,'pine'],[3,-10,-15,'birch'],[3,18,6,'willow'],[3,-13,11,'pine'],
 // On the wider lawn round each home.
 [0,-48,-6,'pine'],[0,-26,50,'maple'],[0,-22,44,'birch'],[0,12,30,'pine'],
 [1,50,-26,'maple'],[1,46,14,'pine'],[1,40,42,'birch'],[1,-14,40,'maple'],
 [2,-48,-32,'birch'],[2,-48,-2,'maple'],[2,-30,26,'pine'],[2,24,-36,'willow'],
 [3,38,-32,'maple'],[3,42,10,'birch'],[3,24,34,'pine'],[3,-20,26,'maple']
]
// The new meadows use the same trunk footprints on either side of the track.
const headlands:readonly (readonly [number,number,TrunkKind])[]=[
 [-94,13,'birch'],[-100,10,'maple'],[-97,-18,'birch'],[-93,-22,'pine'],[-86,-25,'pine'],
 [-81,17,'birch'],[-84,28,'pine'],[-89,29,'willow'],[-87,-15,'maple'],
 [-91,47,'birch'],[-85,19,'maple'],[-83,-24,'willow'],[-92,-16,'birch'],[-83,13,'pine'],
 // In loose rows along the two long arms and over the low land under the hill.
 [-86,92,'pine'],[-62,100,'birch'],[-84,116,'maple'],[-65,122,'pine'],[-80,142,'birch'],[-62,148,'maple'],[-79,164,'pine'],[-64,172,'birch'],
 [-48,189.5,'maple'],[-34,177,'birch'],[-28,190,'pine'],[-10,180.8,'maple'],[4,189.5,'birch'],
 // Six that stood where the culture street is now took new
 // places further up the east meadow; saves count trees by their place in this list.
 [86,84,'maple'],[94,34,'birch'],[90,70,'maple'],[102,24,'pine'],[84,32,'birch'],[92,23,'maple'],
 [-28,-163,'birch'],[-36,-182,'maple'],[-28,-196,'pine'],[-26,-178,'birch'],[-7,-176,'maple'],[-9,-184,'birch'],
 [96,4,'birch'],[100,10,'willow'],[111,-6,'maple'],[110,14,'birch'],[90,-19,'pine']
]
export const capeTrees=[
 ...planting.map(([i,dx,dz,kind])=>({x:capes[i]!.x+dx,z:capes[i]!.z+dz,kind})),
 ...headlands.map(([x,z,kind])=>({x,z,kind}))
]
const away=(x:number,z:number)=>Math.abs(x)>80||z>84||z<-160
const nearTree=nearPoints(capeTrees.map(p=>[p.x,p.z]))
export const nearCapeTree=(x:number,z:number,margin=0)=>away(x,z)&&nearTree(x,z,1.7+margin)
const trunks=capeTrees.map(p=>[p.x,p.z,treeRadius(p.kind,groveScale(p.x/span,p.z/span))] as const)
export const capeTreeBlocked=(x:number,z:number)=>away(x,z)&&trunks.some(([a,b,r])=>Math.abs(x-a)<r&&Math.hypot(x-a,z-b)<r)
