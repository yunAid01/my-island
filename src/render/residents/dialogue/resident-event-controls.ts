import {islandNow} from '../../../island-time.ts'
import {islandStorage} from '../../island-storage.ts'
import {residentEventState} from '../../../world/residents/dialogue/resident-events.ts'
import type {Hobby} from '../../../world/residents/life/resident-life.ts'
import {groupTeaEvent} from '../../../world/residents/dialogue/group-tea-event.ts'
import {performanceEvent} from '../../../world/residents/dialogue/performance-event.ts'
const storage='kkuik.resident-events.v1',stageStorage='kkuik.resident-performance.v1',groupTeaStorage='kkuik.resident-group-tea.v1'
function load(key=storage){
 try{return JSON.parse(islandStorage.getItem(key)??'{}')}catch{return {}}
}
export function residentEventControls(){
 const state=residentEventState(load()),performance=performanceEvent(load(stageStorage)),groupTea=groupTeaEvent(load(groupTeaStorage))
 function save(){
  try{islandStorage.setItem(storage,JSON.stringify(state.snapshot()))}catch{/* Local session still works. */}
 }
 function savePerformance(){try{islandStorage.setItem(stageStorage,JSON.stringify(performance.snapshot()))}catch{/* Local session only. */}}
 function performanceControl(actions:HTMLElement,key:string){
  const b=document.createElement('button');b.type='button';b.style.cssText='flex:1 0 100%'
  function draw(){b.textContent=performance.completed(key)?'오늘은 내가 관객 · 완료':performance.armed(key)?'공연장에서 8초 이상 춤춰 줘!':'오늘은 내가 관객 · 공연 준비하기';b.disabled=performance.armed(key)||performance.completed(key)}
  b.onclick=()=>{if(performance.arm(key)){savePerformance();draw()}}
  actions.append(b);draw()
 }
 let refresh:(()=>void)|undefined
 return {
  mount(actions:HTMLElement,actor:number|undefined,id:string,hobby:Hobby|undefined){
   refresh=undefined
   if(actor===undefined)return
   const key=String(actor),initial=state.offer(key,id,hobby,islandNow())
   if(!initial)return
   const box=document.createElement('details'),summary=document.createElement('summary')
   box.style.cssText='flex:1 0 100%;color:#573c30;background:#fff4d9;border:2px solid #e1bd81;border-radius:12px;padding:8px 12px;max-height:28vh;overflow:auto'
   const message=document.createElement('div'),choices=document.createElement('div')
   message.setAttribute('aria-live','polite');message.style.cssText='margin:8px 0;font-size:15px;line-height:1.5;word-break:keep-all';summary.style.cssText='font-weight:700;cursor:pointer';choices.style.cssText='display:flex;gap:6px;flex-wrap:wrap'
   box.append(summary,message,choices);actions.append(box)
   function draw(){
    const offer=state.offer(key,id,hobby,islandNow())
    if(!offer){summary.textContent='다음 만남 기다리기';message.textContent='일단 물어봐바. 괜찮아, 내일 또 얘기하자!';choices.replaceChildren();return}
    box.hidden=false
    summary.textContent=offer.title+(offer.completed?' · 완료':'')
    message.textContent=offer.line;choices.replaceChildren()
    for(const option of offer.choices){
     const button=document.createElement('button');button.type='button';button.textContent=option.label
     button.onclick=e=>{e.stopPropagation();if(state.choose(key,offer.event,option.id,islandNow(),hobby)){save();draw()}}
     choices.append(button)
    }
   }
   refresh=draw;draw();if(id==='kang'&&initial.completed)performanceControl(actions,key)
  },
  inviteTea(actor:number|undefined,members:readonly number[]){
   const key=String(actor);return groupTea.available(key,members)?()=>groupTea.begin(key,members):undefined
  },
  groupTea(actor:number|undefined,members:readonly number[]|undefined,dt:number){
   const next=groupTea.tick(String(actor),members,dt)
   if(next.changed)try{islandStorage.setItem(groupTeaStorage,JSON.stringify(groupTea.snapshot()))}catch{/* Session-only. */}
   return next.snack
  },
  stage(actor:number|undefined,dt:number,localDance:boolean){
   const next=performance.tick(String(actor),dt,localDance);if(next.changed)savePerformance();return next.watching
  },
  tea(actor:number|undefined,id:string){
   if(actor!==undefined&&state.sharedTea(String(actor),id,islandNow())){save();refresh?.()}
  }
 }
}
