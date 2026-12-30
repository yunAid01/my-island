import {supperEnding,supperQuest,type Supper} from './quest.ts'
import {opening,voyage,gates,dawn,stinger} from './zero-sea.ts'
import type {Region} from '../land/terrain.ts'

const scenes=[opening,...voyage,...gates]
export function chartPage(s:Supper){
 // Recheck the old clues and local discoveries even when a newer bookmark exists.
 const target=s.choices.chart??0
 const gap=voyage.findIndex((e,i)=>i<target&&!supperQuest(e.island,s).result)
 const table=supperEnding(s).scene
 const step=Math.min(target,gap<0?scenes.length:gap+1,table?scenes.length:voyage.length+1)
 const chapter=voyage[step-1],boss=step>voyage.length&&step<scenes.length?step-voyage.length:0
 const q=chapter&&supperQuest(chapter.island,s)
 const island:Region|undefined=chapter?.island??(boss?'home':undefined)
 const blocked=q?!q.result:!!boss&&!table
 const history=scenes.slice(0,step)
 const ending=step===scenes.length&&table?{rank:'내일의 항해사',memory:table.ending.text,dawn,stinger}:undefined
 const label=ending?'종장 · 첫 출항':boss?'결전 '+boss+' / 3 · 영점의 왕':q?'제'+step+'장 · '+q.name:'서장 · 꾸익섬'
 return {step,boss,island,history,ending,label,title:scenes[step]?.title,scene:blocked?undefined:scenes[step],
  mission:chapter?.mission??'꾸익섬 광장 나무에서 마지막 그릇의 주인을 만나고 식탁의 선택을 마쳐 줘.',
  hint:q?.evidence,task:q?.next,local:q?.title,previous:history.at(-1)?.after}
}

export function playChart(s:Supper,expected:number,n:number){
 const {step,scene}=chartPage(s)
 if(!scene||step!==expected||!Number.isInteger(n)||!scene.actions[n])return
 if(n!==scene.answer)return {miss:scene.miss}
 return {choices:{...s.choices,chart:step+1}}
}
