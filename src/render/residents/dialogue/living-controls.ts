import {islandNow,islandWeather} from '../../../island-time.ts'
import {islandStorage,selectedWorld} from '../../island-storage.ts'
import {contextAt,contextualLine} from '../../../world/residents/dialogue/context-talk.ts'
import {isResident,type ResidentId} from '../../../world/residents/dialogue/living-cast.ts'
import {easterOffer} from '../../../world/residents/dialogue/easter-catalog.ts'
import {detective,cases} from '../../../world/residents/dialogue/detective.ts'
export function residentButton(style:string,text:string,click:()=>void){
 const element=document.createElement('button')
 element.className=style;element.type='button';element.textContent=text;element.onclick=click
 return element
}
const key='kkuik.resident-detective.local.v1.'
let activeActor:number|undefined,activeWorld:string|undefined
export function setLivingScope(actor:number|undefined,world?:string){activeActor=actor;activeWorld=world}
const localWorld=()=>activeWorld??selectedWorld()
export function residentGreeting(id:string,place='',activity='',world=localWorld()){
 if(!isResident(id))return ''
 return contextualLine(id,contextAt(islandNow(),islandWeather(),place,activity),world)
}
function read(world:string){try{return JSON.parse(islandStorage.getItem(key+world)??'{}')}catch{return {}}}
function write(world:string,state:ReturnType<typeof detective>){try{islandStorage.setItem(key+world,JSON.stringify(state.snapshot()))}catch{/* Local only. */}}
export function mysteryActions(id:ResidentId,actor:number|undefined=activeActor,world=localWorld()){
 const state=detective(world,read(world))
 const actions:{text:string,stays:true,run:()=>string|void}[]=[]
 const detail=easterOffer(id,contextAt(islandNow(),islandWeather()),world)
 actions.push({text:'오늘의 작은 비밀 살펴보기',stays:true,run:()=>detail.line})
 if(actor!==undefined)for(const clue of state.available(id)){
  if(clue.found){actions.push({text:'단서 다시 듣기 · '+clue.title,stays:true,run:()=>clue.line});continue}
  actions.push({text:'탐정 수첩 · '+clue.title,stays:true,run:()=>{
   if(!state.discover(actor,clue.caseId,clue.index,id))return
   write(world,state)
   const progress=state.progress(clue.caseId)
   const solution=progress.mask===7?state.solve(actor,clue.caseId):undefined
   if(solution)write(world,state)
   return clue.line+(solution?' '+solution:' · 단서 기록 완료')
  }})
 }
 return actions
}
export function mountLivingClues(panel:HTMLElement,actor:number|undefined,id:string,world?:string){
 if(!isResident(id))return
 for(const action of mysteryActions(id,actor,world)){
  const b=document.createElement('button');b.type='button';b.textContent=action.text
  b.onclick=()=>{const line=action.run();if(line){b.textContent=line;b.disabled=true}}
  panel.append(b)
 }
}
export function detectiveSummary(world=localWorld()){
 const state=detective(world,read(world))
 return cases.map(story=>{const p=state.progress(story.id);return {title:story.title,found:[0,1,2].filter(i=>p.mask&(1<<i)).length,solved:p.solved}})
}
