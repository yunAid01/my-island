import {nativeRoutePanel} from './gear-dungeon/native-route-panel.ts'
import {lootToken} from '../world/local-monster-loot.ts'
import {islandNow} from '../island-time.ts'
import {forgeMenu} from './forge-menu.ts'
import {chosenRare} from '../world/rare-weapons.ts'
import {forgeSite,forgeBlocked,nearForge,type ForgeSite} from '../world/forge-site.ts'
import {gateMenu} from './gate-menu.ts'
import type {Level} from '../world/attack-marks.ts'
import {skylineSite,skylineBlocked,type SkylineSite} from '../world/skyline.ts'
import {seatNames} from './island-storage.ts'
import {ground} from '../world/journey.ts'
import {nearRetreat,retreatBlocked,retreatSites,type RetreatSites} from '../world/retreat-sites.ts'
import type {WebGLRenderer,Object3D,Scene} from 'three'
import type {Region} from '../world/terrain.ts'
import {isWeapon, type Tool} from '../world/equipment.ts'
import {retreats,retreatStage,retreatPrice,retreatRewards,type Retreat,type RetreatAction} from '../world/retreat.ts'
import {farmContact} from '../world/farm-motion.ts'
import type {workshop} from './workshop.ts'
import type {retreatStore} from './retreat-store.ts'
import {retreatScenery} from './retreat-view.ts'
import type {hollow} from './hollow.ts'

type Island=Exclude<Region,'home'>
const css=`
body:has(#retreat[open]) #game>:not(canvas){visibility:hidden}
#retreat::backdrop{background:none}
#retreat{position:fixed;inset:0;margin:0;border:none;background:transparent;color:#fff9e8;max-width:none;max-height:none;width:100%;height:100%;overflow:hidden;user-select:none;touch-action:manipulation;--x:max(10px,3vw,env(safe-area-inset-left),env(safe-area-inset-right));--ink:#1f3840;--paper:#fff9e7}
#retreat[open]{display:flex;flex-direction:column;justify-content:space-between;align-items:center;padding:max(2.8vh,env(safe-area-inset-top)) var(--x) max(3.8vh,env(safe-area-inset-bottom))}
#retreat .top,#retreat .commands,#retreat .meters{display:flex;gap:10px;align-items:center}
#retreat .top{width:100%;justify-content:space-between}
#retreat .meters,#retreat .hint{background:#19313feb;box-shadow:0 4px 15px #18272926}
#retreat button{color:var(--ink);font-size:16px;font-weight:800;box-shadow:0 4px #82674766,0 6px 16px #19171627;min-height:44px;background:var(--paper);white-space:nowrap;flex:none}
#retreat button:active{translate:0 2px;box-shadow:0 2px #59392544}
#retreat button:focus-visible{outline:3px solid var(--accent);outline-offset:3px}
#retreat .bottom{display:grid;justify-items:center;gap:12px;max-width:100%}
#retreat .hint{border-radius:18px;padding:7px 18px;font-size:14px;text-align:center;word-break:keep-all}
#retreat .hint:empty{display:none}
#retreat .commands{max-width:100%}
#retreat .commands button{padding:11px 18px;border-radius:13px;display:flex;align-items:center;justify-content:center;gap:9px;text-align:left;min-width:145px}
#retreat .commands span{display:block;font-size:12px;font-weight:650;margin-top:2px}
#retreat .commands svg{width:27px;height:27px;flex:none}
#retreat .commands .dodge{background:#106a59;color:white}
#retreat .commands .attack{background:#934231;color:#fff7de}
#retreat .attack span{color:#ffe2ad}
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
 #retreat .commands button{min-width:0;padding:9px 12px;gap:6px;border-radius:13px}
 #retreat button{font-size:14px;padding:9px 13px}
 #retreat .commands span{font-size:11px}
 #retreat .commands svg{width:22px;height:22px}
 #retreat .hint,#retreat .meter span{font-size:12px}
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
 #retreat .hint{padding:4px 12px}
}
@media(max-width:680px) and (orientation:landscape),(max-width:355px){
 #retreat .commands svg{display:none}
 #retreat .commands button{text-align:center;padding:6px 9px;min-height:46px}
 #retreat .meter span{font-size:10px}
 #retreat .meters{gap:4px}
 #retreat button{padding:8px}
}
#retreat .stick,#retreat .radar{position:absolute;display:grid;place-items:center;border-radius:50%;aspect-ratio:1;background:#16333f99;border:2px solid #fff9e7b0;box-shadow:0 3px 9px #18344138}
#retreat .radar{width:clamp(58px,10vmin,93px);top:calc(max(2.8vh,env(safe-area-inset-top)) + 70px);right:var(--x);background:radial-gradient(circle,#23435580 41%,#fff9e780 42%,#183441bb 46%);pointer-events:none}
#retreat .radar i{position:absolute;width:10px;height:10px;border-radius:50%;background:#ff6038;border:1.5px solid white;translate:-50% -50%}
#retreat .radar i:last-child{background:#46f5b5}
#retreat .stick{width:clamp(86px,23vmin,120px);bottom:max(3.8vh,env(safe-area-inset-bottom));left:var(--x);touch-action:none;cursor:grab}
#retreat .stick b{display:grid;place-items:center;width:50%;aspect-ratio:1;border-radius:50%;background:var(--paper);box-shadow:0 3px #172d3960;color:#204453;font-size:11px}
#retreat .stick[hidden],#retreat .radar[hidden]{display:none}
#retreat .bottom{width:100%;pointer-events:none}
#retreat .commands{justify-self:end;pointer-events:auto}
#retreat .commands button{touch-action:none}
@media(max-width:610px){
 #retreat .commands{width:calc(100% - clamp(96px,26vmin,135px));max-width:277px}
 #retreat .commands button{flex:1;gap:3px;padding:6px 5px}
 #retreat .commands span{font-size:10px}
 #retreat .commands svg{display:none}
 #retreat .hint{margin-bottom:clamp(26px,9vmin,48px)}
}
@media(max-height:480px){
 #retreat .hint{margin:0}
 #retreat .radar{top:66px}
 #retreat .stick{bottom:max(10px,env(safe-area-inset-bottom))}
}
`

