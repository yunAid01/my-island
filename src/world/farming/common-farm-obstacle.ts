import {blocksDecor} from '../plaza/village-decor.ts'
import type {Settlement} from '../land/settlement.ts'
import type {Region} from '../land/terrain.ts'
import type {FreePlot} from './free-farm-save.js'
import {savedIn} from '../homestead/isle-frame.ts'

// Is there a bed at this place, given in world metres?
export function coversBed(plots:readonly FreePlot[]|undefined,region:Region,seed:number,u:number,v:number){
 const at=plots?.length?savedIn(region,{x:u,z:v}):undefined
 return !!at&&plots!.some(p=>p.region===region&&p.seed===seed&&Math.abs(p.x-at.x)<1.2&&Math.abs(p.z-at.z)<1.2)
}

// Persisted obstacles available for this physical archive. Static soil, water,
// roads and landmarks are independently checked by canTill/freeJoin.
export function commonFarmObstacle(homes:readonly Settlement[],region:Region,seed:number){
 return (x:number,z:number)=>homes.some(home=>
  (region==='home'&&seed===0&&blocksDecor(home.decor,x,z))||
  coversBed(home.freePlots,region,seed,x,z))
}
