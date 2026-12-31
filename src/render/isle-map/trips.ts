import {ids,names} from '../../world/land/terrain.ts'
import {islands,type IslandId} from '../../world/land/islands.ts'
import {outbound} from '../../world/travel/travel-fares.ts'
import {islet} from '../land/islets.ts'

export type Depart=(index:number,alone:boolean)=>void
export const tripStyle=`
 #isleTrips{margin-top:9px;padding:8px;border-radius:14px;background:#d9efe9;color:#1d5c5a}
 #isleTrips[hidden]{display:none}
 #isleTrips h3{margin:0 3px 6px;font-size:13px;font-weight:900}
 #isleTrips .trips{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:5px}
 #isleMap #isleTrips .trips button{display:grid;justify-items:center;gap:1px;min-width:0;min-height:44px;padding:4px 2px 5px;border-radius:10px;background:#fffdf2;color:#23564f;font-size:12px;font-weight:800;line-height:1.2;letter-spacing:-.04em;white-space:nowrap}
 #isleMap #isleTrips .trips button[aria-pressed=true]{background:#1f7d69;color:#fffbe8}
 #isleTrips .trips svg{width:38px;height:27px}
 #isleTrips .leave{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin-top:7px}
 #isleTrips .leave[hidden]{display:none}
 #isleTrips .leave span{flex:1 1 130px;margin-left:3px;font-size:12.5px;font-weight:750;word-break:keep-all}
 #isleMap #isleTrips .leave button{min-height:40px;padding:8px 13px;border-radius:10px;background:#1f7d69;color:#fffbe8;font-size:13px;font-weight:900;white-space:nowrap}
 #isleMap #isleTrips .leave [data-together]{background:#ffdf93;color:#5b3a2b}`

/** Under the map of 꾸익섬: the eight islands, their fares and the way there. */
export function isleTrips(box:HTMLElement,close:()=>void,depart?:Depart){
 const list=box.querySelector<HTMLElement>('.trips')!,leave=box.querySelector<HTMLElement>('.leave')!,line=leave.querySelector('span')!
 let picked=0
 const mark=()=>{
  leave.hidden=!picked
  list.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.trip===ids[picked])))
 }
 ids.forEach((id,i)=>{
  if(id==='home')return
  const button=document.createElement('button')
  button.type='button';button.dataset.trip=id
  button.innerHTML=islet(id)+'<span>'+names[i]+'</span>'
  button.onclick=()=>{
   picked=i;mark()
   line.textContent=names[i]+' · '+islands[id as IslandId].ride+' · '+outbound[id as IslandId]+'마일'
   leave.scrollIntoView({block:'nearest'})
  }
  list.append(button)
 })
 const go=(alone:boolean)=>{if(!picked)return;const to=picked;close();depart?.(to,alone)}
 leave.querySelector<HTMLButtonElement>('[data-alone]')!.onclick=()=>go(true)
 leave.querySelector<HTMLButtonElement>('[data-together]')!.onclick=()=>go(false)
 return {
  reset(){picked=0;mark()},
  show(home:boolean){const hidden=!home||!depart;if(box.hidden!==hidden)box.hidden=hidden}
 }
}
