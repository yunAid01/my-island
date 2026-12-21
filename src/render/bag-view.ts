import {ids,names} from '../world/terrain.ts'
import {stores} from '../world/port-shops.ts'
import {supplies,type CatchRow,type SupplyGroup} from '../world/bag.ts'
import type {Settlement} from '../world/settlement.ts'
import {drawCrest} from './island-crest.ts'

// All artwork uses local constants and validated numeric inventory counts.
const svg=(path:string)=>'<svg viewBox="0 0 40 40" fill="none" stroke="#6e4934" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+path+'</svg>'
export const satchelIcon=svg('<path d="M13 12V9C13 1 27 1 27 9V12" stroke-width="4"/><path d="M6 14Q5 9 11 9H29Q35 9 34 14L36 30Q37 36 30 36H10Q3 36 4 30Z" fill="#e89546"/><path d="M5 14Q20 18 35 14L34 22Q29 26 20 26T6 22Z" fill="#c66b37"/><rect x="5" y="10" width="30" height="11" rx="4" fill="#ffce6f"/><path d="M9 14H29" stroke="#fff1bd"/><rect x="16" y="17" width="8" height="11" rx="2" fill="#854e33"/><circle cx="20" cy="23" r="2" fill="#ffdf8e" stroke="none"/><path d="M7 31H31" stroke="#ffdb9f" stroke-dasharray="2 3"/>')
const charms=[
 svg('<g transform="rotate(-27 20 20)"><path d="M5 6H15V21A5 5 0 0 0 25 21V6H35V21A15 15 0 0 1 5 21Z" fill="#ed6c5b"/><path d="M5 6H15V13H5ZM25 6H35V13H25Z" fill="#dcf6fa"/><path d="M9 17V23Q10 27 14 29" stroke="#ffbba2"/></g>'),
 svg('<path d="M8 35L26 10" stroke-width="8"/><path d="M8 35L26 10" stroke-width="4" stroke="#fab451"/><g transform="rotate(34 25 13)"><rect x="10" y="7" width="29" height="13" rx="4" fill="#6aa6c1"/><path d="M15 8V19M33 8V19" stroke="#c8edf9"/></g>'),
 svg('<path d="M15 15L10 7Q14 4 20 8Q26 3 30 7L25 15C39 28 34 36 20 36S0 28 15 15Z" fill="#f48b6c"/><path d="M13 14H27" stroke-width="5"/><path d="M13 14H27" stroke="#ffcd57"/><path fill="#ffe796" d="M20 18L23 23L28 25L23 27L20 32L17 27L12 25L17 23Z" stroke-width="1.3"/>')
]
const riceIcon=svg('<path d="M5 17Q6 10 12 10Q14 4 21 7Q26 5 29 11Q35 11 35 18Z" fill="#fffdf0"/><path d="M15 13L17 11M20 15L22 13M26 11L28 14M10 16L12 14" stroke="#d6af6a"/><path d="M13 29H27V34Q20 36 13 34Z" fill="#4e9f96"/><path d="M3 18H37Q34 32 20 32T3 18Z" fill="#83d1c1"/><path d="M8 22Q20 25 32 22" stroke="#fff6cc"/>')
export const tile=(i:number)=>'<i class="bagSprite" aria-hidden="true" style="background-position:'+i*20+'% center"></i>'

