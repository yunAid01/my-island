import {prices} from '../world/settlement.ts'
import {order} from '../world/bag.ts'
import {availableTool,isWeapon,type Tool,type Weapon} from '../world/equipment.ts'

const options:readonly [Tool,string,string][]=[
 ['rod','낚싯대','<path d="M5 27Q12 5 25 4" stroke="#c47a2e" stroke-width="3"/><path d="M25 4V18"/><circle cx="11" cy="22" r="4" fill="#e75644"/><path fill="#ffefc5" d="M25 16Q19 24 25 25Q31 24 25 16Z"/><path stroke="#df5344" d="M23 21H27"/>'],
 ['net','뜰채','<path d="M13 18L4 27" stroke="#ab6233" stroke-width="4"/><path d="M11 12L16 23L26 14L21 6Z" fill="#cceaea"/><path d="M14 16L23 9M17 19L26 12M13 10L20 17M16 7L23 14" stroke-width="1"/><ellipse cx="19" cy="12" rx="10" ry="7" transform="rotate(-43 19 12)" stroke="#d39130" stroke-width="3"/>'],
 ['shovel','삽','<path d="M11 21L22 10" stroke="#b3743a" stroke-width="4"/><path d="M5 20Q1 26 12 29L15 23L9 17Z" fill="#f0a346"/><path fill="#9fc5da" d="M13 11L20 5Q25 2 29 3Q30 10 26 14L21 19Z"/><path d="M16 16L22 10"/>'],
 ['hammer','망치','<path d="M5 27L20 12" stroke="#a46337" stroke-width="5"/><path d="M11 9L17 3L29 15L23 21Z" fill="#80a0b6"/><path d="M10 10L18 2M22 22L30 14" stroke="#e6a939" stroke-width="4"/>'],
 ['axe','도끼','<path d="M6 27L23 6" stroke="#ad6335" stroke-width="5"/><path fill="#aacbdb" d="M13 4L22 7L29 13L23 23Q14 20 9 13Z"/><path stroke="#f3fdff" d="M12 13Q17 19 23 20"/><path d="M19 5L25 10" stroke="#d29a37" stroke-width="3"/>'],
 ['can','물뿌리개','<path d="M6 14V8Q12 1 18 8V14" stroke="#d49225" stroke-width="3"/><path d="M16 19L27 10L29 13L16 25" fill="#33b2a1"/><path d="M4 13H20V27H4Z" fill="#33b2a1"/><path d="M4 14H20M25 9L30 14" stroke="#edb843" stroke-width="3"/><path d="M12 16V24M8 20H16" stroke="#fff6ca"/>'],
 ['sword','별빛 검','<path d="M8 21L20 5L29 3L26 12L12 24Z" fill="#a6def8"/><path d="M10 22L26 6" stroke="#fff"/><path d="M3 29L12 20" stroke-width="5"/><path d="M5 15Q8 22 18 27" stroke-width="4" stroke="#dd922f"/>'],
 ['spear','파도 창','<path d="M4 29L22 10" stroke="#885434" stroke-width="4"/><path d="M15 12L28 3L23 17L18 16Z" fill="#75d6dd"/><path d="M12 13L21 21" stroke="#f4aa41" stroke-width="3"/><path d="M14 15Q6 11 3 15L10 18Z" fill="#ed7761"/>'],
 ['','맨손','<path d="M9 26L3 17Q3 13 7 15L10 18V7Q12 4 14 7V15V5Q16 2 18 5V15V7Q20 4 22 7V16V10Q24 7 26 10V20Q25 28 17 28Q12 28 9 26Z" fill="#ffddb3"/>']
]
const helpText:Record<Tool,string>={
 rod:'물가에서 지렁이로 낚시를 해요.',net:'얕은 물에 다가가 작은 물고기를 떠요.',
 shovel:'빈 밭을 고르고 씨앗을 심어요.',hammer:'집을 고치거나 별채를 지을 때 써요.',
 axe:'사과나무를 베어 목재를 모아요.',can:'씨앗을 심은 밭에 한 번 물을 줘요.',
 sword:'가까이 다가가 검을 휘둘러요.',spear:'한 걸음 떨어져 창으로 찔러요.',
 '':'들고 있는 도구를 가방에 넣어요.'
}
export function equipMenu(host:HTMLElement,stock:{axe:boolean,can:boolean,forged?:Weapon[]},current:Tool,choose:(tool:Tool)=>void){
 const field=document.createElement('div')
 field.className='equip'
 field.innerHTML='<div class="shelfTitle"><h3>손에 들 도구</h3></div><div class="toolSlots"></div><div class="toolHint" aria-live="polite"></div>'
 const title=field.querySelector('.shelfTitle')!,grid=field.querySelector('.toolSlots')!
 const hint=field.querySelector('.toolHint')!
 const selected=options.find(([id])=>current===id)?.[1]??'맨손'
 const enhanced=(id:Tool)=>isWeapon(id)&&stock.forged?.includes(id)
 const help=(id:Tool)=>enhanced(id)?'야외 공격력 +1 · 던전에서는 기본 공격력이에요.':helpText[id]
 const initial=current?selected+' 장착 중 · '+help(current):'도구를 고르면 바로 손에 들어요.'
 hint.textContent=initial
 for(const [id,name,icon] of options){
  const label=name+(enhanced(id)?' +1':'')
  const button=document.createElement('button')
  const key=String(id?order.indexOf(id)+1:0)
  button.type='button'
  button.dataset.tool=id
  button.disabled=availableTool(id,stock)!==id
  button.setAttribute('aria-pressed',String(id===current))
  button.setAttribute('aria-keyshortcuts',key)
  const price=id==='can'||id==='axe'?prices[id]:0
  const desc=button.disabled?'건축의 제작대에서 만들거나 상점에서 '+price+'마일에 사요.':help(id)
  button.title=label+' · '+desc
  button.setAttribute('aria-label',button.title)
  button.innerHTML='<svg viewBox="0 0 32 32" fill="none" stroke="#354d51" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.8" aria-hidden="true">'+icon+'</svg><strong>'+label+'</strong><kbd>'+key+'</kbd>'
  if(button.disabled)button.insertAdjacentHTML('beforeend','<span>'+price+'마일</span>')
  button.onpointerenter=button.onfocus=()=>{hint.textContent=label+' · '+desc}
  button.onpointerleave=button.onblur=()=>{hint.textContent=initial}
  button.onclick=()=>{
   const dialog=host.closest('dialog')
   choose(id)
   dialog?.close()
  }
  ;(id?grid:title).append(button)
 }
 field.onkeydown=e=>{
  if(!e.key.startsWith('Arrow'))return
  const buttons=Array.from(field.querySelectorAll<HTMLButtonElement>('button:not(:disabled)'))
  const current=buttons.indexOf(e.target as HTMLButtonElement)
  if(current<0)return
  e.preventDefault()
  const dir=e.key==='ArrowLeft'||e.key==='ArrowUp'?-1:1
  buttons[(current+dir+buttons.length)%buttons.length]!.focus()
 }
 host.prepend(field)
}
