import type {Scene} from 'three'
import type {IslandId} from '../../world/land/islands.ts'
import type {Slow} from '../../world/slow-work.ts'
import {raisingRetreat,type RetreatView} from './retreat-view.ts'

// The villa, field and forge of the island somebody is on the way to. They are
// built a little per frame during the crossing, and taken over on arrival.
type Ahead={id:IslandId,seed:number,work:Slow<RetreatView>,view?:RetreatView}
let ahead:Ahead|undefined
function step(a:Ahead){
 const {done,value}=a.work.next()
 if(done)a.view=value
}
export function* prepareRetreat(id:IslandId,seed:number):Slow<void>{
 if(ahead?.id!==id||ahead.seed!==seed){
  ahead?.view?.dispose()
  ahead={id,seed,work:raisingRetreat(id,seed)}
 }
 for(const mine=ahead;ahead===mine&&!mine.view;){step(mine);yield}
}
export function retreatScenery(scene:Scene,id:IslandId,seed:number){
 const a=ahead?.id===id&&ahead.seed===seed?ahead:{id,seed,work:raisingRetreat(id,seed)} as Ahead
 while(!a.view)step(a)
 if(a===ahead)ahead=undefined
 scene.add(a.view.root)
 return a.view
}