export function storage(host:HTMLElement,s:Settlement,personal:boolean){
 const sheet=document.createElement('div')
 sheet.className='warehouse'
 sheet.innerHTML='<div class="shelfTitle"><h3>'+(personal?'내 창고':'공동 창고')+'</h3><button id="quantitySort" aria-pressed="false">수량순</button><button id="ownedOnly" aria-pressed="false">보유 중만</button></div>'+
  '<div class="shelfTitle supplyGroups" role="group" aria-label="창고 물건 분류"></div>'+
  '<div class="itemSlots"></div><div class="stockHint" aria-live="polite"></div>'+
  '<div class="animalKit"><h3>펫 장비</h3>'+['자석','망치','복주머니'].map((name,i)=>'<span>'+charms[i]+name+' <b>'+s.gear[i]+'</b></span>').join('')+'</div>'+
  '<details class="harborBook"><summary>항구 배지 <b>'+s.badges.length+' / '+ids.length+'</b></summary><div class="stampPage"></div></details>'
 host.append(sheet)
 const slots=sheet.querySelector<HTMLElement>('.itemSlots')!
 slots.style.gridTemplateColumns='repeat(auto-fit,minmax(min(100%,72px),1fr))'
 const hint=sheet.querySelector<HTMLElement>('.stockHint')!
 const owned=sheet.querySelector<HTMLButtonElement>('#ownedOnly')!
 const sort=sheet.querySelector<HTMLButtonElement>('#quantitySort')!
 const groups=sheet.querySelector<HTMLElement>('.supplyGroups')!
 const labels:Record<SupplyGroup,string>={all:'전체',materials:'재료',crops:'농작물'}
 let byQuantity=false,selected='',group:SupplyGroup='all'
 const redraw=()=>draw(owned.getAttribute('aria-pressed')==='true')
 for(const key of Object.keys(labels) as SupplyGroup[]){
  const button=document.createElement('button')
  button.type='button'
  button.dataset.group=key
  button.textContent=labels[key]
  button.style.cssText='flex:1;justify-content:center;min-height:36px'
  button.onclick=()=>{group=key;redraw()}
  groups.append(button)
 }
 function describe(item:ReturnType<typeof supplies>[number]|undefined,empty=false){
  hint.textContent=item?item.hint:empty?'이 분류에 보유한 물건이 없어요.':'물건을 누르면 쓰임새와 판매가를 알 수 있어요.'
  if(item?.detail){
   const detail=document.createElement('strong')
   detail.textContent=item.detail
   detail.style.cssText='display:block;margin-top:4px;color:#126554;overflow-wrap:anywhere'
   hint.append(detail)
  }
 }
 function draw(only:boolean){
  const rows=supplies(s,only,byQuantity,group)
  const current=rows.find(row=>row.id===selected)
  if(!current)selected=''
  for(const button of groups.querySelectorAll('button'))button.setAttribute('aria-pressed',String(button.dataset.group===group))
  sort.setAttribute('aria-pressed',String(byQuantity))
  owned.setAttribute('aria-pressed',String(only))
  slots.replaceChildren()
  describe(current,!rows.length)
  for(const item of rows){
   const button=document.createElement('button')
   button.dataset.item=item.id
   button.dataset.count=String(item.count)
   button.setAttribute('aria-pressed',String(item.id===selected))
   const icon=item.id==='rice'?'<i class="bagSprite" style="background:none">'+riceIcon+'</i>':tile(item.tile)
   button.innerHTML=icon+'<strong>'+item.label+'</strong><b>× '+item.count.toLocaleString('ko')+'</b>'
   button.onclick=()=>{
    selected=item.id
    for(const el of slots.querySelectorAll('button'))el.setAttribute('aria-pressed',String(el===button))
    describe(item)
   }
   slots.append(button)
  }
 }
 draw(false)
 sort.onclick=()=>{
  byQuantity=!byQuantity
  redraw()
 }
 owned.onclick=()=>draw(owned.getAttribute('aria-pressed')!=='true')
 const album=sheet.querySelector('details')!
 const page=sheet.querySelector<HTMLElement>('.stampPage')!
 album.ontoggle=()=>{
  if(!album.open||page.childElementCount)return
  ids.forEach((id,i)=>{
   const owned=s.badges.includes(id),entry=stores[id]
   const stamp=document.createElement('div')
   stamp.className=owned?'stamp earned':'stamp'
   stamp.innerHTML='<canvas width="120" height="120" aria-hidden="true"></canvas><strong>'+entry.gift+'</strong><small>'+names[i]+' · '+(owned?'획득':entry.price+'마일')+'</small>'
   const ctx=stamp.querySelector('canvas')!.getContext('2d')
   if(ctx){ctx.scale(.2,.2);drawCrest(ctx,id)}
   page.append(stamp)
  })
  album.scrollIntoView({block:'nearest'})
 }
}

// Give the field guide distinct silhouettes even before discovery.
export function fishIcon({f,index}:CatchRow,known:boolean){
 const color=known?'#'+f.color.toString(16).padStart(6,'0'):'#a8bdb9'
 const pattern=[
  '<path d="M27 14Q35 24 27 32M37 15Q46 24 37 32" stroke="#fff9" stroke-width="4" fill="none"/>',
  '<path fill="none" d="M20 28Q36 30 55 22" stroke="#fff9" stroke-width="4"/>',
  '<g fill="#fff9"><circle cx="31" cy="21" r="3"/><circle cx="43" cy="23" r="2.5"/><circle cx="37" cy="29" r="2"/></g>'
 ]
 const ray=f.name.includes('가오리'),long=/장어|갈치/.test(f.name),round=f.name.endsWith('복'),chubby=/금붕어|디스커스/.test(f.name)
 const shape=ray?'M5 23Q9 14 23 15L43 3L42 16L48 21Q73 17 75 25Q68 21 48 26L40 33L42 45L23 34Q9 34 5 23Z':
  long?'M4 24Q9 10 30 19Q58 33 74 11Q71 40 31 30Q8 33 4 24Z':
  round?'M5 24C8 1 42 0 55 19L70 11L70 38L55 30C42 50 6 46 5 24Z':
  chubby?'M7 24Q15 10 24 11L37 2L49 16Q63 4 75 10L67 23L76 37Q62 44 49 31L33 43L23 37Q13 34 7 24Z':
  'M5 24Q13 11 26 10L37 2L46 10Q55 13 60 21L74 10Q69 24 74 38L60 27Q32 53 5 24Z'
 return '<svg viewBox="0 0 80 48" aria-hidden="true"><path d="'+shape+'" fill="'+color+'" stroke="#28464d77" stroke-linejoin="round" stroke-width="1.5"/>'+
  (known?pattern[long?1:index%3]+'<circle fill="#254047" cx="16" cy="22" r="3"/><circle fill="white" cx="15" cy="21" r="1.1"/>':'')+'</svg>'
}
