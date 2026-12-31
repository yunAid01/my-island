import {setRaftClock} from '../../world/expedition/raft.ts'
import {carried,friendAboard} from '../../world/expedition/raft-riders.ts'
import {stillGround} from '../../world/travel/journey.ts'
import type {Region} from '../../world/land/terrain.ts'
import type {Object3D} from 'three'

type Actor={root:Object3D}
// Before anybody takes a step the rafts of 아마존섬 move on, and whoever stands
// on one goes with it. Both players of this screen, friends by their last news.
export function raftCarry(){
 let last:number|undefined,where=-1
 return (id:Region,seed:number,seconds:number,mine:readonly Actor[],friends:readonly Actor[])=>{
  if(id!=='amazon'){if(last!==undefined){setRaftClock(undefined);last=undefined}return}
  if(where===seed&&last!==undefined)for(const {root} of mine){
   const p=root.position,on=carried(seed,p,last,seconds)
   if(on){p.set(on.x,on.y,on.z);root.rotation.y+=on.turn}
  }
  setRaftClock(seconds,seed);last=seconds;where=seed
  for(const {root} of friends){
   const p=root.position
   if(!root.visible||stillGround(id,seed,p.x,p.z)!==null)continue
   const on=friendAboard(seed,p);if(on)p.set(on.x,on.y,on.z)
  }
 }
}
