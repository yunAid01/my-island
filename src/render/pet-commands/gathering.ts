import type {Floor} from '../../world/park/parade.ts'
import type {Owner} from '../../world/pet-commands/acts.ts'
import {choose,gatherAct,joyful,nibble,reach,type Picker,type Round} from '../../world/pet-commands/gather.ts'
import {litter,type Loose} from '../combat/litter.ts'
import * as T from 'three'
import type {Chasing,commandStage} from './stage.ts'

type Hand=Picker&{goal?:Loose}
/** The hunter's own pets fetch what a beaten monster left: up to three run out, pick up the coins and bring them home. */
export function gathering(stage:Pick<ReturnType<typeof commandStage>,'mouth'>){
 let last=0,round:Round|undefined,crew:Hand[]=[]
 const mouths=new Map<number,T.Vector3>()
 function stop(){if(round&&round.phase!=='joy')litter.deliver?.(last);round=undefined;crew=[]}
 /** Before the pets move. `at` tells where each of them really is. */
 function acts(slot:number,places:readonly number[],at:(place:number)=>{x:number,z:number}|undefined,owner:Owner,now:number,floor:Floor):Chasing|undefined{
  const lying=litter.lying?.(now)??[]
  if(!places.length||!round&&!lying.length){stop();return}
  if(!round){round={phase:'fetch',since:now};crew=places.slice(0,3).map(place=>({place,since:now,busy:0,got:0}))}
  litter.watched=true;last=now
  const r=round
  if(crew.some(c=>!places.includes(c.place)))crew=crew.filter(c=>places.includes(c.place))
  if(!crew.length||now<r.since){stop();return}
  if(r.phase==='fetch'){
   for(const c of crew){
    const pos=at(c.place)
    if(!pos||now<c.busy)continue
    if(c.goal&&!lying.includes(c.goal))c.goal=undefined
    if(!c.goal){c.goal=choose(pos,lying,crew.map(o=>o.goal));c.since=now}
    const goal=c.goal
    if(!goal||Math.hypot(goal.x-pos.x,goal.z-pos.z)>reach(c,now,litter.magnet))continue
    const place=slot+c.place
    litter.scoop?.(goal,()=>{let m=mouths.get(place);if(!m)mouths.set(place,m=new T.Vector3());return stage.mouth(place,m)},now)
    c.got++;c.busy=now+nibble
   }
   if(!lying.length&&crew.every(c=>now>=c.busy)||now-r.since>12){r.phase='back';r.since=now;for(const c of crew)c.goal=undefined}
  }else if(r.phase==='back'){
   const home=crew.every(c=>{const p=at(c.place);return !c.got||!p||Math.hypot(p.x-owner.x,p.z-owner.z)<1.75})
   if(home||now-r.since>4){r.phase='joy';r.since=now;litter.deliver?.(now+.2)}
  }else if(now-r.since>joyful){round=undefined;crew=[];return}
  return {key:r,act:(place,pos)=>{const k=crew.findIndex(c=>c.place===place);return k<0?undefined:gatherAct(r,crew[k]!,k,pos,owner,now,floor)}}
 }
 return {acts,stop,phase:()=>round?.phase}
}
