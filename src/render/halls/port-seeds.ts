import type {Settlement} from '../../world/land/settlement.ts'
import {names,ids,type Region} from '../../world/land/terrain.ts'
import {plantsOf} from '../../world/halls/plants.ts'
import {buySeed} from '../../world/halls/market.ts'
import {seedRow} from './book.ts'
import {dressBook} from './style.ts'
/** The seed shelf on every harbour stall, filled into the page the stall drew. */
export function portSeeds(host:HTMLElement,s:Settlement,region:Region,link:{now:()=>number,locked:()=>boolean,bought:()=>void}){
 dressBook();host.className='portSeeds'
 const title=document.createElement('h3');title.textContent=(region==='home'?'꾸익섬':names[ids.indexOf(region)])+'에서만 파는 씨앗'
 const note=document.createElement('small');note.textContent='꾸익 식물원 안에 있는 나의 온실에 심어 봐.'
 host.replaceChildren(title,...plantsOf(region).map(p=>seedRow(s,p.kind,link.now(),link.locked(),()=>{if(!link.locked()&&buySeed(s,p.kind,region,link.now()))link.bought()})),note)
}
