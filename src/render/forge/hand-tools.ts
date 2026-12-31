import {inventoryPaper} from '../hud/inventory-paper.ts'
import type {Settlement} from '../../world/land/settlement.ts'
import type {Tool} from '../../world/forge/equipment.ts'
import {toolPhoto} from '../icons/tool-photo.ts'
import {menuPhoto} from '../icons/menu-photo.ts'
import {equipMenu,toolGuide,type EquipRare} from './equip-menu.ts'

/** How far the circles sit from the middle, in circle widths: ten of them still keep apart. */
export const beltReach=2.05
const styleText=`
.equip .relicShelf{margin:10px 0;padding:9px 12px;background:#f7e5b2;border-radius:16px;text-align:left;grid-column:1/-1}
.equip .relicShelf h4{margin:0;color:#70452b;font-size:14px;padding:4px;font-weight:800}
#toolBelt .relicShelf button,.equip .relicShelf button{width:100%;padding:8px 10px;font-size:13px;background:#fff9e5;color:#58376b;margin:4px 0;border-radius:12px}
.equip .relicShelf button[aria-pressed=true]{background:#e0f1d8;color:#205e4c}

#game #handTools{position:absolute;left:calc(var(--edge,5vw) + 57px);bottom:calc(max(33px,6vh) + 132px);transform:translateX(-50%);display:flex;align-items:center;justify-content:center;gap:4px;padding:4px 13px 4px 8px;min-height:44px;background:var(--cream,#fffbea);color:#593f32;box-shadow:var(--shade);border-radius:13px;white-space:nowrap;font-size:13px;line-height:1.17}
#game #handTools svg{width:27px;transform:rotate(-9deg)}
#game #handTools .toolSprite{width:33px;height:33px}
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
/* The belt opens as a ring of tools around whoever is holding it. */
#toolBelt{--b:clamp(56px,14vmin,98px);width:100vw;height:100dvh;max-width:none;max-height:none;margin:0;padding:0;border:0;overflow:hidden;background:none;color:#593f32}
#toolBelt[open]{display:block}
#toolBelt::backdrop{backdrop-filter:none;-webkit-backdrop-filter:none;background:radial-gradient(circle at 50% 44%,transparent 0 calc(14.5vmin*1.2),#2a1d1652 75%)}
#toolBelt button{color:#593f32;box-shadow:none;border:0;cursor:pointer}
#toolBelt .beltHead h2,#toolBelt .beltHead span,#toolBelt .shelfTitle h3{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
#toolBelt .toolSlots{position:absolute;left:50%;top:44%;width:0;height:0}
#toolBelt .toolSlots button{position:absolute;left:calc(var(--x)*var(--b)*${beltReach} - var(--b)/2);top:calc(var(--y)*var(--b)*${beltReach} - var(--b)/2);width:var(--b);height:var(--b);min-height:0;padding:0;border-radius:50%;background:#fffbea;box-shadow:0 0 0 4px #fffbea80,0 6px 14px #3b261c4d;display:grid;place-items:center;overflow:visible;animation:beltOpen .26s cubic-bezier(.2,1.5,.45,1) backwards;animation-delay:calc(var(--i)*16ms)}
@keyframes beltOpen{from{translate:calc(var(--x)*var(--b)*-1.6) calc(var(--y)*var(--b)*-1.6);opacity:0}}
#toolBelt .toolSlots .toolSprite{width:72%;height:72%;filter:drop-shadow(0 2px 1px #6b45303d);pointer-events:none}
#toolBelt .toolSlots small{display:none}
#toolBelt .toolSlots kbd{position:absolute;left:-2px;top:-2px;width:24px;height:24px;display:grid;place-items:center;border-radius:50%;background:#f1e2bd;color:#7b5c40;font:800 12px/1 inherit;box-shadow:0 0 0 2px #fffbea}
#toolBelt .toolSlots strong{position:absolute;left:50%;bottom:calc(100% + 3px);translate:-50% 5px;white-space:nowrap;padding:7px 17px;border-radius:21px;background:#1f7d69;color:#fffdf0;font-size:16px;line-height:1.2;opacity:0;pointer-events:none;transition:opacity .1s,translate .14s;z-index:3}
#toolBelt .toolSlots button:is(:hover,:focus-visible) strong{opacity:1;translate:-50% 0}
#toolBelt .toolSlots:has(button:hover) button:focus-visible:not(:hover) strong{opacity:0}
#toolBelt .toolSlots button:is(:hover,:focus-visible){background:#ffeeb6;outline:none}
#toolBelt .toolSlots button[aria-pressed=true]{background:#ffd86f;box-shadow:0 0 0 5px #fffbea,0 6px 14px #3b261c4d}
#toolBelt .toolSlots button[aria-pressed=true] kbd{background:#1f7d69;color:transparent}
#toolBelt .toolSlots button[aria-pressed=true] kbd::before{content:'✓';color:#fffdf0;grid-area:1/1;font-size:14px}
#toolBelt .toolSlots button:disabled{background:#efe8d7e0}
#toolBelt .toolSlots button:disabled .toolSprite{opacity:.36;filter:grayscale(1)}
#toolBelt .toolSlots button:disabled strong{opacity:1;top:calc(100% - 17px);bottom:auto;translate:-50% 0;background:#8b7863;font-size:0;padding:4px 9px}
#toolBelt .toolSlots button:disabled strong::after{content:'미보유';font-size:11px}
/* What the pointed tool does, with the bare hand and the way out beside it. */
#toolBelt .toolHint{position:absolute;left:50%;translate:-50% 0;bottom:max(74px,calc(env(safe-area-inset-bottom) + 70px));width:max-content;max-width:min(92vw,560px);padding:10px 22px;border-radius:26px;background:#fffbea;font-size:14px;line-height:1.45;text-align:center;word-break:keep-all;box-shadow:0 5px 13px #3b261c33}
#toolBelt .beltHead button,#toolBelt .shelfTitle button,#toolBelt .purchase button{position:absolute;bottom:max(20px,env(safe-area-inset-bottom));height:44px;padding:0 19px;border-radius:13px;background:#fffbea;font-size:14px;font-weight:800;display:flex;align-items:center;gap:6px;white-space:nowrap;box-shadow:0 3px 0 #cfb58e,0 6px 12px #3b261c2e}
#toolBelt .shelfTitle button{right:calc(50% + 5px)}
#toolBelt .beltHead button{left:calc(50% + 5px)}
#toolBelt .shelfTitle button svg{width:23px}
#toolBelt .shelfTitle button kbd{display:none}
#toolBelt .shelfTitle button[aria-pressed=true]{background:#ffd86f}
#toolBelt .purchase span{display:none}
#toolBelt .purchase button{right:max(16px,env(safe-area-inset-right));background:#1f7d69;color:#fffdf0}
#toolBelt .relicShelf{position:absolute;left:max(16px,env(safe-area-inset-left));bottom:max(20px,env(safe-area-inset-bottom));max-width:min(300px,60vw);max-height:34dvh;overflow:auto;background:#fffbea;border-radius:22px;padding:6px 14px;font-size:13px;font-weight:800;box-shadow:0 4px 11px #3b261c33;z-index:4}
#toolBelt .relicShelf h4{margin:0;padding:7px 2px;font-size:13px}
#toolBelt button:focus-visible,#game #handTools:focus-visible{outline:3px solid #e96c46;outline-offset:2px}
#toolBelt .toolSlots button:focus-visible{outline:none}
@media(max-width:560px){
 #toolBelt{--b:min(17.5vmin,84px)}
 #toolBelt .toolSlots{top:41%}
 #toolBelt .relicShelf,#toolBelt .purchase button{bottom:max(150px,calc(env(safe-area-inset-bottom) + 146px))}
 #toolBelt .toolHint{font-size:13px;width:92vw}
}
@media(max-height:520px){
 #toolBelt{--b:clamp(46px,14vmin,70px)}
 #toolBelt .toolSlots{top:43%}
 #toolBelt .toolHint{bottom:52px;font-size:12px;padding:4px 14px}
 #toolBelt .beltHead button,#toolBelt .shelfTitle button,#toolBelt .purchase button{bottom:7px;height:38px}
}
@media(prefers-reduced-motion:reduce){#toolBelt .toolSlots button{animation:none}#toolBelt .toolSlots strong{transition:none}}
`

