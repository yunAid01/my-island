import type {Stand} from '../../world/shops/shop-interiors.ts'
import {caveGround} from './cave/ground.ts'
import {caveShell} from './cave/shell.ts'

export function mineCavern(x:number,z:number,stands:readonly Stand[]=[]){return [caveShell(x,z),caveGround(x,z,stands)] as const}
