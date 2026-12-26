import type {DecorKind} from '../world/village-decor.ts'
import {propPhoto} from './prop-photo.ts'

export type MenuState={
 miles:number,items:{kind:DecorKind,name:string,location:string}[],selected:number,
 shop:{kind:DecorKind,name:string,price:number}[],turn:number,x:number,z:number,error:string,message:string
}

const css=`
body:has(#villageEditor[open]) #game>:not(canvas){visibility:hidden}
#villageEditor{position:fixed;inset:0;margin:0;padding:0;border:0;width:100%;height:100%;max-width:none;max-height:none;background:transparent;color:#1b5146;overflow:hidden;user-select:none;letter-spacing:-.035em;--paper:#fff9e8;--teal:#116d60;--key:42px}
#villageEditor::backdrop{background:linear-gradient(#1739373b,transparent 25% 68%,#1935304a)}
#villageEditor button{border-radius:13px;font-size:14px;letter-spacing:inherit;line-height:1.2;font-weight:800;color:inherit;min-width:0;white-space:nowrap;background:#e4efdb;padding:0 8px;box-shadow:0 2px 0 #59381833}
#villageEditor button:disabled{opacity:.58;cursor:default}
#villageEditor button:focus-visible{outline:3px solid #e88423;outline-offset:-3px}
#villageEditor button:is([data-action=close],[data-action=place],[data-tab][aria-pressed=true]){background:var(--teal);color:#fffde9}
#villageEditor .vTop,#villageEditor .vDock{position:absolute;width:min(96%,940px);left:50%;transform:translateX(-50%)}
#villageEditor .vTop{top:max(12px,env(safe-area-inset-top));display:grid;grid-template-columns:auto 1fr auto;align-items:center;gap:9px}
#villageEditor .vTop>*,#villageEditor .vDock{background:var(--paper);border-radius:16px;box-shadow:0 4px #66462530,0 9px 23px #24473130}
#villageEditor .vTitle{display:flex;gap:14px;align-items:center;padding:11px 19px;white-space:nowrap}
#villageEditor .vTitle strong{font-size:18px}
#villageEditor .vBudget{color:#865421;font-size:14px;font-weight:800}
#villageEditor output{justify-self:center;word-break:keep-all;text-align:center;padding:8px 15px;font-size:14px}
#villageEditor output.warn{color:#9d3525;background:#ffead7}
#villageEditor button[data-action=close]{width:44px;height:44px;border-radius:50%;font-size:24px}
#villageEditor .vDock{display:grid;grid-template-columns:minmax(0,1fr) auto minmax(180px,25%);gap:16px;align-items:center;bottom:max(15px,env(safe-area-inset-bottom));border:3px solid #fffdf4;padding:12px}
#villageEditor .vShelf{min-width:0}
#villageEditor nav{display:flex;gap:6px;margin-bottom:6px}
#villageEditor nav button{height:36px;padding:0 14px}
#villageEditor nav button[data-page]{width:36px;font-size:23px;padding:0}
#villageEditor nav button[data-page=prev]{margin-left:auto}
#villageEditor .vStrip{display:flex;gap:6px;overflow-x:auto;scroll-snap-type:x proximity;scrollbar-width:none;touch-action:pan-x;overscroll-behavior-x:contain;padding-bottom:2px}
#villageEditor .vStrip::-webkit-scrollbar{display:none}
#villageEditor .vStrip button{display:grid;justify-items:center;gap:2px;flex:0 0 90px;scroll-snap-align:start;padding:5px 2px;background:#f3ead4;font-size:13px;line-height:1.15}
#villageEditor .vStrip svg{width:50px;height:50px;filter:drop-shadow(0 2px 0 #975a2921)}
#villageEditor .vStrip small{color:#815022;font-size:11px;letter-spacing:0}
#villageEditor .vStrip button[aria-pressed=true]{background:#ffdfa0;box-shadow:inset 0 0 0 2px #c77927}
#villageEditor .vPad{display:grid;grid-template-columns:repeat(3,var(--key));grid-template-rows:repeat(3,var(--key));grid-template-areas:". up ." "left rotate right" ". down .";gap:3px}
#villageEditor .vPad button{touch-action:none;padding:0;font-size:21px;border-radius:14px}
#villageEditor .vPad button[data-action=rotate]{background:#ffdc8d;color:#75452d;font-size:25px}
#villageEditor .vTools{display:grid;gap:6px;grid-template-columns:1fr 1fr;text-align:center;align-items:center}
#villageEditor .vTools strong,#villageEditor .vTools button[data-action=place]{grid-column:span 2}
#villageEditor .vTools strong{font-size:17px}
#villageEditor .vTools span{display:block;font-size:12px;color:#7a5a37;margin-top:1px}
#villageEditor .vTools button{height:var(--key);padding:0 3px}
@media(hover:hover){#villageEditor button:not(:disabled):hover{filter:brightness(.93)}}
@media(max-width:735px){
 #villageEditor{--key:39px}
 #villageEditor .vTop{grid-template-columns:1fr auto;gap:6px;top:max(7px,env(safe-area-inset-top))}
 #villageEditor .vTitle{justify-self:start;gap:10px;padding:10px 15px}
 #villageEditor .vTitle strong{font-size:16px}
 #villageEditor output{grid-row:2;grid-column:1/-1;font-size:13px;padding:7px 12px}
 #villageEditor .vDock{grid-template-columns:auto 1fr;gap:8px;padding:9px}
 #villageEditor .vShelf{grid-column:1/-1}
 #villageEditor nav button{padding:0 10px;font-size:13px}
 #villageEditor .vTools button{font-size:13px}
 #villageEditor .vStrip button{flex-basis:81px;font-size:12px}
 #villageEditor .vStrip svg{width:35px;height:35px}
}
@media(max-height:540px){
 #villageEditor{--key:33px}
 #villageEditor .vTop{top:max(5px,env(safe-area-inset-top));grid-template-columns:auto 1fr auto}
 #villageEditor .vTitle{padding:7px 12px;gap:6px}
 #villageEditor .vTitle strong{font-size:14px}
 #villageEditor .vBudget,#villageEditor output{font-size:12px}
 #villageEditor output{grid-column:2;grid-row:1;padding:6px 9px}
 #villageEditor button[data-action=close]{width:34px;height:34px}
 #villageEditor .vDock{gap:7px;padding:5px 8px;border-radius:21px;bottom:max(7px,env(safe-area-inset-bottom))}
 #villageEditor nav{gap:4px;margin-bottom:4px}
 #villageEditor nav button{height:32px;padding:0 8px;font-size:12px}
 #villageEditor nav button[data-page]{width:32px}
 #villageEditor .vStrip button{flex-basis:76px;font-size:11px;border-radius:13px}
 #villageEditor .vStrip svg{width:27px;height:27px}
 #villageEditor .vTools{gap:4px}
 #villageEditor .vTools button{font-size:12px}
 #villageEditor .vTools strong{font-size:14px}
 #villageEditor .vTools span{font-size:11px}
}
@media(max-height:540px) and (min-width:540px){
 #villageEditor .vDock{grid-template-columns:minmax(0,1fr) auto minmax(155px,25%)}
 #villageEditor .vShelf{grid-column:auto}
}
`