// Clockwise from the top, so the number keys read like a clock face.
export const beltAngle=(i:number,count:number)=>i/count*Math.PI*2
export function handTools(stock:Settlement,equipped:()=>Tool,choose:(tool:Tool)=>void,shop:()=>void,reset:()=>void,select?:EquipRare,rank?:(id:import('../../world/land/islands.ts').IslandId)=>number){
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
 panel.innerHTML=`<div class="beltHead"><div><h2 id="toolHeading">도구 바꾸기</h2><span>손에 든 도구는 F로 써요. 칼과 창도 어디서든 F로 휘둘러요. 말 걸기와 들어가기는 Space예요.</span></div><button type="button">닫기</button></div>
 <div class="gear"></div><div class="purchase"><span>도끼와 물뿌리개는 마일 상점이나 제작대에서 구해요.</span><button type="button">상점 가기</button></div>`
 document.body.append(panel)
 const gear=panel.querySelector<HTMLElement>('.gear')!
 const purchase=panel.querySelector<HTMLElement>('.purchase')!
 const close=()=>panel.close()
 panel.querySelector('button')!.onclick=close
 purchase.querySelector('button')!.onclick=()=>{close();shop()}
 panel.onclose=()=>{if(!panel.open)gear.replaceChildren()}
 panel.onpointerdown=e=>{
  // Anywhere off the ring puts the belt away.
  if(!(e.target instanceof Element&&e.target.closest('button,.relicShelf,.toolHint')))close()
 }
 let last=''
 function refresh(){
  const id=equipped()
  const key=id+'/'+stock.relics?.sword+'/'+stock.relics?.spear+'/'+stock.forged?.length+'/'+stock.mine?.pick
  if(key===last)return
  last=key
  const {name,label,desc}=toolGuide(id,stock)
  trigger.innerHTML=(id?'':menuPhoto('wave'))+'<span>'+name+'</span>'
  if(id)trigger.prepend(toolPhoto(id))
  trigger.setAttribute('aria-label','도구 바꾸기 · 현재 '+label)
  trigger.title='도구 바꾸기 (G) · '+desc
 }
 function show(){
  if(panel.open)return
  reset()
  gear.replaceChildren()
  equipMenu(gear,stock,equipped(),tool=>{choose(tool);refresh()},true,select,rank)
  const ring=Array.from(gear.querySelectorAll<HTMLButtonElement>('.toolSlots button'))
  ring.forEach((b,i)=>{
   const a=beltAngle(i,ring.length)
   b.style.setProperty('--x',Math.sin(a).toFixed(4))
   b.style.setProperty('--y',(-Math.cos(a)).toFixed(4))
   b.style.setProperty('--i',String(i))
   b.removeAttribute('title')
  })
  purchase.hidden=stock.axe&&stock.can
  panel.showModal()
  gear.querySelector<HTMLButtonElement>('button[aria-pressed=true]')?.focus()
 }
 trigger.onclick=show
 refresh()
 return {show,open:()=>panel.open,refresh}
}
