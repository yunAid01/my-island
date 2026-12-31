import {groves} from '../homes/home.ts'
import {span} from '../land/scale.ts'
import {grovePlanting,groveScale} from '../land/tree-footprint.ts'
import {capeTrees} from '../homestead/cape-trees.ts'
import {highlandTrees} from '../homestead/highland.ts'
import {stationTreeMap,westStationLayout} from '../homestead/station-layout.ts'
import {groundTrees} from '../sports/ground-plan.ts'
import {greenTrees} from '../homestead/harbor-green.ts'
import {quayProps} from '../harbor-town/quay.ts'
import {trees} from '../land/walk.ts'
import {fruitTrees} from '../shops/provisions.ts'
import type {WoodKind} from '../land/island-trees.ts'

// Every tree that stands by itself on 꾸익섬 can be felled, and every fruit tree
// can be picked. The number is its place in this list for good: saves count the
// trees after the ten round the plaza by it, so new trees only join at the end.
export type HomeTree={
 id:number,x:number,z:number,kind:WoodKind|'fruit',
 // A place in `fruitTrees`, or -1 for a tree without fruit.
 fruit:number,
 size:number,turn:number,
 // Metres above the plaza where the ground under it is not lawn.
 lift?:number
}
export const villageCount=trees.length
export const villageFruit=[0,4,3,0,1,5,2,7,6,0] as const
const onHill=[0,5,4,2,3,7,1,6] as const,onGreen=[1,2,4,0,6,3,5] as const
function plant():readonly HomeTree[]{
 const rows:Omit<HomeTree,'id'>[]=trees.map(([u,v],i)=>({x:u*span,z:v*span,kind:'fruit',fruit:villageFruit[i]!,size:1.06,turn:i*2.4,lift:0}))
 for(const {x,z,kind} of [...groves.map(([u,v],i)=>({x:u*span,z:v*span,kind:grovePlanting[i]!})),...capeTrees])
  rows.push({x,z,kind,fruit:-1,size:groveScale(x/span,z/span),turn:x/span*2.4+z/span})
 highlandTrees.forEach(([a,b],i)=>{
  const [x,z]=stationTreeMap(a,b)
  rows.push({x,z,kind:'fruit',fruit:onHill[i%8]!,size:.9+.14*Math.sin(i*2.3),turn:x*3+z})
 })
 greenTrees.forEach(([x,z],i)=>rows.push({x,z,kind:'fruit',fruit:onGreen[i]!,size:.95,turn:x*3+z}))
 // The harbour's palms root in their planters.
 quayProps.filter(p=>p.id==='palm').forEach((p,i)=>rows.push({x:p.x,z:p.z,kind:'palm',fruit:-1,size:.66+.07*(i%3),turn:i*2.1+.4,lift:.4}))
 groundTrees.forEach(([x,z,fruit])=>rows.push({x,z,kind:'fruit',fruit,size:.95+.12*Math.sin(x),turn:x*3+z}))
 return rows.map((row,id)=>({id,...row}))
}
// The station's layout moves two hill trees and is chosen before the island is built.
const known=new Map<boolean,readonly HomeTree[]>()
export function homeTrees(){
 const west=westStationLayout()
 let all=known.get(west)
 if(!all)known.set(west,all=plant())
 return all
}
const species={pine:'소나무',maple:'단풍나무',willow:'버드나무',birch:'자작나무',palm:'야자나무'} as const
export const treeName=(t:Pick<HomeTree,'kind'>&{fruit?:number})=>t.kind==='fruit'?fruitTrees[t.fruit!]!.name+'나무':species[t.kind]
