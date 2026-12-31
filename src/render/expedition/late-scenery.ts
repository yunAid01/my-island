import type * as T from 'three'
import type {IslandId} from '../../world/land/islands.ts'
import {raftNews} from '../../world/expedition/raft-riders.ts'

type Scene=ReturnType<typeof import('./raft-scene.ts').raftScene>
/** The rafts arrive a moment after the island itself, and tell anyone at a landing how long to wait. */
export function rafts(parent:T.Object3D,seed:number){
 let scene:Scene|undefined
 void import('./raft-scene.ts').then(m=>{scene=m.raftScene(parent,seed)},()=>{/* The next visit tries again; the landings work without the picture. */})
 return (t:number,player?:T.Vector3)=>{scene?.(t);return player&&raftNews(seed,player,t)}
}
/** The benches at the end of the stepping stones come just as late. */
export const benches=(parent:T.Object3D,id:IslandId,seed:number)=>{void import('./lookout-benches.ts').then(m=>m.lookoutBenches(parent,id,seed),()=>{})}
