import {inventoryPaper} from './inventory-paper.ts'
import type {Settlement} from '../world/settlement.ts'
import type {Tool} from '../world/equipment.ts'
import {equipMenu,toolGuide,type EquipRare} from './equip-menu.ts'

const styleText=`
.equip .relicShelf{margin:10px 0;padding:9px 12px;background:#f7e5b2;border-radius:16px;text-align:left;grid-column:1/-1}
.equip .relicShelf summary{cursor:pointer;color:#70452b;font-size:14px;padding:4px;font-weight:800}
#toolBelt .relicShelf button,.equip .relicShelf button{width:100%;padding:8px 10px;font-size:13px;background:#fff9e5;color:#58376b;margin:4px 0;border-radius:12px}
.equip .relicShelf button[aria-pressed=true]{background:#e0f1d8;color:#205e4c}

#game #handTools{position:absolute;left:calc(var(--edge,5vw) + 57px);bottom:calc(max(33px,6vh) + 132px);transform:translateX(-50%);display:flex;align-items:center;justify-content:center;gap:4px;padding:4px 7px;min-height:44px;border:2px solid #fffded;background:#fff2cc;color:#593f32;box-shadow:0 3px #d5a66d,0 5px 8px #35201438;border-radius:21px 17px 21px 16px;white-space:nowrap;font-size:13px;line-height:1.17}
#game #handTools svg{width:27px;transform:rotate(-9deg)}
#game #handTools small{display:block;font-size:10px;color:#206455}
#game:is(.tour,.working,.walking,.fishing,.indoors) #handTools,.tour #game #handTools{display:none}
@media(pointer:coarse),(max-width:720px){
 #game #handTools{left:calc(var(--edge,5vw) + 49.5px);bottom:calc(max(33px,6vh) + 115px)}
}
@media(max-width:360px),(max-height:560px){
 #game #handTools{left:calc(var(--edge) + 42px);bottom:123px;font-size:12px;padding-inline:5px}
 #game #handTools svg{width:23px}
}
@media(max-height:530px){#game #handTools{left:calc(var(--edge) + 38.5px);bottom:103px}}
@media(max-height:390px){#game #handTools{display:none}}
#toolBelt{width:min(94vw,628px);max-width:none;max-height:90dvh;overflow:hidden;background:radial-gradient(#b5844b29 .9px,transparent 1px) 0 0/14px 14px,#fff9e8;border:4px solid #fffdef;border-radius:27px 24px 31px 19px;color:#593f32;box-shadow:0 3px #ebc180,0 7px #ae6648,0 18px 45px #38251864;padding:0;word-break:keep-all;letter-spacing:-.03em}
#toolBelt[open]{display:flex;flex-direction:column}
#toolBelt .beltHead,#toolBelt .shelfTitle,#toolBelt .purchase{display:flex;align-items:center;justify-content:space-between;gap:8px}
#toolBelt .beltHead{background:repeating-linear-gradient(45deg,#ffffff10 0 4px,transparent 4px 10px),#26796a;border-bottom:2px dashed #ffffff9a;color:white;padding:10px 15px}
#toolBelt h2,#toolBelt h3{margin:0;font-size:19px}
#toolBelt h3{font-size:15px;color:#246052}
#toolBelt .beltHead span{font-size:13px;display:block}
#toolBelt button{background:#ffd384;color:#593f32;border-radius:14px 10px 15px 11px;font-size:14px;padding:8px 12px;line-height:1.4;box-shadow:0 2px #bf8356;flex:none;cursor:pointer}
#toolBelt button:focus-visible,#game #handTools:focus-visible{outline:3px solid #e96c46;outline-offset:2px}
#toolBelt .gear{padding:10px 16px 15px;overflow:auto;min-height:0;touch-action:pan-y;overscroll-behavior:contain;scrollbar-width:thin}
#toolBelt .shelfTitle button{display:flex;align-items:center;gap:5px;padding:4px 9px;background:#f3e3c3}
#toolBelt .shelfTitle svg{width:24px}
#toolBelt .toolSlots{display:grid;grid-template-columns:1fr 1fr;gap:9px;margin-top:11px}
#toolBelt .toolSlots button{display:grid;grid-template-columns:40px 1fr auto;gap:1px 7px;align-content:start;align-items:center;text-align:left;padding:9px;background:#f6ebce;box-shadow:0 2px #d7b77e}
#toolBelt .toolSlots svg{grid-row:1/3;width:100%;align-self:start;padding:3px;border-radius:42% 53% 46% 50%;background:#fffbeb}
#toolBelt .toolSlots strong{color:#206455}
#toolBelt .toolSlots small{grid-column:2/-1;font-size:12px;font-weight:600}
#toolBelt kbd{font:inherit;font-size:11px;background:#fffdf2;padding:1px 5px;border-radius:5px;box-shadow:0 1px #9c8369}
#toolBelt .toolSlots button:disabled{background:#eee5d8;color:#694031;cursor:default}
#toolBelt .toolSlots button:disabled strong::after{content:' · 미보유';font-size:11px;color:#99502b}
#toolBelt button[aria-pressed=true]{background:#d6efd0;box-shadow:0 2px #77a488,inset 0 0 0 2px #26796a}
#toolBelt button[aria-pressed=true] strong::before{content:'✓ '}
#toolBelt .purchase{font-size:13px;padding:9px 15px;background:#fff0c9;border-top:2px dashed #e1bd7f}
#toolBelt .purchase button{background:#26796a;color:white;box-shadow:0 2px #115949}
#toolBelt .toolHint{display:none}
@media(max-width:490px){
 #toolBelt .toolSlots{grid-template-columns:1fr}
 #toolBelt .gear{padding:8px 10px 12px}
 #toolBelt .beltHead,#toolBelt .purchase{padding:8px 10px}
}
@media(max-height:450px){
 #toolBelt .beltHead,#toolBelt .purchase{padding:4px 10px}
 #toolBelt h2,#toolBelt .beltHead span{display:inline;margin-right:7px}
}
`

