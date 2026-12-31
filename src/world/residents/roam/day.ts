import {hillHamletMode} from '../club/hill-hamlet.ts'
import {clubGroupRun,type GroupRunPhase} from '../club/group-run.ts'
import type {Point} from '../life/resident-ground.ts'
import {ground} from '../../travel/journey.ts'
import {chapterSeconds,hostIds,neighbourIds,slots,type PlaceId,type RoamId} from './cast.ts'
import {isCrew} from './plan.ts'
import {dip,kindOf,nameOf} from './spots.ts'
import {gestureAt} from './gestures.ts'

import {group,tracksOf,type Move,type Stay} from './tracks.ts'
export {prepareRoam,roamers} from './tracks.ts'

// Everybody's day on 꾸익섬 as a pure rule of the shared clock: circles of
// friends walk from place to place, talk there and part again.
export type RoamPose={x:number,y?:number,z:number,yaw:number,speed:number,kind:string,stop:number,place:string,roaming:true,sit?:boolean,flag?:boolean,groupRun?:GroupRunPhase}
function own(id:RoamId,seconds:number,present:(id:RoamId)=>boolean):RoamPose|undefined{
 const chapter=Math.floor(seconds/chapterSeconds),{plan,tracks}=tracksOf(chapter),t=tracks.get(id),visit=plan.cast.visits.get(id)
 if(!t||visit&&(seconds<visit.from||seconds>=visit.to))return
 if(plan.cast.kind==='hill'&&isCrew(id)){
  const run=clubGroupRun(id,seconds,slots[2]);if(run)return {...run,place:'언덕 러닝 코스',roaming:true}
 }
 let k=t.moves.length-1;while(k>=0&&t.moves[k]!.walker.leave>seconds)k--
 const move=t.moves[k]
 if(move&&seconds<move.walker.arrive)return moving(move,t.stays[k]!,t.stays[k+1]!,seconds)
 return staying(id,t.stays[k+1]!,seconds,present)
}
function moving(move:Move,from:Stay,to:Stay,seconds:number):RoamPose{
 const p=move.walker.at(seconds),floor=()=>ground('home',0,p.x,p.z)??0
 const over=from.place&&dip(from.place,from.spot,p,floor())||to.place&&dip(to.place,to.spot,p,floor())||undefined
 return {...p,y:over?over.y:undefined,kind:move.run?'run':'walk',stop:0,place:move.to?nameOf(move.to)+' 가는 길':'집에 가는 길',roaming:true,...move.crew?{flag:true}:{}}
}
function staying(id:RoamId,stay:Stay,seconds:number,present:(id:RoamId)=>boolean):RoamPose{
 const {spot,place,company}=stay,base={x:spot.x,z:spot.z,yaw:spot.yaw,speed:0,stop:0,roaming:true as const}
 if(!place)return {...base,kind:Math.floor(seconds/6)%3===1?'stretch':'observe',place:'집 앞'}
 const here=[...company].filter(([who,s])=>(who===id||present(who))&&seconds>=s.from&&seconds<s.to),turn=here.findIndex(([who])=>who===id)
 const {gesture,speaker,outward}=gestureAt(place,kindOf(place),seconds,turn,here.length)
 const pose={...base,place:nameOf(place),kind:gesture as string,...spot.seat===undefined?{}:{y:spot.seat,sit:true}}
 // A wave for whoever is just arriving, and for whoever is leaving.
 if(here.length>1&&here.some(([who,s])=>who!==id&&seconds-s.from<2.6))pose.kind='wave'
 if(spot.seat!==undefined)return pose
 const look=speaker===undefined||speaker===turn?undefined:here[speaker]?.[1].spot
 if(look)pose.yaw=turnBetween(spot.yaw,Math.atan2(look.x-spot.x,look.z-spot.z),.7)
 else if(outward)pose.yaw=here.length>1?viewOf(company):spot.yaw+Math.PI*Number(here.length<2)
 return pose
}
const turnBetween=(a:number,b:number,u:number)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*u
const viewOf=(company:Map<RoamId,Stay>)=>{const [a,b]=[...company.values()];return b?Math.atan2(a!.spot.x-b.spot.x,a!.spot.z-b.spot.z):a!.spot.yaw}
// Two on the same way in opposite directions each step a little to their right.
type Now=ReadonlyMap<RoamId,RoamPose>
let shown:{seconds:number,mode:number,all:Now}|undefined
function everybody(seconds:number):Now{
 if(shown?.seconds===seconds&&shown.mode===hillHamletMode())return shown.all
 const all=new Map<RoamId,RoamPose>(),walking:RoamPose[]=[]
 for(const id of [...group,...neighbourIds,...hostIds]){const p=own(id,seconds,()=>true);if(!p)continue;all.set(id,p);if(p.speed>0&&!p.groupRun&&p.y===undefined)walking.push(p)}
 const steps=walking.map(a=>{let step=0;for(const b of walking){if(a===b)continue;const facing=-Math.cos(a.yaw-b.yaw),d=Math.hypot(a.x-b.x,a.z-b.z);if(facing>0&&d<2.4)step=Math.max(step,facing*(1-d/2.4)*Math.min(1,a.speed*2))}return Math.min(1,step*1.6)*.42})
 walking.forEach((p,k)=>{p.x-=Math.cos(p.yaw)*steps[k]!;p.z+=Math.sin(p.yaw)*steps[k]!})
 shown={seconds,mode:hillHamletMode(),all}
 return all
}
/** Where this person is at this second; nothing if they spend this chapter at home as ever. */
export function roamAt(id:RoamId,seconds:number,present?:(id:RoamId)=>boolean):RoamPose|undefined{
 if(!hillHamletMode()||!Number.isFinite(seconds))return
 const pose=everybody(seconds).get(id)
 return pose&&!pose.speed&&present?own(id,seconds,present):pose
}
/** Circles that are standing together right now, for anybody who passes by. */
export function circles(seconds:number,present:(id:RoamId)=>boolean=()=>true){
 if(!hillHamletMode())return []
 const found:{members:RoamId[],place:PlaceId,x:number,z:number,speaker?:Point}[]=[],seen=new Set<Map<RoamId,Stay>>()
 for(const t of tracksOf(Math.floor(seconds/chapterSeconds)).tracks.values())for(const s of t.stays){
  if(!s.place||seconds<s.from||seconds>=s.to||seen.has(s.company))continue
  seen.add(s.company)
  const here=[...s.company].filter(([who,v])=>present(who)&&seconds>=v.from&&seconds<v.to)
  const speaking=here.find(([who])=>roamAt(who,seconds,present)?.kind==='talk')
  if(here.length>1)found.push({...speaking?{speaker:speaking[1].spot}:{},members:here.map(([who])=>who),place:s.place,x:here.reduce((n,[,v])=>n+v.spot.x,0)/here.length,z:here.reduce((n,[,v])=>n+v.spot.z,0)/here.length})
 }
 return found
}
