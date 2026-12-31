import type * as T from 'three'
import type {Region} from '../../world/land/terrain.ts'
import {foundation} from '../../world/talk/community.ts'
import {ground,rise,span} from '../../world/travel/journey.ts'
import {box,group} from '../pets/toys.ts'
import {cottageLot} from './cottage-lot.ts'
import {dwelling,landing} from './dwellings.ts'

/** The house of one resident, with the steps that lead down from its door. */
export function residentLot(houses:T.Group,spills:T.Group,id:Region,seed:number,i:number,at:{x:number,z:number}){
 const x=at.x,z=at.z-1.45
 if(id==='home'){cottageLot(houses,spills,seed,i,x,z);return}
 const {high,low}=foundation(id,seed,x,z)!
 const house=group(houses,x/span,(high+.05)/rise,z/span)
 house.scale.set(1/span,1/rise,1/span)
 dwelling(house,id,i)
 const stone=id==='ice'||id==='sky'?0xbed7ea:id==='deep'||id==='moon'?0x8f8fc0:id==='desert'?0xe0b486:0xa98468
 const depth=high-low+.27
 landing(house,id,depth,i)
 for(let j=0;j<4;j++){
  const h=(high+.05-ground(id,seed,x,z+2.8)!)*(j+1)/5
  box(house,stone,0,-(depth+h)/2,1.41+.34*j,1.27+.11*j,depth-h,.35)
 }
}
