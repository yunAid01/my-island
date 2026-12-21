import {seatNames} from './island-storage.ts'
import type {WebGLRenderer} from 'three'
import type {Region} from '../world/terrain.ts'
import {isWeapon,type Tool} from '../world/equipment.ts'
import {retreats,retreatStage,retreatPrice,retreatRewards,type Retreat,type RetreatAction} from '../world/retreat.ts'
import type {retreatStore} from './retreat-store.ts'
import {retreatView} from './retreat-view.ts'
import {hollow} from './hollow.ts'

type Island=Exclude<Region,'home'>
const css=`
body:has(#retreat[open]) #game>:not(canvas){visibility:hidden}
#retreat::backdrop{background:none}
#retreat{position:fixed;inset:0;margin:0;border:none;background:transparent;color:#fff9e8;max-width:none;max-height:none;width:100%;height:100%;overflow:hidden;user-select:none;touch-action:manipulation;--x:max(10px,3vw,env(safe-area-inset-left),env(safe-area-inset-right));--ink:#1f3840;--paper:#fff9e7}
#retreat[open]{display:flex;flex-direction:column;justify-content:space-between;align-items:center;padding:max(2.8vh,env(safe-area-inset-top)) var(--x) max(3.8vh,env(safe-area-inset-bottom))}
#retreat .top,#retreat .commands,#retreat .meters{display:flex;gap:10px;align-items:center}
#retreat .top{width:100%;justify-content:space-between}
#retreat .place,#retreat .meters,#retreat .hint{background:#19313feb;box-shadow:0 4px 15px #18272926}
#retreat .place{border-radius:20px;padding:10px 19px;line-height:1.4;min-width:0}
#retreat .place strong{font-size:19px;color:var(--accent)}
#retreat .place span{display:block;font-size:13px}
#retreat button{color:var(--ink);font-size:16px;font-weight:800;box-shadow:0 4px #82674766,0 6px 16px #19171627;min-height:44px;background:var(--paper);white-space:nowrap;flex:none}
#retreat button:active{translate:0 2px;box-shadow:0 2px #59392544}
#retreat button:focus-visible{outline:3px solid var(--accent);outline-offset:3px}
#retreat .bottom{display:grid;justify-items:center;gap:12px;max-width:100%}
#retreat .hint{border-radius:18px;padding:7px 18px;font-size:14px;text-align:center;word-break:keep-all}
#retreat .hint:empty{display:none}
#retreat .commands{max-width:100%}
#retreat .commands button{padding:11px 18px;border-radius:21px;display:flex;align-items:center;justify-content:center;gap:9px;text-align:left;min-width:145px}
#retreat .commands span{display:block;font-size:12px;font-weight:650;margin-top:2px}
#retreat .commands svg{width:27px;height:27px;flex:none}
#retreat .commands .grow,#retreat .commands .dodge{background:#106a59;color:white}
#retreat .commands .fight,#retreat .commands .attack{background:#934231;color:#fff7de}
#retreat .fight span,#retreat .attack span{color:#ffe2ad}
#retreat .commands button:disabled{color:#47584f;background:#e4e5d6;cursor:default;box-shadow:0 2px #614e3554}
#retreat .meters{padding:11px 16px;flex:1;max-width:660px;border-radius:19px}
#retreat .meter{flex:1;min-width:0}
#retreat .meter span{display:block;font-size:13px;white-space:nowrap}
#retreat .meter:last-child{text-align:right}
#retreat progress{width:100%;height:9px;display:block;appearance:none;background:#101f27;border:none;border-radius:9px;overflow:hidden;margin-top:5px;accent-color:#66dfad}
#retreat progress::-webkit-progress-bar{background:#101f27}
#retreat progress::-webkit-progress-value{background:#66dfad}
#retreat .meter:last-child progress::-webkit-progress-value{background:#ff856a}
#retreat .wave{color:var(--accent);font-size:15px;white-space:nowrap}
@media(max-width:800px),(max-height:480px){
 #retreat .commands,#retreat .top,#retreat .meters{gap:7px}
 #retreat .commands button{min-width:0;padding:9px 12px;gap:6px;border-radius:16px}
 #retreat button{font-size:14px;padding:9px 13px}
 #retreat .commands span{font-size:11px}
 #retreat .commands svg{width:22px;height:22px}
 #retreat .place{border-radius:17px;padding:7px 13px}
 #retreat .place strong{font-size:16px}
 #retreat .place span,#retreat .hint,#retreat .meter span{font-size:12px}
 #retreat .hint{padding:6px 12px}
 #retreat .bottom{gap:7px}
 #retreat .meters{padding:9px 12px}
}
@media(max-width:610px) and (orientation:portrait){
 #retreat .bottom{width:min(100%,380px)}
 #retreat .commands{display:grid;grid-template-columns:1fr 1fr;width:100%}
 #retreat .commands button{min-height:56px}
 #retreat .wave{font-size:12px}
 #retreat .meter span{font-size:11px}
 #retreat .meters{padding:10px 8px;gap:5px}
}
@media(max-height:480px){
 #retreat[open]{padding-top:max(7px,env(safe-area-inset-top));padding-bottom:max(10px,env(safe-area-inset-bottom))}
 #retreat .commands button{min-width:102px;padding:6px 10px}
 #retreat .place{padding:4px 13px}
 #retreat .place strong{font-size:14px}
 #retreat .hint{padding:4px 12px}
}
@media(max-width:680px) and (orientation:landscape),(max-width:355px){
 #retreat .commands svg{display:none}
 #retreat .commands button{text-align:center;padding:6px 9px;min-height:46px}
 #retreat .meter span{font-size:10px}
 #retreat .meters{gap:4px}
 #retreat button{padding:8px}
}
`