const icons={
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

export function retreatPanel(store:ReturnType<typeof retreatStore>,role:()=>number,tool:()=>Tool,
 ctx:{scene:Scene,hold:(tool:Tool)=>void,wearing?:()=>number,avatar?:()=>string|undefined,tend:ReturnType<typeof workshop>['tendVilla'],player:()=>Object3D,reset:()=>void,notice:(s:string)=>void}){
 const style=element('style',document.head)
 style.textContent=css
 const panel=element('dialog',document.body)
 panel.id='retreat'
 const top=element('div',panel,'top')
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
 const arena=element('div',bottom,'commands')
 const radar=element('div',panel,'radar')
 radar.setAttribute('aria-label','결투장 위치 · 초록은 나, 빨강은 상대')
 const target=element('i',radar),self=element('i',radar)
 function dot(node:HTMLElement,p:{x:number,z:number}){
  node.style.left=(50+2.35*p.x)+'%'
  node.style.top=(50+2.35*p.z)+'%'
 }
 const stick=element('div',panel,'stick'),handle=element('b',stick)
 text(handle,'WASD')
 stick.setAttribute('aria-label','드래그하거나 방향키로 이동')
 const keys=new Set<string>()
 let finger:number|undefined,dx=0,dz=0
 function center(){
  finger=undefined
  dx=dz=0
  handle.style.transform=''
 }
 function release(){
  keys.clear()
  center()
  battle?.move(0,0)
 }
 function drag(e:PointerEvent){
  if(finger!==e.pointerId)return
  const r=stick.getBoundingClientRect()
  const x=e.clientX-r.left-r.width/2,z=e.clientY-r.top-r.height/2
  const scale=Math.max(r.width*.31,Math.hypot(x,z))
  dx=x/scale;dz=z/scale
  handle.style.transform='translate('+dx*64+'%,'+dz*64+'%)'
 }
 stick.onpointerdown=e=>{
  if(finger!==undefined||finished)return
  finger=e.pointerId
  stick.setPointerCapture(finger)
  drag(e)
 }
 stick.onpointermove=drag
 stick.onlostpointercapture=stick.onpointercancel=stick.onpointerup=e=>{if(finger===e.pointerId)center()}
 function direction(a:string,b:string){return Number(keys.has(a)||keys.has(b))}
 function steering(){
  battle?.move(dx+direction('KeyD','ArrowRight')-direction('KeyA','ArrowLeft'),
   dz+direction('KeyS','ArrowDown')-direction('KeyW','ArrowUp'))
 }
 window.addEventListener('keyup',e=>{keys.delete(e.code)},true)
 window.addEventListener('blur',release)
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

 panel.setAttribute('aria-label','던전')
 leave.textContent='포털로 나가기'
 const hit=command(arena,'attack','blade',()=>finished?pick():battle?.attack())
 const dash=command(arena,'dodge','shield',()=>finished?back():battle?.dodge())
 const gift=document.createElement('button')
 gift.id='shareHarvest'
 gift.hidden=true
 document.getElementById('use')!.before(gift)
 let id:Island,seed=0,sites:RetreatSites|undefined,view:ReturnType<typeof retreatScenery>|undefined
 let battle:ReturnType<typeof hollow>|undefined,finished=false,clearToken=''
 const route=nativeRoutePanel(panel,back,()=>({role:role(),wearing:ctx.wearing?.(),avatar:ctx.avatar?.()}))
 let smith:ForgeSite|undefined
 let landmark:SkylineSite|undefined
 let prior:Retreat|undefined
 function farm(action:'plant'|'water'|'harvest'){
  if(!sites)return
  ctx.reset()
  ctx.tend(action,sites.plot,()=>{
   const snapshot={...store.state(id)},data=retreats[id]
   const error=store.act(id,action)
   if(error){ctx.notice(error);return}
   prior=snapshot
   if(action==='harvest')return data.crop+' 1개를 수확했어요!'
   if(action==='water')return data.crop+'에 물을 줬어요!'
   return '물을 주면 자라기 시작해요.'
  })
 }
 function act(action:Exclude<RetreatAction,'plant'|'water'|'harvest'>){
  const data=retreats[id],msg=store.act(id,action)
  const notes={build:data.villa+' 완성!',style:'별장 외관을 바꿨어요.',
   gift:'주민에게 선물했어요! +'+retreatRewards.gift+'마일',win:'던전 정복! +'+retreatRewards.win+'마일'}
  if(action==='win')text(hint,msg||notes.win)
  else ctx.notice(msg||notes[action])
 }
 gift.onclick=()=>{if(!gift.hidden&&sites&&nearRetreat(sites,ctx.player().position.x,ctx.player().position.z)==='plot')act('gift')}
 function status(){
  if(!battle||finished)return
  const s=battle.status()
  if(s.foe===0)store.defeatWave(id,s.wave)
  health(seatNames()[role()]??'나',s.hp,s.maxHp)
  enemy(s.name,s.foe,s.maxFoe)
  text(wave,level+' · '+s.wave+'/3')
  text(hint,s.tip)
  if(s.result==='play')return
  finished=true
  release()
  stick.hidden=radar.hidden=true
  if(s.result==='win'){if(store.localAdventure()){text(hint,store.winDungeon(id,clearToken))}else act('win')}
  hit.set('다시 도전','난이도 선택')
  dash.set('나가기','포털 앞으로')
 }
 let level:Level='중'
 const menu=gateMenu(panel,start,back,ctx.notice)
 const smithy=forgeMenu(panel,store,ctx.hold,back)
 function pick(){
  if(!sites)return
  if(!isWeapon(tool())){ctx.notice('가방에서 검이나 창을 장착한 뒤 포털로 들어가 줘.');return}
  ctx.reset()
  release()
  battle?.dispose()
  battle=undefined
  menu.show(id,level,store.state(id).wins)
 }
 function start(choice:Level,createBattle:typeof hollow){
  if(!sites)return
  if(store.localAdventure()){menu.hide();level=choice;route.begin(id,choice,()=>startFight(choice,createBattle));return}
  startFight(choice,createBattle)
 }
 function startFight(choice:Level,createBattle:typeof hollow){
  if(!sites)return
  const weapon=tool()
  if(!isWeapon(weapon)){back();return}
  level=choice;menu.hide()
  ctx.reset()
  battle?.dispose()
  const {x,z}=sites.arena
  battle=createBattle(id,role(),weapon,{scene:ctx.scene,x,y:ground(id,seed,x,z)??0,z,seed,roam:true,level,advanced:store.localAdventure(),relic:chosenRare(store.home(),weapon),rank:store.rank(chosenRare(store.home(),weapon)),wearing:ctx.wearing?.(),avatar:ctx.avatar?.()})
  finished=false;clearToken=lootToken('dungeon',id,role())
  release()
  stick.hidden=radar.hidden=false
  panel.setAttribute('aria-label',retreats[id].dungeon)
  panel.style.setProperty('--accent','#'+retreats[id].accent.toString(16).padStart(6,'0'))
  hit.set(weapon==='sword'?'검 공격':'창 공격','F')
  dash.set('회피','Space · Shift')
  if(!panel.open)panel.showModal()
  hit.btn.focus({preventScroll:true})
  status()
 }
 function back(){
  route.hide();smithy.hide()
  menu.hide()
  release()
  battle?.dispose()
  battle=undefined
  if(panel.open)panel.close()
  ctx.reset()
 }
 panel.oncancel=e=>{e.preventDefault();back()}
 panel.onclose=()=>{if(!panel.open&&(battle||menu.active()||smithy.active()||route.active()))back()}
 leave.onclick=back
 window.addEventListener('keydown',e=>{
  if(!panel.open)return
  e.stopImmediatePropagation()
  if(route.active()){route.key(e);return}
  if(menu.active()||smithy.active()){
   if(e.repeat&&(e.code==='Space'||e.code==='Enter'))e.preventDefault()
   return
  }
  if(!finished&&!e.metaKey&&!e.altKey&&!e.ctrlKey&&/^(Key[WASD]|Arrow(Up|Right|Down|Left))$/.test(e.code)){
   e.preventDefault()
   keys.add(e.code)
   steering()
   return
  }
  const dodge=e.code==='Space'||e.code==='ShiftLeft'||e.code==='ShiftRight'
  if(e.code==='Escape'){
   e.preventDefault()
   if(!e.repeat)back()
  }else if(battle&&!finished&&(dodge||e.code==='KeyF')&&!e.ctrlKey&&!e.altKey&&!e.metaKey){
   e.preventDefault()
   if(!e.repeat)dodge?battle.dodge():battle.attack()
  }
 },true)
 function nearby(x:number,z:number,available:boolean){
  const key=available&&sites?nearRetreat(sites,x,z):undefined
  gift.hidden=true
  if(available&&smith&&nearForge(smith,x,z))return {label:'희귀 무기 제작소',run:()=>{
   if(!panel.open){ctx.reset();smithy.show(id)}
  }}
  if(!key)return
  const s=store.state(id),data=retreats[id]
  if(key==='arena')return {label:data.dungeon+' 입장 · '+s.wins+'승',run:pick}
  if(key==='house')return s.built?{label:data.villa+' 외관 바꾸기 '+(s.style+1)+'/3',run:()=>act('style')}:
   {label:'별장 짓기 · 목재 '+retreatPrice.wood+' / '+retreatPrice.miles+'마일',run:()=>act('build')}
  if(s.stock){
   gift.hidden=false
   text(gift,data.crop+' '+s.stock+'개 · 하나 선물하기 +'+retreatRewards.gift)
  }
  const now=islandNow(),step=retreatStage(s,id,now)
  if(step==='growing')return {label:data.crop+' · '+Math.ceil((s.watered+data.seconds*1000-now)/1000)+'초 후 수확',run:()=>ctx.notice('잘 자라고 있어요!')}
  return {label:data.crop+({empty:' 심기',seed:' 물 주기',ripe:' 수확하기'})[step],
   run:()=>farm(step==='empty'?'plant':step==='seed'?'water':'harvest')}
 }
 return {
  nearby,
  blocked:(x:number,z:number)=>(!!sites&&retreatBlocked(sites,x,z))||(!!landmark&&skylineBlocked(landmark,x,z))||(!!smith&&forgeBlocked(smith,x,z)),
  open:()=>panel.open,
  update(region:Region,variant:number,t:number,farmAge:number){
   if(farmAge>=farmContact)prior=undefined
   if(view&&(region!==id||variant!==seed)){
    if(battle||menu.active()||smithy.active()||route.active())back()
    view.dispose()
    view=sites=prior=landmark=smith=undefined
    gift.hidden=true
   }
   if(region==='home')return
   if(!view){
    id=region;seed=variant
    smith=forgeSite(region,seed)
    sites=retreatSites(region,seed)
    landmark=skylineSite(region,seed)
    view=retreatScenery(ctx.scene,region,seed)
   }
   smithy.tick(t)
   view.tick(t,prior??store.state(region),islandNow(),!!battle,ctx.player().position,smithy.working())
  },
  draw(renderer:WebGLRenderer,t:number){
   if(smithy.active()){
    const player=ctx.player(),visible=player.visible
    player.visible=false
    try{return smithy.draw(renderer,ctx.scene)}finally{player.visible=visible}
   }
   if(route.active())return route.draw(renderer,t)
   if(menu.active())return menu.draw(renderer,ctx.scene)
   if(!battle)return false
   // Keep the walking actor parked at the gate and draw its combat rig inside the fence.
   const actor=ctx.player(),visible=actor.visible
   actor.visible=false
   try{
    if(!finished)steering()
    battle.draw(renderer,t)
    const path=battle.locations()
    if(path&&!finished){dot(target,path.foe);dot(self,path.hero)}
    status()
   }finally{actor.visible=visible}
   return true
  }
 }
}
