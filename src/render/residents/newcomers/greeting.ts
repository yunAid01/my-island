import type {Region} from '../../../world/land/terrain.ts'
import type {Voice,travelDialogue} from '../../travel/travel-dialogue.ts'
import {groupTalk,personalTalk} from '../../travel/travel-talk-now.ts'

// Newcomers speak through the same round window as everybody else. Their
// numbers there start at ten, so the first four never answer for them.
const first=10
export const crewVoice=(voice?:Voice):Voice|undefined=>voice&&voice.who>=first?{...voice,who:voice.who-first,members:voice.members.map(i=>i-first)}:undefined
type Chat=ReturnType<typeof travelDialogue>
type Meeting={members:readonly [number,number],cycle:number}
export type Greet=(chat:Chat,t:number,reset:()=>void)=>{label:string,run:()=>void,overheard?:true}
const heard=new Map<string,number>()
export function greeting(id:Exclude<Region,'home'>,who:number,people:readonly string[],pair?:Meeting):Greet{
 const names=[...Array<string>(first).fill(''),...people],name=people[who]!,circle=`${id}+` as const
 const single=(chat:Chat,t:number,reset:()=>void)=>{
  const lines=personalTalk(circle,who,t)??['안녕! 만나서 반가워.']
  chat.start({names,members:[who+first],lines:lines.map(text=>({who:who+first,text})),reset,leave:'그만 듣기',last:'또 만나!'})
 }
 return (chat,t,reset)=>{
  const key=pair&&id+pair.members.join()
  if(pair&&heard.get(key!)!==pair.cycle)return {label:pair.members.map(i=>people[i]).join(' · ')+' 대화 살짝 엿듣기',overheard:true,run:()=>{
   const lines=groupTalk(circle,pair.members,pair.cycle,t)
   if(!lines.length)return single(chat,t,reset)
   heard.set(key!,pair.cycle)
   chat.start({names,members:pair.members.map(i=>i+first),lines:lines.map(l=>({...l,who:l.who+first})),reset})
  }}
  return {label:name+' · 이야기 나누기',run:()=>{
   single(chat,t,reset)
  }}
 }
}
