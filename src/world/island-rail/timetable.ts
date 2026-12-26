import {railCrossings} from './route.ts'
import {along,railLength} from './line.ts'
import {stops} from './stops.ts'
import {railScale} from './size.ts'

// The train needs no messages: everyone works out where it is from the clock
// they already share. Distances are those of the middle of the engine.
export const cruise=7,restTime=13
const rate=.9
export const coachOffsets=[0,-6.32*railScale,-12.42*railScale] as const,trainFront=3.6*railScale,trainBack=-15.6*railScale
// Both open coaches come to rest in front of the platform.
const lead=9.37*railScale
const wrap=(d:number)=>((d%railLength)+railLength)%railLength
const halts=stops.map((s,stop)=>({stop,d:wrap(s.s+lead)})).sort((a,b)=>a.d-b.d)
const legs=halts.map((h,i)=>{
 const length=wrap(halts[(i+1)%halts.length]!.d-h.d),ramp=cruise*cruise/rate/2
 const top=length<2*ramp?Math.sqrt(length*rate):cruise,time=top/rate*2+Math.max(0,length-top*top/rate)/top
 return {...h,length,top,time,next:halts[(i+1)%halts.length]!.stop}
})
export const lapTime=legs.reduce((sum,l)=>sum+l.time+restTime,0)
export type Service={distance:number,speed:number,stop?:number,next:number,left:number}
export function trainAt(seconds:number):Service{
 let t=((seconds%lapTime)+lapTime)%lapTime
 for(const l of legs){
  if(t<restTime)return {distance:l.d,speed:0,stop:l.stop,next:l.next,left:restTime-t}
  t-=restTime
  if(t<l.time){
   const ramp=l.top/rate,end=l.time-t
   const run=t<ramp?rate*t*t/2:end<ramp?l.length-rate*end*end/2:l.top*(t-ramp/2)
   return {distance:l.d+run,speed:t<ramp?rate*t:end<ramp?rate*end:l.top,next:l.next,left:end}
  }
  t-=l.time
 }
 return {distance:legs[0]!.d,speed:0,stop:legs[0]!.stop,next:legs[0]!.next,left:restTime}
}
// Seconds until the train next draws up at a platform; 0 while it stands there.
export function waitFor(stop:number,seconds:number){
 const now=trainAt(seconds)
 if(now.stop===stop)return 0
 let from=now.stop??now.next,wait=now.left
 if(now.stop!==undefined){const l=legs.find(l=>l.stop===from)!;wait+=l.time;from=l.next}
 while(from!==stop){const l=legs.find(l=>l.stop===from)!;wait+=restTime+l.time;from=l.next}
 return wait
}
const gates=railCrossings.map(along)
const over=(gate:number,distance:number)=>{const d=wrap(gate-distance);return d<trainFront+3||d>railLength+trainBack-1.6}
// 0 with the arms up, 1 with the arms down. They start to fall five seconds
// before the engine arrives and lift once the last coach has cleared.
export function gateShut(i:number,seconds:number){
 const gate=gates[i]!
 for(let ahead=0;ahead<=5;ahead+=.25)if(over(gate,trainAt(seconds+ahead).distance))return Math.min(1,(5.25-ahead)/1.6)
 for(let since=.25;since<1.6;since+=.25)if(over(gate,trainAt(seconds-since).distance))return 1-since/1.6
 return 0
}
