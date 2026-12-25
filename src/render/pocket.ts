export {pocketStyle} from './pocket/style.ts'
import type {Settlement} from '../world/settlement.ts'
import {findArt} from './market-basket.ts'
import {toolPhoto} from './tool-photo.ts'
import {collectiblePhoto,type MenuPhoto} from './collectible-photo.ts'
import type {Tool} from '../world/equipment.ts'
// The first page of the bag: one pocket of roomy slots. Tools, supplies and
// foraged things sit side by side, and free slots stay visible as faint dots.
export const pocketSpaces=40
const line=(body:string)=>'<svg viewBox="0 0 40 40" stroke="#6e4934" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">'+body+'</svg>'
const fishIcon=line('<path d="M4 21Q10 9 22 10Q30 12 37 7Q35 15 35 20Q36 27 38 33Q30 29 23 31Q10 33 4 21Z" fill="#78cfe0"/><path d="M8 24Q17 30 27 27" stroke="#fff6d8" fill="none"/><circle cx="12" cy="18" r="2" fill="#4a352c" stroke="none"/><path d="M19 15Q23 20 19 26" fill="none"/>')
const bugIcon=line('<path d="M20 13Q8 2 4 12Q3 22 18 22Q6 25 9 32Q14 38 20 25" fill="#ffc559"/><path d="M20 13Q32 2 36 12Q37 22 22 22Q34 25 31 32Q26 38 20 25" fill="#ffa86b"/><path d="M20 11V29M20 11Q18 5 14 4M20 11Q22 5 26 4" stroke-width="2.6" fill="none"/>')
// Depth of a slot below the middle of its row.
export function arc(i:number,columns:number){
 const u=(i%columns)/(columns-1)*2-1
 return Math.round((columns>6?26:15)*u*u)
}
let lastOpen=-Infinity
type Actions={fish:number,openFish:()=>void}
export function pocket(body:HTMLElement,s:Settlement,actions:Actions){
 const find=<E extends HTMLElement>(q:string)=>body.querySelector<E>(q)
 // On a trip the bag has no tool shelf or foraging basket, only what is carried.
 const tools=find('.toolSlots')??Object.assign(document.createElement('div'),{className:'toolSlots'}),items=find('.itemSlots')!
 const gear=find('.equip'),store=find('.warehouse')!,basket=find('.wildBasket')
 const sheet=document.createElement('section')
 sheet.className='pocket'
 const grid=document.createElement('div')
 grid.className='pocketGrid'
 function slot(id:string,icon:string,name:string,count:number,run:()=>void){
  const b=document.createElement('button')
  b.type='button';b.dataset.pocket=id
  b.innerHTML=icon+'<strong>'+name+'</strong><b>'+count.toLocaleString('ko')+'</b>'
  b.setAttribute('aria-label',name+' '+count+'개')
  b.onclick=run
  return b
 }
 for(const b of tools.querySelectorAll<HTMLButtonElement>('[data-tool]')){
  b.querySelector('svg')?.replaceWith(toolPhoto(b.dataset.tool as Tool))
 }
 const extra=document.createElement('div')
 extra.className='itemSlots'
 for(const kind of ['flower','mushroom'] as const){
  const n=s.forage?.[kind]??0
  if(n)extra.append(slot(kind,collectiblePhoto(kind,line(findArt[kind])),kind==='flower'?'들꽃':'버섯',n,()=>basket?.scrollIntoView({block:'nearest'})))
 }
 if(actions.fish)extra.append(slot('fish',collectiblePhoto('fish',fishIcon),'물고기',actions.fish,actions.openFish))
 const free=document.createElement('div')
 free.className='freeSlots'
 free.setAttribute('aria-hidden','true')
 free.innerHTML='<i></i>'.repeat(pocketSpaces)
 grid.append(tools,items,extra,free)
 // Rows hang in a gentle arc. The shelf redraws itself when it is sorted, so
 // the places are handed out again each time.
 const hang=()=>[tools,items,extra,free].flatMap(part=>Array.from(part.children) as HTMLElement[]).forEach((node,i)=>{
  node.style.setProperty('--n',String(i))
  node.style.setProperty('--wide',arc(i,8)+'px')
  node.style.setProperty('--slim',arc(i,5)+'px')
  // Four full rows on either layout; the rest waits until it is needed.
  node.style.setProperty('--wideShown',i<32?'1':'0')
  node.style.setProperty('--slimShown',i<20?'1':'0')
 })
 hang()
 new MutationObserver(hang).observe(items,{childList:true})
 // Sorting controls and both hints keep their own handlers, only their place changes.
 const bar=document.createElement('div')
 bar.className='pocketBar'
 bar.append(...store.querySelectorAll(':scope>.shelfTitle'))
 const hints=document.createElement('div')
 hints.className='pocketHint'
 const toolHint=gear?.querySelector('.toolHint')
 if(toolHint)hints.append(toolHint)
 hints.append(store.querySelector('.stockHint')!)
 const bare=gear?.querySelector<HTMLElement>('[data-tool=""]')
 if(bare){bare.classList.add('emptyHand');hints.prepend(bare)}
 sheet.append(grid,hints)
 const relics=gear?.querySelector('.relicShelf')
 if(relics)sheet.append(relics)
 // Doors to other rooms of the game: small cards instead of full-width rows.
 const links=document.createElement('div')
 links.className='pocketLinks'
 for(const id of ['suppliesBtn','openAvatars','openGarage','openYard','openDecor','openTales','bugGuide']){
  const b=find('#'+id)
  if(b)links.append(b)
 }
 const linkPhotos:Record<string,MenuPhoto>={suppliesBtn:'worm',openAvatars:'face',openGarage:'car',openYard:'build',openDecor:'furniture',openTales:'help',bugGuide:'bug0'}
 for(const b of Array.from(links.children)){const pic=linkPhotos[b.id],old=b.querySelector('svg');if(pic){const html=collectiblePhoto(pic,old?.outerHTML??(b.id==='bugGuide'?bugIcon:''));if(old)old.outerHTML=html;else b.insertAdjacentHTML('afterbegin',html)}}
 if(gear)gear.replaceWith(sheet)
 else body.prepend(sheet)
 if(performance.now()-lastOpen>900)sheet.classList.add('opening')
 lastOpen=performance.now()
 setTimeout(()=>sheet.classList.remove('opening'),900)
 sheet.after(bar,links)
 return sheet
}
