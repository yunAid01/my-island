import type {IsleId} from '../../travel/station-lines.ts'
import type {IslesLog} from './log.js'
import {dailyGoals,quests,type Deed,type Goal,type Quest} from './quest-list.ts'

export type Event={do:Deed,id?:string,n?:number}
export const questOf=(id:string)=>quests.find(q=>q.id===id)
export const goalsOf=(q:Quest,day:number):readonly Goal[]=>q.daily?dailyGoals[q.isle]![day%dailyGoals[q.isle]!.length]!:q.goals
const doneDay=(log:IslesLog,q:Quest)=>log['done.'+q.id]
export const finished=(log:IslesLog,q:Quest,day:number)=>q.daily?doneDay(log,q)===day:!!doneDay(log,q)
/** `on.id` holds the day it was taken; a daily left overnight starts again. */
export const taken=(log:IslesLog,q:Quest,day:number)=>{const on=log['on.'+q.id];return !!on&&(!q.daily||on===day)}
const steps=(log:IslesLog,q:Quest,i:number)=>log['step.'+q.id+'.'+i]??0
export function progress(log:IslesLog,q:Quest,day:number){
 const goals=goalsOf(q,day).map((goal,i)=>({goal,now:Math.min(goal.n,steps(log,q,i))}))
 return {goals,ready:goals.every(({goal,now})=>now>=goal.n)}
}
export const active=(log:IslesLog,isle:IsleId,day:number)=>quests.filter(q=>q.isle===isle&&taken(log,q,day)&&!finished(log,q,day))
/** What this person has for you: something to hand in first, then something new, then a word on what is under way. */
export function askOf(log:IslesLog,isle:IsleId,from:string,day:number):{quest:Quest,state:'ready'|'offer'|'going'}|undefined{
 const mine=quests.filter(q=>q.isle===isle&&q.from===from&&!finished(log,q,day)),going=mine.filter(q=>taken(log,q,day))
 const ready=going.find(q=>progress(log,q,day).ready);if(ready)return {quest:ready,state:'ready'}
 const offer=mine.find(q=>!going.includes(q)&&(!q.after||!!log['done.'+q.after]));if(offer)return {quest:offer,state:'offer'}
 return going[0]&&{quest:going[0],state:'going'}
}
function forget(log:IslesLog,q:Quest){for(const k of Object.keys(log))if(k==='on.'+q.id||k.startsWith('step.'+q.id+'.'))delete log[k]}
export function take(log:IslesLog,q:Quest,day:number){
 if(taken(log,q,day)||finished(log,q,day)||q.after&&!log['done.'+q.after])return false
 forget(log,q);log['on.'+q.id]=day;return true
}
const fits=(goal:Goal,e:Event)=>goal.do===e.do&&(!goal.id||goal.id===e.id)
/** Counts one thing done towards every open quest; answers with the goals that moved. */
export function advance(log:IslesLog,isle:IsleId,e:Event,day:number){
 const moved:{quest:Quest,goal:Goal,now:number,ready:boolean}[]=[]
 for(const quest of active(log,isle,day))goalsOf(quest,day).forEach((goal,i)=>{
  const was=steps(log,quest,i);if(was>=goal.n||!fits(goal,e))return
  const now=Math.min(goal.n,was+(e.n??1));log['step.'+quest.id+'.'+i]=now
  moved.push({quest,goal,now,ready:progress(log,quest,day).ready})
 })
 return moved
}
export function handIn(log:IslesLog,q:Quest,day:number){
 if(!taken(log,q,day)||finished(log,q,day)||!progress(log,q,day).ready)return false
 forget(log,q);log['done.'+q.id]=day;return true
}
