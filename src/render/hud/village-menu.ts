import {css} from '../village-menu/style.ts'
import type {DecorKind} from '../../world/plaza/village-decor.ts'
import {isFlower} from '../../world/nature/flower-decor.ts'
import {propPhoto} from '../icons/prop-photo.ts'

export type MenuState={
 miles:number,items:{kind:DecorKind,name:string,location:string}[],selected:number,
 shop:{kind:DecorKind,name:string,price:number}[],turn:number,x:number,z:number,error:string,message:string
}

const arrows={up:'위로',left:'왼쪽으로',right:'오른쪽으로',down:'아래로'}
export function villageMenu(run:(action:string,value?:number)=>void){
 const panel=document.createElement('dialog')
 panel.id='villageEditor';panel.dataset.keys='방향키 옮기기|R 돌리기|Esc 닫기'
 panel.setAttribute('aria-labelledby','villageTitle')
 panel.innerHTML='<style>'+css+'</style><div class="vTop">'+
  '<div class="vTitle"><strong id="villageTitle">섬 꾸미기</strong><span class="vBudget"></span></div>'+
  '<output aria-live="polite"></output><button data-action="close" aria-label="꾸미기 닫기">×</button></div>'+
  '<div class="vDock"><div class="vShelf"><nav aria-label="소품 선택">'+
  '<button data-tab="items">내 소품</button><button data-tab="shop">소품 상점</button><button data-tab="flowers" hidden>꽃집</button>'+
  '<button data-page="prev" aria-label="이전 소품">‹</button><button data-page="next" aria-label="다음 소품">›</button></nav>'+
  '<div class="vStrip"></div></div><div class="vPad" role="group" aria-label="위치와 방향">'+
  '<button data-action="up">↑</button><button data-action="left">←</button>'+
  '<button data-action="rotate" aria-label="90도 돌리기" title="돌리기 (R)">↻</button>'+
  '<button data-action="right">→</button><button data-action="down">↓</button></div>'+
  '<div class="vTools"><strong></strong><button data-action="near">내 근처로</button>'+
  '<button data-action="return">가방에 담기</button><button data-action="place">여기에 놓기</button></div></div>'
 document.body.append(panel)
 const el=(selector:string)=>panel.querySelector<HTMLElement>(selector)!
 const top=el('.vTop'),dock=el('.vDock'),strip=el('.vStrip'),status=el('output')
 const items=el('[data-tab=items]'),shop=el('[data-tab=shop]'),florist=el('[data-tab=flowers]')
 const controls=Array.from(panel.querySelectorAll<HTMLButtonElement>('[data-action]'))
 let shopping=false,flowers=false,state:MenuState|undefined,hold=0
 function stop(){window.clearTimeout(hold)}
 for(const button of controls){
  const action=button.dataset.action!
  button.onclick=()=>run(action)
  if(action==='rotate'||Object.hasOwn(arrows,action))button.style.gridArea=action
  if(!Object.hasOwn(arrows,action))continue
  button.setAttribute('aria-label',arrows[action as keyof typeof arrows])
  button.onpointerdown=e=>{
   if(e.button!==0||!e.isPrimary||button.disabled)return
   stop()
   button.setPointerCapture(e.pointerId)
   const step=()=>{
    if(!panel.open||button.disabled)return
    run(action)
    hold=window.setTimeout(step,90)
   }
   run(action)
   hold=window.setTimeout(step,340)
  }
  button.onpointerup=button.onpointercancel=button.onlostpointercapture=stop
  button.onclick=e=>{if(!e.detail)run(action)}
 }
 window.addEventListener('blur',stop)
 for(const [name,direction] of [['prev',-1],['next',1]] as const){
  el('[data-page='+name+']').onclick=()=>strip.scrollBy({left:direction*strip.clientWidth*.88,behavior:'smooth'})
 }
 // Keep real buttons mounted during moves and purchases, preserving keyboard
 // focus and the scroll position even when many copies have the same name.
 function shelf(s:MenuState){
  items.textContent='내 소품 '+s.items.length
  items.setAttribute('aria-pressed',String(!shopping))
  shop.setAttribute('aria-pressed',String(shopping&&!flowers))
  florist.setAttribute('aria-pressed',String(shopping&&flowers))
  const list=shopping?s.shop.filter(v=>isFlower(v.kind)===flowers):s.items
  while(strip.children.length>list.length)strip.lastElementChild!.remove()
  list.forEach((item,i)=>{
   let b=strip.children[i] as HTMLButtonElement|undefined
   if(!b){
    b=document.createElement('button')
    b.dataset[shopping?'buy':'choose']=String(i)
    const {kind}=item
    b.onclick=()=>run(shopping?'buy':'choose',shopping?s.shop.findIndex(v=>v.kind===kind):i)
    strip.append(b)
   }
   if(b.dataset.kind!==item.kind){
    b.dataset.kind=item.kind
    b.innerHTML=propPhoto(item.kind)+'<span></span><small></small>'
    b.querySelector('span')!.textContent=item.name
   }
   const info=b.querySelector('small')!
   if('price' in item){
    info.textContent=item.price+'마일 구매'
    b.disabled=s.miles<item.price
   }else{
    info.textContent=(i+1)+' · '+item.location
    b.setAttribute('aria-pressed',String(i===s.selected))
   }
  })
 }
 function tab(buy:boolean,bloom=false){
  if(!state)return
  shopping=buy;flowers=bloom
  strip.replaceChildren()
  shelf(state)
  if(!shopping)strip.children[state.selected]?.scrollIntoView({block:'nearest',inline:'center'})
 }
 items.onclick=()=>tab(false)
 shop.onclick=()=>tab(true)
 florist.onclick=()=>tab(true,true)
 function update(s:MenuState){
  state=s
  if(!panel.open)return
  shelf(s)
  const selected=s.items[s.selected]
  el('.vBudget').textContent=s.miles.toLocaleString('ko-KR')+'마일'
  const title=el('.vTools strong')
  title.textContent=selected?selected.name:'소품을 골라 줘'
  const detail=document.createElement('span')
  detail.textContent=selected?'('+s.x+', '+s.z+') · '+90*s.turn+'°':'상점에서 구매할 수 있어.'
  title.append(detail)
  status.textContent=s.message||s.error||(selected?'방향키로 옮기고 ↻로 돌려 봐.':'원하는 소품을 눌러 구매해 봐.')
  status.classList.toggle('warn',!!s.error&&!s.message)
  for(const button of controls){
   const action=button.dataset.action
   button.disabled=action!=='close'&&(!selected||action==='place'&&!!s.error||action==='return'&&selected.location==='가방')
  }
 }
 panel.oncancel=e=>{e.preventDefault();run('close')}
 panel.onkeydown=e=>{
  e.stopPropagation()
  if(e.ctrlKey||e.altKey||e.metaKey||e.isComposing)return
  const dir=e.key.startsWith('Arrow')?e.key.slice(5).toLowerCase():''
  if(dir||e.code==='KeyR'||e.code==='Escape'){
   e.preventDefault()
   if(!dir&&e.repeat)return
   controls.find(b=>b.dataset.action===(dir||(e.code==='KeyR'?'rotate':'close')))?.click()
  }else if(e.repeat&&(e.code==='Space'||e.code==='Enter'))e.preventDefault()
 }
 return {open:()=>panel.open,update,
  show(bloom=false){
   if(panel.open)return
   florist.hidden=!bloom
   panel.showModal()
   tab(bloom||!state?.items.length,bloom)
   if(state)update(state)
  },
  hide(){stop();panel.close()},
  bounds:()=>({top:top.getBoundingClientRect().bottom+7,bottom:dock.getBoundingClientRect().top-7})
 }
}
