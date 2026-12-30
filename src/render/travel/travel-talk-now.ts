import {islandNow} from '../../island-time.ts'
import {islandCalendar} from '../../world/quests/life-calendar.js'
import {recentNews} from '../../world/residents/dialogue/island-news.ts'
import {weatherAge} from '../../world/sky/island-weather.ts'
import type {Remark} from '../../world/residents/dialogue/resident-chatter.ts'
import type {Circle,Memory,Moment} from '../../world/talk/travel-talk.ts'
import type {Topic} from '../../world/talk/botta-talk.ts'
import type {Region} from '../../world/land/terrain.ts'
import {islandStorage} from '../online/island-storage.ts'

// The dialogue book is big and nobody needs it to walk ashore, so it follows
// the game in. Until it lands, neighbours keep to the few lines they know.
let book:typeof import('../../world/talk/travel-talk.ts')|undefined
const ready=import('../../world/talk/travel-talk.ts').then(m=>{book=m},()=>{ /* The short lines still work. */ })
export const talkReady=()=>ready
const key='kkuik.talk.v1',met=new Map<string,number>()
let memory:Memory|undefined
function recall():Memory{
 if(memory)return memory
 try{
  const saved:unknown=JSON.parse(islandStorage.getItem(key)??'null')
  if(Array.isArray(saved))return memory={heard:saved.filter((k):k is string=>typeof k==='string').slice(-900)}
 }catch{ /* Damaged or missing: everything counts as new. */ }
 return memory={heard:[]}
}
function remember(){try{islandStorage.setItem(key,JSON.stringify(recall().heard))}catch{ /* Private windows forget. */ }}
function moment(id:Circle,seconds:number,who?:number):Moment{
 const now=islandNow(),day=islandCalendar(now),hour=day?.hour??12,age=weatherAge(id==='botta'?'home':id.replace('+','') as Region,seconds),weekday=new Date(now+9*3600000).getUTCDay()
 const key=id+who,seen=met.get(key)
 if(who!==undefined)met.set(key,now)
 return {hour:hour<5||hour>=20?'night':hour<10?'morning':hour<17?'day':'sunset',season:day?.season??'봄',weekend:weekday===0||weekday===6,
  storm:id!=='home'&&id!=='botta'&&age>-2&&age<22,again:seen!==undefined&&now-seen<1800000,news:recentNews(now)}
}
export function groupTalk(id:Circle,members:readonly number[],_cycle:number,seconds:number,place?:string):readonly Remark[]{
 if(!book)return []
 const lines=book.overhearing(id,members,moment(id,seconds),recall(),Math.random,place)
 remember()
 return lines
}
export function personalTalk(id:Circle,who:number,seconds:number):readonly string[]|undefined{
 if(!book)return
 const lines=book.telling(id,who,moment(id,seconds,who),recall())
 remember()
 return lines
}
export function bottaTopics(who:number,own:readonly Topic[]):readonly Topic[]{
 if(!book)return own
 const three=book.topics(who,own,recall())
 remember()
 return three
}
