import type {Settlement} from '../../world/land/settlement.ts'
import {menuPhoto} from '../icons/menu-photo.ts'
export {pocketStyle} from './style.ts'

// The first page of the bag: one pocket of roomy slots. Tools, supplies and
// foraged things sit side by side, and free slots stay visible as faint dots.
export const pocketSpaces=40
export const pocketRows=(items:number,columns:number)=>Math.max(3,Math.ceil(items/columns))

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
 const extra=document.createElement('div')
 extra.className='itemSlots'
 for(const kind of ['flower','mushroom'] as const){
  const n=s.forage?.[kind]??0
  if(n)extra.append(slot(kind,menuPhoto(kind),kind==='flower'?'들꽃':'버섯',n,()=>basket?.scrollIntoView({block:'nearest'})))
 }
 if(actions.fish)extra.append(slot('fish',menuPhoto('fish'),'물고기',actions.fish,actions.openFish))
 const free=document.createElement('div')
 free.className='freeSlots'
 free.setAttribute('aria-hidden','true')
 free.innerHTML='<i></i>'.repeat(pocketSpaces)
 grid.append(tools,items,extra,free)
 // Rows hang in a gentle arc. The shelf redraws itself when it is sorted, so
 // the places are handed out again each time.
 const hang=()=>{
  const cells=[tools,items,extra,free].flatMap(part=>Array.from(part.children) as HTMLElement[])
  const n=cells.length-free.childElementCount,wide=pocketRows(n,8),slim=pocketRows(n,5)
  grid.style.setProperty('--wideRows',String(wide))
  grid.style.setProperty('--slimRows',String(slim))
  cells.forEach((node,i)=>{
   node.style.setProperty('--n',String(i))
   node.style.setProperty('--wide',arc(i,8)+'px')
   node.style.setProperty('--slim',arc(i,5)+'px')
   node.style.setProperty('--wideShown',i<wide*8?'1':'0')
   node.style.setProperty('--slimShown',i<slim*5?'1':'0')
  })
 }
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
 for(const id of ['suppliesBtn','openAvatars','openGarage','openYard','openDecor','openTales','bugGuide','monsterGuide']){
  const b=find('#'+id)
  if(b)links.append(b)
 }
 for(const [id,name] of [['bugGuide','bug0'],['monsterGuide','dragon'],['openTales','help']] as const)links.querySelector('#'+id)?.insertAdjacentHTML('afterbegin',menuPhoto(name))
 if(gear)gear.replaceWith(sheet)
 else body.prepend(sheet)
 if(performance.now()-lastOpen>900)sheet.classList.add('opening')
 lastOpen=performance.now()
 setTimeout(()=>sheet.classList.remove('opening'),900)
 sheet.before(bar);sheet.after(links)
 return sheet
}
