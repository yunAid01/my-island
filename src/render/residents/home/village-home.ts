import type * as T from 'three'
import {dwelling,landing} from '../../dwellings.ts'
import {windowSpill} from '../../window-glow.ts'
import {group,box} from '../../toys.ts'
import {span,rise,ground} from '../../../world/journey.ts'
import {foundation} from '../../../world/community.ts'
import type {Region} from '../../../world/terrain.ts'
import {neighborCottage} from './neighbor-cottage.ts'

// A neighbour's house on its footing, with steps down to wherever the land is.
export function villageHome(houses:T.Group,spills:T.Group,id:Region,seed:number,p:{x:number,z:number},i:number){
 const x=p.x,z=p.z-1.45
 const y=ground(id,seed,x,z)
 if(y!==null&&id==='home'){
  const lot=group(houses,x/span,y/rise,z/span)
  lot.scale.set(1/span,1.41/rise,1/span)
  neighborCottage(lot,i)
  windowSpill(spills,x/span,(y+.05)/rise,(z+3.05)/span,4.6/span,3.7/span)
 }else if(id!=='home'){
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
}
