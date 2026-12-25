import {islandCalendar} from '../world/life-calendar.js'
import {weatherAge} from '../world/island-weather.ts'
import type {Remark} from '../world/residents/dialogue/resident-chatter.ts'
import type {Circle,Memory,Moment} from '../world/travel-talk.ts'
import type {Topic} from '../world/botta-talk.ts'

// The dialogue book is big and nobody needs it to walk ashore, so it follows
// the game in. Until it lands, neighbours keep to the few lines they know.
let book:typeof import('../world/travel-talk.ts')|undefined
const ready=import('../world/travel-talk.ts').then(m=>{book=m},()=>{ /* The short lines still work. */ })
export const talkReady=()=>ready
const memory:Memory={heard:[]}
function recall(){return memory}
function moment(id:Circle,seconds:number):Moment{
 const now=Date.now(),day=islandCalendar(now),hour=day?.hour??12,age=weatherAge(id==='botta'?'home':id.replace(/\+$/,'') as Exclude<import('../world/terrain.ts').Region,'home'>,seconds),weekday=new Date(now+9*3600000).getUTCDay()
 return {hour:hour<5||hour>=20?'night':hour<10?'morning':hour<17?'day':'sunset',season:day?.season??'봄',weekend:weekday===0||weekday===6,
  storm:id!=='botta'&&age>-2&&age<22}
}
export function groupTalk(id:Circle,members:readonly number[],_cycle:number,seconds:number,place?:string):readonly Remark[]{
 if(!book)return []
 const lines=book.overhearing(id,members,moment(id,seconds),recall(),Math.random,place)
 return lines
}
export function personalTalk(id:Circle,who:number,seconds:number):readonly string[]|undefined{
 if(!book)return
 const lines=book.telling(id,who,moment(id,seconds),recall())
 return lines
}
export function bottaTopics(who:number,own:readonly Topic[]):readonly Topic[]{
 if(!book)return own
 const three=book.topics(who,own,recall())
 return three
}
