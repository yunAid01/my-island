import {petStride} from '../../world/pets/pet-looks.ts'
import type * as T from 'three'
import type {Floor} from '../../world/park/parade.ts'
import {idleAct} from '../../world/pet-commands/idle-acts.ts'
import {patience,planPlay,span,type Other,type Part,type Pet} from '../../world/pet-commands/idle-plan.ts'
import {idleProps} from './idle-props.ts'
import type {Chasing,commandStage} from './stage.ts'

type Point={x:number,z:number}
/** One owner's pets amusing themselves. It starts when the owner has stood
 * still for a moment and is over with their first step or order. */
export function idling(scene:T.Object3D,stage:ReturnType<typeof commandStage>,role:number){
 let props:ReturnType<typeof idleProps>|undefined,anchor:Point={x:NaN,z:NaN},since=Infinity,key='',parts=new Map<number,Part>(),game={},u=0,until=0
 /** Start waiting again, not before `extra` after a call to come here. */
 function stop(extra=0){since=Infinity;until=Math.max(until,extra);key='';parts.clear();props?.hide()}
 function acts(pets:readonly Pet[],owner:Point,others:readonly Other[],seconds:number,now:number,floor:Floor):Chasing|undefined{
  if(!(Math.hypot(owner.x-anchor.x,owner.z-anchor.z)<.12)){anchor={x:owner.x,z:owner.z};stop();return}
  since=Math.min(since,now)
  if(now-since<patience||now<until||!pets.length)return
  const block=Math.floor(seconds/span),next=block+':'+pets.map(p=>p.place)
  u=seconds-block*span
  if(next!==key){
   // Too late to join in: wait for the next game.
   if(!key&&u>span-4)return
   key=next;parts=planPlay(role,block,pets,anchor,others,floor);game={}
  }
  return parts.size?{key:game,act:(place,pos,_,settled)=>{const p=parts.get(place);return p&&idleAct(p,pos,u,settled)}}:undefined
 }
 /** After the pets moved: blankets, snores and smoke. */
 function draw(floor:Floor,dt:number){
  for(const [place,p] of parts){
   if(p.what!=='blanket'&&p.what!=='puff'&&!(p.what==='nap'&&p.index===0))continue
   const pos=stage.where(role*petStride+place)
   if(!pos||Math.hypot(pos.x-p.centre.x,pos.z-p.centre.z)>1.3)continue
   ;(props??=idleProps(scene)).draw(p.what as 'blanket'|'puff'|'nap',{x:p.centre.x,y:floor(p.centre.x,p.centre.z)??pos.y,z:p.centre.z},stage.facing(role*petStride+place),u,dt)
   return
  }
  props?.hide()
 }
 return {acts,draw,stop}
}
