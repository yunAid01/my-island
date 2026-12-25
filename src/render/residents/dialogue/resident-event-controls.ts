import {islandStorage} from '../../island-storage.ts'
import {residentEventState} from '../../../world/residents/dialogue/resident-events.ts'
import type {Hobby} from '../../../world/residents/life/resident-life.ts'
const storage='kkuik.resident-events.v1'
function load(){
 try{return JSON.parse(islandStorage.getItem(storage)??'{}')}catch{return {}}
}
export function residentEventControls(){
 const state=residentEventState(load())
 function save(){
  try{islandStorage.setItem(storage,JSON.stringify(state.snapshot()))}catch{/* Local session still works. */}
 }
 let refresh:(()=>void)|undefined
 return {
  mount(actions:HTMLElement,actor:number|undefined,id:string,hobby:Hobby|undefined){
   refresh=undefined
   if(actor===undefined)return
   const key=String(actor),initial=state.offer(key,id,hobby,Date.now())
   if(!initial)return
   const box=document.createElement('details'),summary=document.createElement('summary')
   box.style.cssText='flex:1 0 100%;color:#573c30;background:#fff4d9;border:2px solid #e1bd81;border-radius:12px;padding:8px 12px;max-height:28vh;overflow:auto'
   const message=document.createElement('div'),choices=document.createElement('div')
   message.setAttribute('aria-live','polite');message.style.cssText='margin:8px 0;font-size:15px;line-height:1.5;word-break:keep-all';summary.style.cssText='font-weight:700;cursor:pointer';choices.style.cssText='display:flex;gap:6px;flex-wrap:wrap'
   box.append(summary,message,choices);actions.append(box)
   function draw(){
    const offer=state.offer(key,id,hobby,Date.now())
    if(!offer){summary.textContent='다음 만남 기다리기';message.textContent='일단 물어봐바. 괜찮아, 내일 또 얘기하자!';choices.replaceChildren();return}
    box.hidden=false
    summary.textContent=offer.title+(offer.completed?' · 완료':'')
    message.textContent=offer.line;choices.replaceChildren()
    for(const option of offer.choices){
     const button=document.createElement('button');button.type='button';button.textContent=option.label
     button.onclick=e=>{e.stopPropagation();if(state.choose(key,offer.event,option.id,Date.now(),hobby)){save();draw()}}
     choices.append(button)
    }
   }
   refresh=draw;draw()
  },
  tea(actor:number|undefined,id:string){
   if(actor!==undefined&&state.sharedTea(String(actor),id,Date.now())){save();refresh?.()}
  }
 }
}
