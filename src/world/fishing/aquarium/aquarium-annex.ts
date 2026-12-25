import {harbor} from '../../harbor.ts'
import type {Region} from '../../terrain.ts'

// The original museum is deliberately retained. This visitor gateway shares
// its exhibit and donation desk, on the existing public pier (not new land).
const port=harbor('home',0)
export const aquariumAnnex={x:port.x,y:port.y,z:port.start+.29,goalZ:port.start+1.45} as const
export function nearAquariumAnnex(id:Region,x:number,z:number){
 return id==='home'&&Math.abs(x-aquariumAnnex.x)<1.35&&z-aquariumAnnex.z>=.35&&z-aquariumAnnex.z<2.1
}
