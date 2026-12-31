import {hillClubStops} from './hill-days.ts'
import type {ClubId} from './people.ts'
import {along,type Path} from '../life/resident-ground.ts'
import {stroll} from '../life/resident-outings.ts'
import {finish} from '../../slow-work.ts'
import {groupRunApproach,loopPlan,groupRunGround} from './group-run-route.ts'
export const runners=['beomjin','seoyeon','taeyoung'] as const
export const groupRunSpacing=4.55
export type GroupRunPhase='gather'|'run'|'pause'|'return'
export type GroupRunAt={x:number,z:number,yaw:number,stop:number,kind:'run'|'walk'|'observe'|'stretch',speed:number,groupRun:GroupRunPhase}
const pace=1.8,runPace=3,walkRamp=.12,exerciseSeconds=240
// One long lap: two would not fit the outing.
const laps=1
const wrap=(u:number)=>((u%1)+1)%1
const point=(loop:Path,length:number)=>along(loop,wrap(length/loop.total),false)
function* plan(staying:number){
 const loop=yield* loopPlan();if(!loop)return
 const anchors=runners.map(id=>hillClubStops[id].at(-1)!)
 const slots=runners.map((_,i)=>point(loop,-i*groupRunSpacing))
 const legs:{path:Path,start:number,time:number}[]=[]
 let clock=4
 // One approach at a time. Other runners' waiting spots are real exclusions.
 // Reverse the same routes in reverse order on the way home.
 for(let i=0;i<runners.length;i++){
  const occupied=[...slots.slice(0,i),...anchors.slice(i+1)],path=yield* groupRunApproach(anchors[i]!,slots[i]!,occupied)
  if(!path)return
  const time=path.total/(pace*(1-walkRamp));legs.push({path,start:clock,time});clock+=time+1.4
 }
 const run=clock+4,runTime=loop.total*laps/(runPace*(1-walkRamp)),rest=run+runTime,back=rest+14
 const total=legs.reduce((s,l)=>s+l.time+1.4,0)
 if(back+total>exerciseSeconds-4)return
 return {loop,anchors,slots,legs,run,runTime,rest,back,total}
}
type Plan=ReturnType<typeof plan> extends Generator<void,infer P>?P:never
let cached:Plan|undefined,period=0,started:{staying:number,work:ReturnType<typeof plan>}|undefined
// One plan for all three runners, whoever of them carries it a step further.
export function* prepareGroupRun(staying:number){
 while(period!==staying){
  if(started?.staying!==staying)started={staying,work:plan(staying)}
  const step=started.work.next()
  if(step.done){cached=step.value;period=staying;started=undefined}
  yield
 }
}
function getPlan(staying:number){finish(prepareGroupRun(staying));return cached}
const phase=(seconds:number,staying:number)=>((seconds%(staying+exerciseSeconds))+staying+exerciseSeconds)%(staying+exerciseSeconds)
export function normalClubClock(seconds:number,staying:number){
 if(!getPlan(staying))return seconds
 return Math.floor(seconds/(staying+exerciseSeconds))*staying+Math.min(staying,phase(seconds,staying))
}
// Return to the exact ordinary 3-stop cycle anchor after a 240-second outing.
export function clubGroupRun(id:ClubId,seconds:number,staying:number):GroupRunAt|undefined{
 if(!Number.isFinite(seconds)||staying<=0)return
 const time=phase(seconds,staying)
 if(time<staying)return
 const p=getPlan(staying);if(!p)return
 const i=runners.indexOf(id),t=time-staying,leg=p.legs[i]!,anchor=p.anchors[i]!,slot=p.slots[i]!
 const still=(where:typeof slot,phase:GroupRunPhase,kind:GroupRunAt['kind']='observe'):GroupRunAt=>({...where,stop:1,speed:0,kind,groupRun:phase})
 const walk=(age:number,reverse:boolean,phase:GroupRunPhase):GroupRunAt=>{
  const {at,pace}=stroll(age/leg.time,walkRamp)
  return {...along(leg.path,reverse?1-at:at,reverse),stop:1,kind:'walk',speed:pace*.7,groupRun:phase}
 }
 if(t<leg.start)return still(anchor,'gather')
 if(t<leg.start+leg.time)return walk(t-leg.start,false,'gather')
 if(t<p.run)return still(slot,'gather',t>p.run-3?'stretch':'observe')
 if(t<p.rest){
  const {at,pace}=stroll((t-p.run)/p.runTime,walkRamp)
  return {...point(p.loop,at*p.loop.total*laps-i*groupRunSpacing),stop:1,kind:'run',speed:pace,groupRun:'run'}
 }
 if(t<p.back)return still(slot,'pause','stretch')
 const returnStart=p.back+p.legs.slice(i+1).reduce((n,l)=>n+l.time+1.4,0)
 if(t<returnStart)return still(slot,'return')
 if(t<returnStart+leg.time)return walk(t-returnStart,true,'return')
 return still(anchor,'return')
}
export const groupRunTiming=(staying:number)=>{const p=getPlan(staying);return p?{run:staying+p.run,rest:staying+p.rest,back:staying+p.back,period:staying+exerciseSeconds,total:p.loop.total}:undefined}

// Invitation slot for an opt-in mixed-group local preview. No ownership,
// no teleport or replacement of an existing resident; use a checked approach
// before a guest can be presented here in the full game.
export function groupRunGuestAt(seconds:number,staying:number,index=0):GroupRunAt|undefined{
 if(!Number.isFinite(seconds)||!Number.isInteger(index)||index<0||index>1)return
 const p=getPlan(staying),t=phase(seconds,staying)-staying
 if(!p||t<p.run||t>=p.rest-1e-8)return
 const {at,pace}=stroll((t-p.run)/p.runTime,walkRamp)
 const current=point(p.loop,at*p.loop.total*laps-(runners.length+index)*groupRunSpacing)
 if(!groupRunGround(current.x,current.z))return
 return {...current,kind:'run',speed:pace,stop:1,groupRun:'run'}
}