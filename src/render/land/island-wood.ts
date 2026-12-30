import type {IslandId} from '../../world/land/islands.ts'
import type {WoodKind} from '../../world/land/island-trees.ts'
import {woodlandGeometry} from '../plants/woodland.ts'
import {palmTree} from '../trees/palm.ts'
import {repaint} from '../trees/repaint.ts'

// Every island dresses the same trees in its own leaves.
const foliage:Record<IslandId,Partial<Record<WoodKind,[number,number]>>>={
 lava:{maple:[0xb42023,0xffc129],pine:[0x482337,0xbd5341],birch:[0x982638,0xff9851]},
 sky:{maple:[0xdf5387,0xffead9],willow:[0x37aaa7,0xaffece]},
 ice:{pine:[0x21647f,0xf1ffff],birch:[0x5091c4,0xf2ffff],willow:[0x6982bb,0xd2eeff]},
 amazon:{maple:[0x126641,0x9bcd38],birch:[0x136745,0x66cc75]},
 deep:{willow:[0x205ba6,0x7cfff1],maple:[0xab3673,0xffbd84],pine:[0x5844b5,0xf790ff]},
 desert:{birch:[0x536826,0xe7cf48],willow:[0x347953,0xabcb53]},
 squirrel:{},
 moon:{birch:[0x7963bd,0xffecfd],pine:[0x373984,0x9dcbff],willow:[0x584591,0xe7c7ff]}
}
export function islandWood(id:IslandId,kind:WoodKind,bare=false){
 if(kind==='palm')return palmTree(!bare).clone()
 const g=woodlandGeometry(kind),palette=foliage[id][kind]
 return palette?repaint(g,...palette):g
}
