import {blocksDecor} from '../village-decor.ts'
import type {Settlement} from '../settlement.ts'
import type {Region} from '../terrain.ts'

// Persisted obstacles available for this physical archive. Static soil, water,
// roads and landmarks are independently checked by canTill/freeJoin.
export function commonFarmObstacle(homes:readonly Settlement[],region:Region,seed:number){
 return (x:number,z:number)=>homes.some(home=>
  (region==='home'&&seed===0&&blocksDecor(home.decor,x,z))||
  home.freePlots?.some(p=>p.region===region&&p.seed===seed&&Math.abs(p.x-x)<1.2&&Math.abs(p.z-z)<1.2))
}
