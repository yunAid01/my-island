import type * as T from 'three'
import {group} from '../pets/toys.ts'
import {neighborCottage} from '../residents/home/neighbor-cottage.ts'
import {windowSpill} from '../parts/window-glow.ts'
import {homeHeight} from '../../world/homes/home.ts'
import {homeSolid} from '../../world/homestead/sites.ts'
import {ground,rise,span} from '../../world/travel/journey.ts'

// One cottage of the home island with its evening light on the lawn. The two
// big homes on the capes stand on ground nobody can walk through.
export function cottageLot(houses:T.Group,spills:T.Group,seed:number,i:number,x:number,z:number){
 const big=homeSolid(x,z),y=big?homeHeight(x/span,z/span)*rise:ground('home',seed,x,z)
 if(y===null)return
 const lot=group(houses,x/span,y/rise,z/span)
 if(big)lot.scale.set(.38,.66,.38);else lot.scale.set(1/span,1.41/rise,1/span)
 neighborCottage(lot,i)
 if(big)windowSpill(spills,x/span,(y+.05)/rise,(z+6.9)/span,9.6/span,6.4/span)
 else windowSpill(spills,x/span,(y+.05)/rise,(z+3.05)/span,4.6/span,3.7/span)
}
