import type * as T from 'three'
import {mannerOf,newTemper,type Temper} from '../../world/combat/temper.ts'
import type {FightPose} from '../../world/combat/fight-pose.ts'
import {ouches} from '../../world/combat/ouch.ts'
import {wildMonster} from '../../world/monsters/roster.ts'
import {healthOf} from '../wildlife/wild-health.ts'
import {busy,lent,now,region,ring} from './foes.ts'
import {ouch} from './hurt-pose.ts'
import {impact} from './impact.ts'

const fresh=4,shown=2
let stroke={index:0,at:-9},blow:{model:T.Group,at:number}|undefined,taken:{told:NonNullable<FightPose['ouch']>,at:number}|undefined
/** What the hunter here has just done, kept for a moment so that a lost message does not lose it. */
export const told={
 /** The stroke begun last, told with the swing so that everybody sees the same one. */
 move(index:number){stroke={index,at:now()}},
 struck(model:T.Group){blow={model,at:now()}},
 hurt(count:number,kind:number,side:number){taken={told:[count,kind,side<0?-1:1],at:now()}}
}
const cm=(n:number)=>Math.round(n*100)/100
impact.report=()=>{
 const t=now(),out:FightPose=t-stroke.at<1?{mv:stroke.index}:{}
 if(!ring.hunter)return out.mv===undefined?undefined:out
 const at:NonNullable<FightPose['at']>=[]
 for(const [model,m] of busy){const slot=healthOf(model)?.nature?.slot;if(slot!==undefined&&at.length<2)at.push([slot,m.round%1000,m.again?1:0,m.phase==='pounce'||t-m.at>=mannerOf(m).lock?1:0,cm(t-m.at+(m.phase==='pounce'?mannerOf(m).tell:0)),cm(m.aim.x),cm(m.aim.z)])}
 if(at.length)out.at=at
 const h=blow&&t-blow.at<fresh?healthOf(blow.model):undefined
 if(h?.nature)out.hp=[h.nature.slot,h.life,h.hp]
 if(taken&&t-taken.at<shown)out.ouch=taken.told
 return at.length||out.hp||out.ouch||out.mv!==undefined?out:undefined
}
const last=new WeakMap<T.Object3D,{fight?:FightPose,ouch:number,rounds:Map<number,string>}>(),seen=new Map<string,{hp:number,until:number}>()
/** Draws what a friend told of their fight: it is called every frame, and only something new is taken in. */
impact.friend=(root,fight)=>{
 let was=last.get(root);if(!was)last.set(root,was={ouch:-1,rounds:new Map()})
 if(fight===was.fight)return
 root.userData.move=fight?.mv
 was.fight=fight;const t=now(),id=region(),here=new Set<number>()
 for(const [slot,round,again,fixed,age,x,z] of fight?.at??[]){
  here.add(slot);if(!id||id==='home')continue
  const name=round+'/'+again,rank=wildMonster(id,slot),old=lent.get(slot)?.temper
  let m:Temper|undefined=old
  // The same leap goes on as it was; a new one starts as far along as it already is over there.
  if(was.rounds.get(slot)!==name){
   m=newTemper(t,{style:rank.style,stout:rank.tier!=='normal',girth:rank.reach*.55});m.phase='tell';m.at=t-Math.min(age,mannerOf(m).tell);m.round=round;m.again=again===1;m.aim={x,z}
   if(m.again){m.at=t-Math.min(age,mannerOf(m).tell);m.from=old?.spot}
   lent.set(slot,{temper:m,victim:root});was.rounds.set(slot,name)
  }
  if(fixed&&m?.phase==='tell'){m.aim={x,z};m.at=Math.min(m.at,t-mannerOf(m).lock)}
 }
 // Broken off by a blow: it draws back here as well.
 for(const [slot,l] of lent)if(l.victim===root&&!here.has(slot)){if(l.temper.phase==='tell')lent.delete(slot)}
 if(fight?.hp&&id){const [slot,life,hp]=fight.hp;seen.set(id+'/'+slot+'/'+life,{hp,until:t+fresh})}
 if(fight?.ouch&&fight.ouch[0]!==was.ouch){ouch(root,ouches[fight.ouch[1]]!,fight.ouch[2]);was.ouch=fight.ouch[0]}
}
impact.left=(slot,life)=>{const k=region()+'/'+slot+'/'+life,s=seen.get(k);if(!s)return Infinity;if(now()>s.until){seen.delete(k);return Infinity}return s.hp}
