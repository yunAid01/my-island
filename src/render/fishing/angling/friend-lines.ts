import type * as T from 'three'
import type {FishingPose} from '../../../world/talk/pair.ts'
import {fish} from '../../../world/fishing/catalog/fishing.ts'
import {readGear} from '../../../world/fishing/gear/fishing-gear.ts'
import {celebrate} from '../../../world/quests/celebrate.ts'
import {angling} from './angling.ts'

/** Draws a friend's rod, float and catch, and answers how high they hop for joy.
 *  Everyone has a line of their own, made the first time they cast, so all may fish at once. */
export function friendLines(scene:T.Scene){
 const lines=new Map<T.Object3D,ReturnType<typeof angling>>()
 return (actor:T.Group,p?:FishingPose,elapsed=0,gear?:string)=>{
  let line=lines.get(actor)
  if(!p){line?.(actor,'idle',0,0,0);return}
  if(!line)lines.set(actor,line=angling(scene))
  const seconds=p.seconds+elapsed,spec=p.species===undefined?undefined:fish[p.species]
  line(actor,p.phase,seconds,p.level,spec?.color??0,p.distance,spec?.name,p.net,p.insect,readGear(gear))
  if(p.phase==='caught')return celebrate(seconds)
 }
}
export type FriendLine=ReturnType<typeof friendLines>
