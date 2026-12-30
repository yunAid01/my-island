import {islandNow,islandWeather} from '../../../island-time.ts'
import {islandStorage,selectedWorld} from '../../online/island-storage.ts'
import {contextAt,contextualLine} from '../../../world/residents/dialogue/context-talk.ts'
import {livingOpportunity,type Activity} from '../../../world/residents/life/living-plan.ts'
import {cast,isResident,type ResidentId} from '../../../world/residents/dialogue/living-cast.ts'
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
const suggestions:Record<Activity,string>={
 home:'집에서 차를 마셔',shop:'가게를 둘러봐',train:'기차를 타',fish:'낚시해',swim:'수영해',
 run:'달려',pet:'반려동물과 놀아',campfire:'모닥불을 쬐어',picnic:'소풍을 가',rest:'쉬어'
}
export function mysteryActions(id:ResidentId,actor:number|undefined=activeActor,world=localWorld()){
 const state=detective(world,read(world))
 const actions:{text:string,stays:true,run:()=>string|void}[]=[]
 const context=contextAt(islandNow(),islandWeather())
 const detail=easterOffer(id,context,world)
 actions.push({text:'오늘의 작은 비밀 살펴보기',stays:true,run:()=>detail.line})
 const idea=livingOpportunity(world,context)
 if(idea)actions.push({text:'지금은 뭐 하면 좋을까?',stays:true,run:()=>
  idea.members.map(m=>cast[m][0]).join(' · ')+'한테 같이 '+suggestions[idea.activity]+' 보자고 할까?'})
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
