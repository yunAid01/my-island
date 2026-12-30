import {chronicle} from '../quests/island-chronicle.ts'
import {notebooks} from '../quests/island-tale.ts'
import {landmarkEpisodes} from '../quests/landmark-episodes.ts'
import type {Region} from '../land/terrain.ts'
import {supperStories,returnVisits,type Isle} from './stories.ts'
import {endings,homeScene,lastLine,letters} from './homecoming.ts'
import {voyage,gates} from './zero-sea.ts'

export type Choices=Partial<Record<Region,0|1>>&{chart?:number}
export type Supper={heard:readonly string[],visited:readonly Region[],choices:Choices}
export function readChoices(raw:string|null):Choices{
 const choices:Choices={}
 try{
  const data=JSON.parse(raw??'null')
  if(!data||typeof data!=='object'||Array.isArray(data))return {}
  for(const {id} of notebooks)if(data[id]===0||data[id]===1)choices[id]=data[id]
  if(Number.isInteger(data.chart)&&data.chart>0&&data.chart<=1+voyage.length+gates.length)choices.chart=data.chart
  if(notebooks.every(({id})=>choices[id]!==undefined)&&(data.home===0||data.home===1))choices.home=data.home
 }catch{}
 return choices
}
const chapter=(id:Isle)=>notebooks.find(c=>c.id===id)!
const missing=(id:Isle,s:Supper)=>chapter(id).clues.filter(c=>!s.heard.includes(c.key))
const ready=(id:Isle,s:Supper)=>s.visited.includes(id)&&!missing(id,s).length
function answer(id:Isle,s:Supper){
 const choice=s.choices[id]
 if(choice!==undefined&&ready(id,s))return supperStories[id].answers[choice]
}
export function supperQuest(id:Isle,s:Supper){
 const story=supperStories[id],{name,clues}=chapter(id)
 const partner=chronicle[id].partner,partnerName=chapter(partner).name
 const bonds=story.bonds.map(([a,b,relation,text])=>{
  const pair=[clues[a]!,clues[b]!]
  return {names:pair.map(c=>c.who),relation,scene:pair.every(c=>s.heard.includes(c.key))?text:undefined}
 })
 const place=landmarkEpisodes[id].name,visited=s.visited.includes(id)
 const left=missing(id,s).map(c=>c.who),own=answer(id,s),other=answer(partner,s)
 const [speaker,first,second]=returnVisits[id]
 const reply={speaker:clues[speaker]!,line:s.choices[id]===0?first:second}
 const source=notebooks.find(c=>supperStories[c.id].sendTo===id)!
 const incoming=answer(source.id,s)?.[2]
 const letter=own&&other?letters.find(l=>l.from===id||l.from===partner):undefined
 const next=left.length?left.join(' · ')+' 만나기':!visited?place+'에서 명소 이야기 읽기':
  !own?'함께할 일 고르기':!other?partnerName+'의 부탁도 들어주기':'두 섬의 답장 도착'
 return {id,name,title:story.title,question:story.question,bonds,missing:left,next,partner,partnerName,place,
  evidence:visited?story.evidence:undefined,options:!own&&ready(id,s)?story.answers.map(a=>a[0]):undefined,
  result:own&&{action:own[0],change:own[1],target:chapter(story.sendTo).name,reply},
  incoming,source:source.name,destination:story.sendTo,letter}
}

export function supperEnding(s:Supper){
 const table=notebooks.flatMap(({id})=>{const line=answer(id,s)?.[3];return line?[line]:[]})
 const done=table.length===notebooks.length
 const ending=done&&s.choices.home!==undefined?endings[s.choices.home]:undefined
 return {count:table.length,ready:done&&!ending,options:endings.map(e=>e.action),
  scene:ending?{table,story:homeScene,ending,lastLine}:undefined}
}

// Reading the journal can never stand in for returning to the plaza tree.
export function decideSupper(id:Region,n:number,s:Supper,atTree=false):Choices|undefined{
 if(n!==0&&n!==1||s.choices[id]!==undefined)return
 if(id==='home'?(!atTree||!supperEnding(s).ready):!ready(id,s))return
 return {...s.choices,[id]:n}
}