const arrows={up:'위로',left:'왼쪽으로',right:'오른쪽으로',down:'아래로'}
export function villageMenu(run:(action:string,value?:number)=>void){
 const panel=document.createElement('dialog')
 panel.id='villageEditor'
 panel.setAttribute('aria-labelledby','villageTitle')
 panel.innerHTML='<style>'+css+'</style><div class="vTop">'+
  '<div class="vTitle"><strong id="villageTitle">섬 꾸미기</strong><span class="vBudget"></span></div>'+
  '<output aria-live="polite"></output><button data-action="close" aria-label="꾸미기 닫기">×</button></div>'+
  '<div class="vDock"><div class="vShelf"><nav aria-label="소품 선택">'+
  '<button data-tab="items">내 소품</button><button data-tab="shop">소품 상점</button>'+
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
 const items=el('[data-tab=items]'),shop=el('[data-tab=shop]')
 const controls=Array.from(panel.querySelectorAll<HTMLButtonElement>('[data-action]'))
 let shopping=false,state:MenuState|undefined,hold=0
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
  shop.setAttribute('aria-pressed',String(shopping))
  const list=shopping?s.shop:s.items
  while(strip.children.length>list.length)strip.lastElementChild!.remove()
  list.forEach((item,i)=>{
   let b=strip.children[i] as HTMLButtonElement|undefined
   if(!b){
    b=document.createElement('button')
    b.dataset[shopping?'buy':'choose']=String(i)
    b.onclick=()=>run(shopping?'buy':'choose',i)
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
 function tab(buy:boolean){
  if(!state)return
  shopping=buy
  strip.replaceChildren()
  shelf(state)
  if(!shopping)strip.children[state.selected]?.scrollIntoView({block:'nearest',inline:'center'})
 }
 items.onclick=()=>tab(false)
 shop.onclick=()=>tab(true)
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
  show(){
   if(panel.open)return
   panel.showModal()
   tab(!state?.items.length)
   if(state)update(state)
  },
  hide(){stop();panel.close()},
  bounds:()=>({top:top.getBoundingClientRect().bottom+7,bottom:dock.getBoundingClientRect().top-7})
 }
}
