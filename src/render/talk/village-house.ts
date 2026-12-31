import type * as T from 'three'
import type {IslandId} from '../../world/land/islands.ts'
import {foundation} from '../../world/talk/community.ts'
import {homeFooting} from '../../world/residents/roster/isle-homes.ts'
import {rise,span,walkingGround} from '../../world/travel/journey.ts'
import {dwelling,landing} from '../homes/dwellings.ts'
import {box,group} from '../pets/toys.ts'

/** One neighbour's house on a travel island, with its base and front steps down to the ground. */
export function villageHouse(houses:T.Group,id:IslandId,seed:number,i:number,x:number,z:number){
 const {high,low}=homeFooting(id,seed,x,z)??foundation(id,seed,x,z)!
 const house=group(houses,x/span,(high+.05)/rise,z/span)
 house.scale.set(1/span,1/rise,1/span)
 dwelling(house,id,i)
 const stone=id==='ice'||id==='sky'?0xbed7ea:id==='deep'||id==='moon'?0x8f8fc0:id==='desert'?0xe0b486:0xa98468
 const depth=high-low+.27
 landing(house,id,depth,i)
 for(let j=0;j<4;j++){
  const h=(high+.05-walkingGround(id,seed,x,z+2.8)!)*(j+1)/5
  box(house,stone,0,-(depth+h)/2,1.41+.34*j,1.27+.11*j,depth-h,.35)
 }
}
