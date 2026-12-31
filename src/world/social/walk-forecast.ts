import {wrapHeading} from '../land/stride.ts'
// A walker tells where they are and how fast they go. Friends' phones carry the
// walk on by themselves, so the next message is needed only at a turn or a stop.
// This is for drawing only: never for rewards, reach or saved places.
export type Going=[number,number,number]
type Spot={x:number,y:number,z:number,yaw:number}
export const forecastLimit=2.6,keepWalking=2400
const topSpeed=9,span=150,farOff=2.5
export const validGoing=(v:unknown):v is Going=>Array.isArray(v)&&v.length===3&&v.every(n=>Number.isFinite(n))&&Math.hypot(v[0],v[2])<=topSpeed+1&&Math.abs(v[1])<=topSpeed
export function forecast(p:{x:number,y:number,z:number},go:Going,seconds:number){
 const t=Math.min(forecastLimit,Math.max(0,seconds))
 return {x:p.x+go[0]*t,y:p.y+go[1]*t,z:p.z+go[2]*t}
}
const still=(v:Going)=>Math.hypot(v[0],v[2])<.4
export function walkForecast(){
 let early=-Infinity,trail:(Spot&{at:number})[]=[],told:{spot:Spot,go:Going,at:number}|undefined
 function going():Going{
  const a=trail[0],b=trail.at(-1)
  if(!a||!b||b.at-a.at<50)return [0,0,0]
  const s=(b.at-a.at)/1000,v:Going=[(b.x-a.x)/s,(b.y-a.y)/s,(b.z-a.z)/s]
  // A door, a jump of the map or a lift is not a walk.
  return Math.hypot(v[0],v[2])>topSpeed||Math.abs(v[1])>topSpeed||still(v)?[0,0,0]:v
 }
 return {
  see({x,y,z,yaw}:Spot,at:number){
   const last=trail.at(-1)
   if(last&&at<=last.at)return
   if(last&&at-last.at>400)trail=[]
   trail.push({x,y,z,yaw,at})
   while(trail.length>2&&at-trail[1]!.at>=span)trail.shift()
  },
  // The message that is about to leave, with its speed when there is one.
  tell({x,y,z,yaw}:Spot,at:number,walking:boolean):{go?:Going}{
   const v=walking?going():[0,0,0] as Going
   told={spot:{x,y,z,yaw},go:v,at}
   return still(v)?{}:{go:v.map(n=>Math.round(n*100)/100) as Going}
  },
  due(p:Spot,at:number,gap=500){
   if(!told)return true
   const age=at-told.at,now=going()
   if(age<250)return false
   // Starts, stops and turnarounds may go out early, but not again and again.
   const hurry=at-early>=1500,soon=()=>{if(age<gap)early=at;return true}
   // A stop sooner than a start: until it is told the friend is drawn walking past.
   if(still(now)!==still(told.go)&&(hurry||age>=gap||still(now)&&at-early>=600))return soon()
   const q=forecast(told.spot,told.go,age/1000),off=Math.hypot(p.x-q.x,p.z-q.z)
   // Turning right round cannot wait: the drawn friend walks the other way.
   if(age<gap)return hurry&&off>=farOff&&age>=350&&soon()
   if(!still(now)&&age>=keepWalking)return true
   return off>.8||Math.abs(p.y-q.y)>.3||Math.abs(wrapHeading(p.yaw-told.spot.yaw))>.6
  }
 }
}
export type WalkForecast=ReturnType<typeof walkForecast>
