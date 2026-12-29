import {railAt} from './line.ts'
import {coachOffsets,restTime,trainAt,waitFor} from './timetable.ts'
import {stops} from './stops.ts'

type Point={x:number,z:number}
export type RailCue={kind:'bell'|'chuff'|'hiss',level:number,speed:number}
const distance=(a:Point,b:Point)=>Math.hypot(a.x-b.x,a.z-b.z)
const gain=(d:number,reach:number)=>Math.max(0,Math.min(1,1-d/reach))**2

// Observe the service clock. Never replay a warning missed while away or muted.
export function railSoundClock(){
 let previous:number|undefined,warning='',lastPulse=-Infinity,priorStop:number|undefined
 return (seconds:number|undefined,listener:Point,enabled:boolean):RailCue[]=>{
  if(seconds===undefined||!Number.isFinite(seconds)){previous=undefined;return []}
  const service=trainAt(seconds),gap=previous===undefined?Infinity:seconds-previous
  previous=seconds
  const fresh=gap>=0&&gap<=1
  const out:RailCue[]=[]
  for(const [i,stop] of stops.entries()){
   const wait=waitFor(i,seconds)
   if(!(wait>0&&wait<=5))continue
   const key=i+'/'+Math.round((seconds+wait)*1000)
   if(key===warning)continue
   warning=key
   const level=gain(distance(listener,stop),22)
   if(enabled&&fresh&&wait>=4&&level>.005)out.push({kind:'bell',level,speed:service.speed})
  }
  const d=Math.min(...coachOffsets.map(offset=>distance(listener,railAt(service.distance+offset))))
  const level=gain(d,30)
  if(service.stop!==undefined&&service.stop!==priorStop&&restTime-service.left<1&&enabled&&fresh&&level>.005)
   out.push({kind:'hiss',level,speed:0})
  priorStop=service.stop
  // Each short exhaust stroke is spaced by speed and fades with distance.
  const period=.72-.38*Math.min(1,service.speed/7)
  if(!fresh)lastPulse=seconds
  else if(service.speed>.25&&seconds-lastPulse>=period){
   lastPulse=seconds
   if(enabled&&level>.005)out.push({kind:'chuff',level:level*Math.min(1,service.speed/2),speed:service.speed})
  }
  return out
 }
}