const icons={
 house:'M3 11 12 3l9 8M5 10v11h14V10m-9 11v-7h4v7',
 sprout:'M12 21v-8C12 7 16 4 22 4c0 6-3 9-10 9 0-5-4-7-10-7 0 5 3 9 10 9M5 21h14',
 gift:'M4 11v10h16V11M2 7h20v4H2zM12 7v14m0-14C3 8 4 1 8 2q3 0 4 5 1-5 4-5c4-1 5 6-4 5Z',
 blade:'M3 21l6-6m-4-3 7 7m-5-5L17 4l4-1-1 5-10 10',
 shield:'M12 2 3 6c0 8 3 12 9 16 6-4 9-8 9-16L12 2Zm0 5v9'
}

function element<K extends keyof HTMLElementTagNameMap>(tag:K,parent:HTMLElement,cls=''){
 const el=document.createElement(tag)
 el.className=cls
 parent.append(el)
 return el
}
function text(el:HTMLElement,s:string){
 if(el.textContent!==s)el.textContent=s
}

export function retreatPanel(store:ReturnType<typeof retreatStore>,role:()=>number,tool:()=>Tool){
 const style=element('style',document.head)
 style.textContent=css
 const panel=element('dialog',document.body)
 panel.id='retreat'
 const top=element('div',panel,'top'),place=element('div',top,'place')
 const title=element('strong',place),stock=element('span',place)
 const meters=element('div',top,'meters')
 function meter(){
  const row=element('div',meters,'meter'),label=element('span',row),bar=element('progress',row)
  return (name:string,value:number,max:number)=>{
   text(label,name+' '+value+'/'+max)
   if(bar.max!==max)bar.max=max
   if(bar.value!==value)bar.value=value
   if(bar.getAttribute('aria-label')!==name)bar.setAttribute('aria-label',name)
  }
 }
 const health=meter(),wave=element('strong',meters,'wave'),enemy=meter()
 const leave=element('button',top)
 const bottom=element('div',panel,'bottom'),hint=element('div',bottom,'hint')
 hint.setAttribute('role','status')
 const garden=element('div',bottom,'commands'),arena=element('div',bottom,'commands')
 function command(parent:HTMLElement,cls:string,icon:keyof typeof icons,run:()=>void){
  const btn=element('button',parent,cls)
  btn.onclick=run
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
  const path=document.createElementNS(svg.namespaceURI,'path')
  svg.setAttribute('viewBox','0 0 24 24')
  svg.setAttribute('aria-hidden','true')
  path.setAttribute('d',icons[icon])
  path.setAttribute('fill','none')
  path.setAttribute('stroke','currentColor')
  path.setAttribute('stroke-width','1.9')
  path.setAttribute('stroke-linejoin','round')
  path.setAttribute('stroke-linecap','round')
  svg.append(path)
  btn.append(svg)
  const label=element('div',btn),name=element('strong',label),detail=element('span',label)
  return {btn,set(a:string,b:string){text(name,a);text(detail,b)}}
 }

 let id:Island,view:ReturnType<typeof retreatView>|undefined,battle:ReturnType<typeof hollow>|undefined
 let hero=0,finished=false,until=0
 const house=command(garden,'house','house',()=>act(store.state(id).built?'style':'build'))
 const plot=command(garden,'grow','sprout',()=>{
  const stage=retreatStage(store.state(id),id,Date.now())
  if(stage!=='growing')act(stage==='empty'?'plant':stage==='seed'?'water':'harvest')
 })
 const gift=command(garden,'gift','gift',()=>act('gift'))
 const enter=command(garden,'fight','blade',start)
 const hit=command(arena,'attack','blade',()=>finished?start():battle?.attack())
 const dash=command(arena,'dodge','shield',()=>finished?back():battle?.dodge())
 function villa(s:Retreat,now:number){
  const data=retreats[id]
  text(title,data.villa+(s.built?'':' 터'))
  text(stock,data.crop+' '+s.stock+'개 · 던전 '+s.wins+'승')
  if(s.built)house.set('외관 바꾸기','현재 '+(s.style+1)+' / 3')
  else house.set('별장 짓기','목재 '+retreatPrice.wood+' · '+retreatPrice.miles+'마일')
  const stage=retreatStage(s,id,now)
  if(stage==='growing')plot.set('자라는 중',Math.ceil((s.watered+data.seconds*1000-now)/1000)+'초 후 수확')
  else plot.set(stage==='empty'?'씨앗 심기':stage==='seed'?'물 주기':'수확하기',data.crop)
  plot.btn.disabled=stage==='growing'
  gift.set('주민 선물','1개 · +'+retreatRewards.gift+'마일')
  gift.btn.disabled=!s.stock
  enter.set('던전 도전',data.dungeon)
  if(now>=until)text(hint,'')
 }
 function act(action:RetreatAction){
  const message=store.act(id,action)
  const s=store.state(id),now=Date.now(),data=retreats[id]
  const notes={build:data.villa+' 완성!',style:'별장 외관을 바꿨어요.',plant:'물을 주면 자라기 시작해요.',
   water:data.seconds+'초 뒤에 수확할 수 있어요.',harvest:data.crop+' 1개를 수확했어요!',
   gift:'주민에게 선물했어요! +'+retreatRewards.gift+'마일',win:'던전 정복! +'+retreatRewards.win+'마일'}
  text(hint,message||notes[action])
  until=now+3300
  if(!battle)villa(s,now)
 }
 function layout(){
  const inside=!!battle
  place.hidden=garden.hidden=inside
  meters.hidden=arena.hidden=!inside
  panel.setAttribute('aria-label',inside?retreats[id].dungeon:retreats[id].villa)
  text(leave,inside?'돌아가기':'섬으로')
  text(hint,'')
 }
 function status(){
  if(!battle||finished)return
  const s=battle.status()
  health(seatNames()[hero]!,s.hp,s.maxHp)
  enemy(s.name,s.foe,s.maxFoe)
  text(wave,s.wave+' / 3')
  text(hint,s.tip)
  if(s.result==='play')return
  finished=true
  if(s.result==='win')act('win')
  hit.set('다시 도전',retreats[id].dungeon)
  dash.set('별장으로','돌아가기')
 }
 function start(){
  const weapon=tool()
  if(!isWeapon(weapon)){
   text(hint,'섬으로 돌아가 가방(B)에서 검이나 창을 들어 주세요.')
   until=Date.now()+5000
   return
  }
  battle?.dispose()
  battle=hollow(id,hero,weapon)
  finished=false
  layout()
  hit.set(weapon==='sword'?'검 공격':'창 공격','F')
  dash.set('회피','Space · Shift')
  hit.btn.focus({preventScroll:true})
  status()
 }
 function dispose(){
  battle?.dispose()
  view?.dispose()
  battle=view=undefined
 }
 function back(){
  if(battle){
   battle.dispose()
   battle=undefined
   layout()
   villa(store.state(id),Date.now())
   enter.btn.focus()
  }else{
   dispose()
   panel.close()
  }
 }
 panel.oncancel=e=>{e.preventDefault();back()}
 panel.onclose=()=>{if(!panel.open)dispose()}
 leave.onclick=back
 window.addEventListener('keydown',e=>{
  if(!panel.open)return
  e.stopImmediatePropagation()
  const dodge=e.code==='Space'||e.code==='ShiftLeft'||e.code==='ShiftRight'
  if(e.code==='Escape'){
   e.preventDefault()
   if(!e.repeat)back()
  }else if(battle&&!finished&&(dodge||e.code==='KeyF')&&!e.ctrlKey&&!e.altKey&&!e.metaKey){
   e.preventDefault()
   if(!e.repeat)dodge?battle.dodge():battle.attack()
  }
 },true)
 return {
  show(island:Island){
   if(panel.open)return
   id=island
   hero=role()
   view=retreatView(id,hero)
   panel.style.setProperty('--accent','#'+retreats[id].accent.toString(16).padStart(6,'0'))
   layout()
   villa(store.state(id),Date.now())
   panel.showModal()
  },
  open:()=>panel.open,
  draw(renderer:WebGLRenderer,t:number){
   if(!panel.open||!view)return false
   if(battle){
    battle.draw(renderer,t)
    status()
   }else{
    const now=Date.now(),s=store.state(id)
    view.draw(renderer,t,s,now)
    villa(s,now)
   }
   return true
  }
 }
}