export function handTools(stock:Settlement,equipped:()=>Tool,choose:(tool:Tool)=>void,shop:()=>void,reset:()=>void,select?:EquipRare){
 const style=document.createElement('style')
 style.textContent=styleText+inventoryPaper
 document.head.append(style)
 const trigger=document.createElement('button')
 trigger.type='button'
 trigger.id='handTools'
 trigger.setAttribute('aria-haspopup','dialog')
 trigger.setAttribute('aria-controls','toolBelt')
 trigger.setAttribute('aria-keyshortcuts','G')
 document.getElementById('pad')!.before(trigger)
 const panel=document.createElement('dialog')
 panel.id='toolBelt'
 panel.setAttribute('aria-labelledby','toolHeading')
 panel.innerHTML=`<div class="beltHead"><div><h2 id="toolHeading">도구 바꾸기</h2><span>도구를 고른 뒤 화면의 F 또는 Space 버튼을 눌러요.</span></div><button type="button">닫기</button></div>
 <div class="gear"></div><div class="purchase"><span>도끼와 물뿌리개는 마일 상점이나 제작대에서 구해요.</span><button type="button">상점 가기</button></div>`
 document.body.append(panel)
 const gear=panel.querySelector<HTMLElement>('.gear')!
 const purchase=panel.querySelector<HTMLElement>('.purchase')!
 const close=()=>panel.close()
 panel.querySelector('button')!.onclick=close
 purchase.querySelector('button')!.onclick=()=>{close();shop()}
 panel.onclose=()=>{if(!panel.open)gear.replaceChildren()}
 panel.onpointerdown=e=>{
  if(e.target!==panel)return
  const r=panel.getBoundingClientRect()
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close()
 }
 let last=''
 function refresh(){
  const id=equipped()
  const key=id+'/'+stock.relics?.sword+'/'+stock.relics?.spear+'/'+stock.forged?.length
  if(key===last)return
  last=key
  const {svg,name,label,desc}=toolGuide(id,stock)
  trigger.innerHTML=svg+'<span>'+name+'<small>도구 바꾸기</small></span>'
  trigger.setAttribute('aria-label','도구 바꾸기 · 현재 '+label)
  trigger.title='도구 바꾸기 (G) · '+desc
 }
 function show(){
  if(panel.open)return
  reset()
  gear.replaceChildren()
  equipMenu(gear,stock,equipped(),tool=>{choose(tool);refresh()},true,select)
  purchase.hidden=stock.axe&&stock.can
  panel.showModal()
  gear.scrollTop=0
 }
 trigger.onclick=show
 refresh()
 return {show,open:()=>panel.open,refresh}
}
