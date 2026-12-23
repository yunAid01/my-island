import {rideNames,price,type Park,type RideKind} from '../world/theme-park.ts'

const colors=['#218574','#be534a','#68568f','#ad572a']
const wheel=`<svg viewBox="0 0 44 44" fill="none" stroke="#884435" stroke-width="2.8" aria-hidden="true">
<circle cx="22" cy="19" r="15" fill="#fff4cc"/><path d="m11 40 11-21 11 21M8 40h28M8 19h28M22 4v15M11 8l22 22M11 30 33 8"/>
<g fill="#fc9466"><circle cx="22" cy="5" r="4"/><circle cx="7" cy="19" r="4"/><circle cx="37" cy="19" r="4"/></g>
<circle cx="22" cy="19" r="4" fill="#66d1b1"/></svg>`
const css=`
body.park-playing #game>:not(canvas),body.park-playing #chatToggle{visibility:hidden!important}
#funfair{position:fixed;inset:0;pointer-events:none;z-index:15;color:#57332e;font-family:ui-rounded,system-ui,sans-serif;letter-spacing:-.035em;--safe:max(14px,env(safe-area-inset-bottom));--top:max(14px,env(safe-area-inset-top))}
#funfair button,#parkCard button,#playMenu #visitPark,#chart #ferryPark{pointer-events:auto;touch-action:manipulation;box-shadow:0 3px #1847424d;padding:11px 15px;font-weight:800;color:#fffaf0;background:#11665d;font-size:14px;line-height:1.35;border:2px solid #fff6e2;border-radius:25px;min-height:43px}
#playMenu #visitPark{grid-column:1/-1;background:#704687;color:white}
#chart #ferryPark{display:block;background:#6c4584;font-size:13px;margin:6px 0 0;padding:5px 12px;min-height:35px}
#funfair .bar{position:absolute;top:var(--top);left:12px;right:12px;display:flex;align-items:start;justify-content:space-between;gap:5px}
#funfair .pass{display:flex;align-items:center;gap:8px;border-radius:25px;background:#fffae7;padding:7px 14px 7px 10px;box-shadow:0 4px #5c31453d}
#funfair .pass svg{width:36px}
#funfair .pass strong{display:block;font-size:17px;line-height:1.26;color:#684084}
#funfair output{font-size:13px;font-weight:750}
#funfair .return{color:#703939;background:#ffedc4}
#funfair .quick{display:flex;flex-direction:column;gap:6px;position:absolute;right:12px;top:calc(var(--top) + 60px)}
#funfair .quick button{font-size:13px;min-height:36px;padding:6px 12px}
#funfair .quick button:first-child{background:#523a79}
#funfair .controls{position:absolute;bottom:var(--safe);left:14px;right:14px;display:flex;align-items:end;justify-content:space-between}
#funfair .stick{height:105px;aspect-ratio:1;background:#fff6dd8c;border:3px solid #fff9decc;border-radius:50%;pointer-events:auto;touch-action:none;display:grid;place-items:center;box-shadow:0 3px 9px #43232638}
#funfair .stick i{display:block;width:44%;height:44%;border:3px solid white;border-radius:50%;background:#218f83;box-shadow:0 3px #13535080}
#funfair .act{background:#ffc35d;color:#553529;font-size:17px;max-width:55vw}
#funfair .act:disabled{background:#fff2da;color:#76583b}
#funfair .hint{position:absolute;left:50%;transform:translateX(-50%);top:calc(var(--top) + 72px);padding:6px 13px;border-radius:22px;background:#352241da;color:#fffefa;font-weight:700;font-size:14px;text-align:center;width:max-content;max-width:90vw;word-break:keep-all}
#funfair .hint:empty{display:none}
#parkCard{padding:19px;width:min(405px,94vw);max-height:91dvh;overflow:auto;border-radius:29px;border:4px solid #fffef3;background:#fff7df;color:#61372f;box-shadow:0 5px #dbb56d;text-align:center}
#parkCard::backdrop{background:#301a3e73}
#parkCard h2{margin:0 0 8px;font-size:22px;color:#66387a}
#parkCard p{margin:8px auto 14px;font-weight:600;line-height:1.55;font-size:14px;word-break:keep-all}
#parkCard button{display:block;width:100%;margin-top:8px;font-size:15px}
#parkCard button:disabled{background:#e9d9b5;color:#79583f}
#parkCard [data-park-close],#parkCard [data-build=remove]{background:#ffe9ba;color:#6e3e30}
#parkCard [data-board],#parkCard [data-race]{background:#754c93}
#funfair [hidden]{display:none!important}
@media(max-width:620px),(max-height:510px){
 #funfair .pass strong{font-size:14px}#funfair .pass svg{width:27px}
 #funfair .pass{padding:7px 10px}#funfair output{font-size:12px}
 #funfair .quick{top:calc(var(--top) + 55px);flex-direction:row;gap:3px;left:6px;right:6px;justify-content:center;flex-wrap:wrap}
 #funfair .quick button{padding:7px 8px;font-size:12px;min-height:35px}
 #funfair .return{font-size:12px;padding:8px 11px}
 #funfair .hint{font-size:12px;top:auto;bottom:calc(var(--safe) + 100px)}
 #funfair .act{font-size:15px}#funfair .stick{height:88px}
}
`
export function parkPanel(openBait:()=>void){
 const hud=document.createElement('div'),card=document.createElement('dialog')
 hud.id='funfair';card.id='parkCard';hud.hidden=true
 hud.innerHTML='<style>'+css+'</style><div class="bar"><div class="pass">'+wheel+
 '<div><strong>꾸익꾸익 에버랜드</strong><output></output></div></div><button class="return">본섬 복귀</button></div>'+
 '<div class="quick"></div><div class="hint"></div><div class="controls"><div class="stick"><i></i></div><button class="act"></button></div>'
 document.body.append(hud,card)
 card.setAttribute('aria-labelledby','parkTitle')
 const get=(s:string)=>hud.querySelector<HTMLElement>(s)!
 const quick=get('.quick'),hint=get('.hint'),stick=get('.stick'),knob=get('i'),info=get('output')
 const action=hud.querySelector<HTMLButtonElement>('.act')!,back=hud.querySelector<HTMLButtonElement>('.return')!
 const keys=new Set<string>()
 let dx=0,dz=0,pointer=-1
 function clear(){keys.clear();dx=dz=0;pointer=-1;knob.style.transform='none'}
 function drag(e:PointerEvent){
  if(pointer!==e.pointerId)return
  const rect=stick.getBoundingClientRect()
  const x=e.clientX-rect.x-rect.width/2,z=e.clientY-rect.y-rect.height/2
  const n=Math.max(Math.hypot(x,z),rect.width*.29)
  dx=x/n;dz=z/n
  knob.style.transform='translate('+dx*24+'px,'+dz*24+'px)'
 }
 stick.onpointerdown=e=>{pointer=e.pointerId;stick.setPointerCapture(pointer);drag(e)}
 stick.onpointermove=drag
 stick.onlostpointercapture=clear
 window.addEventListener('blur',clear)
 function key(e:KeyboardEvent){
  if(hud.hidden||card.open||document.getElementById('baitShop')?.hasAttribute('open'))return
  e.stopPropagation()
  if(e.code==='Escape'||e.code==='Space'){
   e.preventDefault()
   if(!e.repeat)(e.code==='Escape'?back:action).click()
  }else if(/^(Key[WASD]|Arrow)/.test(e.code)){e.preventDefault();keys.add(e.code)}
 }
 window.addEventListener('keydown',key,true)
 window.addEventListener('keyup',e=>keys.delete(e.code))
 card.onkeydown=e=>e.stopPropagation()
 card.onclose=clear
 function input(){
  const pressed=(k:string,arrow:string)=>Number(keys.has('Key'+k)||keys.has('Arrow'+arrow))
  return {x:dx+pressed('D','Right')-pressed('A','Left'),z:dz+pressed('S','Down')-pressed('W','Up')}
 }
 function dialog(title:string,sub:string){
  clear()
  card.innerHTML='<h2 id="parkTitle"></h2><p></p>'
  card.querySelector('h2')!.textContent=title
  card.querySelector('p')!.textContent=sub
  card.showModal()
 }
 function button(label:string,run:()=>void){
  const b=document.createElement('button')
  b.textContent=label
  b.onclick=()=>{card.close();run()}
  card.append(b)
  return b
 }
 function dismiss(){button('돌아가기',()=>{}).dataset.parkClose=''}
 function build(park:Park,i:number,board:()=>void,install:(kind:RideKind|null)=>void){
  const current=park.sites[i],balance=park.tickets+(current?price[current]:0)
  dialog((i+1)+'번 자리 · '+(current?rideNames[current]:'놀이기구 짓기'),current?
   '교체하거나 철거하면 기존 티켓 '+price[current]+'장을 전부 돌려받아요.':'범퍼카를 완주하면 점수에 따라 티켓을 받아요. 내 공원은 이 기기에 저장돼요.')
  if(current)button('지금 타기',board).dataset.board=current
  for(const kind of ['wheel','carousel','ship'] as const){
   if(kind===current)continue
   const b=button(rideNames[kind]+(current?'로 교체':' 짓기')+' · 티켓 '+price[kind]+'장',()=>install(kind))
   b.dataset.build=kind
   b.disabled=balance<price[kind]
  }
  if(current)button('철거하고 티켓 돌려받기',()=>install(null)).dataset.build='remove'
  dismiss()
 }
 function race(best:number,run:()=>void,score?:number,earned=0){
  dialog(score===undefined?'범퍼카 경기장':score+'점 · 티켓 '+earned+'장 획득',
   '최고 기록 '+best+'점 · 45초 동안 노란 화살표가 내 차예요. 방향키나 조이스틱으로 달려 상대 차를 들이받으면 1점! 달리면서 스페이스바나 부스트를 눌러 보세요.')
  button(score===undefined?'경기 시작':'한 번 더!',run).dataset.race=''
  dismiss()
 }
 function routes(p:Park,go:(n:number)=>void){
  quick.replaceChildren()
  for(const n of [4,0,1,2,3]){
   const b=document.createElement('button'),site=p.sites[n]
   b.textContent=n===4?'범퍼카':(n+1)+' '+(site?rideNames[site]:'짓기')
   b.dataset.parkGo=String(n)
   if(n<4)b.style.background=colors[n]!
   b.onclick=()=>go(n)
   quick.append(b)
  }
  const grove=document.createElement('button'),supplies=document.createElement('button')
  grove.dataset.parkGo='5';grove.textContent='벌목';grove.onclick=()=>go(5)
  supplies.dataset.parkStore='';supplies.textContent='미끼 매점';supplies.onclick=()=>{clear();openBait()}
  quick.append(grove,supplies)
 }
 return {hud,info,action,back,hint,quick,stick,card,clear,input,routes,build,race,dialog,button,dismiss}
}
