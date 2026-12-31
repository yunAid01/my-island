import * as T from 'three'
import {ground} from '../../../world/travel/journey.ts'
import {crossEncounter,crossRelationships,type MeetingSample} from '../../../world/residents/life/cross-encounter.ts'
import {contextAt,contextualMeeting} from '../../../world/residents/dialogue/context-talk.ts'
import {cast,isResident} from '../../../world/residents/dialogue/living-cast.ts'
import {islandNow,islandWeather} from '../../../island-time.ts'
import {islandStorage} from '../../online/island-storage.ts'
import {travelDialogue} from '../../travel/travel-dialogue.ts'
import type {circles} from '../../../world/residents/roam/day.ts'
import {circleStory} from '../../../world/residents/roam/circle-talk.ts'
import {murmurs} from './murmur.ts'
export function crossResidentController(scene:T.Object3D,reset:()=>void,world='kkuik'){
 const ear=travelDialogue(),whisper=murmurs(scene,1),gossip=murmurs(scene,2),samples:MeetingSample[]=[]
 return {
  clear(){samples.length=0},
  add(id:string,pose:{x:number,y:number,z:number,speed:number}){if(isResident(id)&&pose.speed<=.05)samples.push({id,x:pose.x,y:pose.y,z:pose.z,stationary:true})},
  open:ear.open,
  tick(t:number,p:T.Vector3,visible:boolean,other:readonly MeetingSample[],together:ReturnType<typeof circles>=[]){
   if(!visible&&ear.open())ear.close()
   // A circle of friends somewhere on the island comes before a chance meeting.
   const near=visible&&!ear.open()?together.map(c=>({...c,d:Math.hypot(p.x-c.x,p.z-c.z),y:ground('home',0,c.x,c.z)??0})).filter(c=>c.d<26).sort((a,b)=>a.d-b.d):[]
   gossip(t,near.slice(0,2).flatMap(c=>c.speaker?[new T.Vector3(c.speaker.x,c.y+2.15,c.speaker.z)]:[]))
   const circle=near[0]
   if(circle&&circle.d<4.8){
    whisper(t,[]);const ids=circle.members,names=ids.map(id=>cast[id][0])
    return {label:names.slice(0,2).join(' · ')+(ids.length>2?' 외 '+(ids.length-2)+'명':'')+' 대화 살짝 엿듣기',run:()=>{ear.start({names,members:ids.map((_,i)=>i),lines:circleStory(circle.place,ids.length,t),reset})}}
   }
   const context=contextAt(islandNow(),islandWeather(),'street','chat')
   const cross=visible&&!ear.open()?crossEncounter([...samples,...other],world,context):undefined
   whisper(t,cross&&Math.hypot(p.x-cross.x,p.z-cross.z)<22?[new T.Vector3(cross.x,cross.y+2.2,cross.z)]:[])
   if(!cross||Math.hypot(p.x-cross.x,p.z-cross.z)>=4.6)return
   return {label:cross.members.map(member=>cast[member.id][0]).join(' · ')+' 대화 살짝 엿듣기',run:()=>{
    const ids=cross.members.map(member=>member.id),[a,b]=cross.members,storage='kkuik.resident-cross.v1.'+world
    let saved:unknown;try{saved=JSON.parse(islandStorage.getItem(storage)??'{}')}catch{saved={}}
    const relation=crossRelationships(world,saved),lines=contextualMeeting(ids,context,relation.stage(a.id,b.id),world)
    if(ear.start({names:ids.map(id=>cast[id][0]),members:ids.map((_,i)=>i),lines:lines.map(line=>({who:ids.indexOf(line.id),text:line.text})),reset})&&relation.observe(a.id,b.id,context.day)){try{islandStorage.setItem(storage,JSON.stringify(relation.snapshot()))}catch{/* local only */}}
   }}
  }
 }
}
