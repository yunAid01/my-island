import {gardenSite} from '../world/park-garden-district.ts'
import {rideNames,price,landmarks,landmark,type Landmark,type Park,type RideKind} from '../world/theme-park.ts'
import {guideSay} from '../world/park-voices.ts'

const colors=['#218574','#be534a','#68568f','#ad572a']
const wheel=`<svg viewBox="0 0 44 44" fill="none" stroke="#884435" stroke-width="2.8" aria-hidden="true">
<circle cx="22" cy="19" r="15" fill="#fff4cc"/><path d="m11 40 11-21 11 21M8 40h28M8 19h28M22 4v15M11 8l22 22M11 30 33 8"/>
<g fill="#fc9466"><circle cx="22" cy="5" r="4"/><circle cx="7" cy="19" r="4"/><circle cx="37" cy="19" r="4"/></g>
<circle cx="22" cy="19" r="4" fill="#66d1b1"/></svg>`
const css=`
body.park-playing #game>:not(canvas,.speech){visibility:hidden!important}
body.park-playing #game .speech{z-index:16}
#funfair .bar #parkChat{background:#fff2d6;color:#68382e;min-height:38px;padding:7px 10px;white-space:nowrap}
@media(max-width:385px){#funfair .bar #parkChat{font-size:11px;padding:6px}#funfair .pass output{max-width:107px}}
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
#funfair .quick{pointer-events:auto;max-height:calc(100dvh - 225px);overflow:auto;padding-bottom:5px;scrollbar-width:thin}
#funfair .quick button{flex:none}
#funfair .quick [data-park-go="10"]{background:#aa4147}
#funfair .quick [data-park-go="11"]{background:#784b91}
#funfair .quick [data-park-go="12"]{background:#28649c}
#funfair .quick [data-park-go="8"]{background:#a52d49}
#funfair .quick [data-park-go="7"]{background:#654594}
#funfair .quick [data-park-go="6"]{background:#97541d}
#funfair .lens{position:absolute;right:14px;bottom:calc(var(--safe) + 58px);display:flex;gap:5px;max-width:92%;flex-wrap:wrap;justify-content:end}
#funfair .lens button{min-height:36px;font-size:13px;padding:6px 10px;background:#213452d9}
#funfair .lens button[aria-pressed=true]{background:#ffdb85;color:#4c3735}
#funfair .invite{position:absolute;left:12px;bottom:calc(var(--safe) + 125px);max-width:90vw;display:flex;flex-wrap:wrap;gap:4px}
#funfair .invite button{background:#873649;font-size:13px;padding:7px 11px}
#parkCard .capacity{display:grid;grid-template-columns:repeat(4,1fr);gap:4px;margin:5px 0 12px}
#parkCard .capacity button{margin:0;padding:9px 4px;background:#efe4c7;color:#684339}
#parkCard .capacity button[aria-pressed=true]{color:white;background:#126960}
#parkCard .capacity button:disabled{opacity:.49}
#parkCard small{display:block;font-size:12px;margin:8px 2px;word-break:keep-all}
#funfair [hidden]{display:none!important}
#funfair .quick{background:#fff8e6f2;border:3px solid #fffdf4;border-radius:22px;padding:8px;box-shadow:0 5px #5c31453d;gap:8px;width:182px}
#funfair .quick .park-menu-head{background:#684084;color:#fffaf0;font-size:13px;min-height:34px}
#funfair .quick.folded{width:auto;padding:4px;background:none;border:0;box-shadow:none}
#funfair .quick.folded>section{display:none}
#funfair .park-menu-group{display:flex;flex-wrap:wrap;gap:5px}
#funfair .park-menu-group h3{flex:1 0 100%;margin:2px 4px 0;font-size:11px;letter-spacing:.02em;color:#8a5a3c}
#funfair .park-menu-group button{flex:1 1 auto;font-size:12.5px!important;min-height:32px!important;padding:5px 10px!important}
@media(max-width:620px),(max-height:510px){#funfair .quick{width:auto;left:6px;right:6px;flex-direction:row;flex-wrap:wrap;max-height:40dvh}#funfair .quick .park-menu-head{flex:1 0 100%}#funfair .park-menu-group{flex:1 1 45%}}
@media(max-width:620px),(max-height:510px){
 #funfair .pass strong{font-size:14px}#funfair .pass svg{width:27px}
 #funfair .pass{padding:7px 10px}#funfair output{font-size:12px}
 #funfair .quick{top:calc(var(--top) + 55px);flex-direction:row;gap:3px;left:6px;right:6px;justify-content:center;flex-wrap:wrap}
 #funfair .quick button{padding:7px 8px;font-size:12px;min-height:35px}
 #funfair .return{font-size:12px;padding:8px 11px}
 #funfair .hint{font-size:12px;top:auto;bottom:calc(var(--safe) + 100px)}
 #funfair .act{font-size:15px}#funfair .stick{height:88px}
}
@media(max-height:510px){
 #funfair .quick{flex-wrap:nowrap;justify-content:start;max-height:52px}
}
`
export function parkPanel(openBait:()=>void,online:boolean){
 const hud=document.createElement('div'),card=document.createElement('dialog')
 hud.id='funfair';card.id='parkCard';hud.hidden=true
 hud.innerHTML='<style>'+css+'</style><div class="bar"><div class="pass">'+wheel+
 '<div><strong>꾸버랜드</strong><output></output></div></div><button class="return">본섬 복귀</button></div>'+
 '<div class="quick"></div><div class="invite"></div><div class="lens"></div><div class="hint"></div><div class="controls"><div class="stick"><i></i></div><button class="act"></button></div>'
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
  if(hud.hidden||card.open||document.querySelector('#baitShop[open],#fairTable[open],#standardCardRoom[open],#boksulTarotRoom[open],#chatPanel[open]'))return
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
  if(document.querySelector('#chatPanel[open],#fairTable[open],#standardCardRoom[open],#boksulTarotRoom[open]')){clear();return {x:0,z:0}}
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
 let count=1
 function seats(){
  count=1
  const row=document.createElement('div')
  row.className='capacity';row.setAttribute('role','group');row.setAttribute('aria-label','탑승 인원')
  for(let n=1;n<=4;n++){
   const b=document.createElement('button')
   b.textContent=n+'인';b.dataset.seats=String(n);b.disabled=!online&&n>1
   b.setAttribute('aria-pressed',String(n===1))
   b.onclick=()=>{
    count=n
    for(const item of row.children)item.setAttribute('aria-pressed',String(item===b))
   }
   row.append(b)
  }
  const note=document.createElement('small')
  note.textContent=online?'둘 이상이면 꾸버랜드에 있는 친구가 합류할 때까지 기다려요.':'친구와 같이 타려면 각자 온라인으로 접속해 주세요.'
  card.append(row,note)
 }
 const lens=get('.lens'),invite=get('.invite')
 let angle=0
 function views(labels:string[]){
  lens.replaceChildren()
  angle=0
  labels.forEach((s,i)=>{
   const b=document.createElement('button')
   b.textContent=s;b.dataset.lens=String(i)
   b.setAttribute('aria-pressed',String(i===0))
   b.onclick=()=>{
    angle=i
    for(const item of lens.children)item.setAttribute('aria-pressed',String(item===b))
   }
   lens.append(b)
  })
 }
 // Each guide greets in their own voice; repeat visits rotate their lines.
 const visits=new Map<number,number>()
 function voice(site:number){const n=visits.get(site)??0;visits.set(site,n+1);return guideSay(site,n)}
 function coaster(run:()=>void){
  dialog('별빛 롤러코스터',voice(8)+' 성 위로 올라갔다가 바다를 가로질러요! 탑승 중 시점을 바꿀 수 있어요.')
  seats()
  button('출발하기',run).dataset.coaster=''
  dismiss()
 }
 function featured(r:Landmark,run:()=>void){
  dialog(rideNames[r.kind],voice(r.site)+' '+r.blurb+' · 무료 탑승')
  seats()
  button('지금 타기',run).dataset.board=r.kind
  dismiss()
 }
 function build(park:Park,i:number,board:()=>void,install:(kind:RideKind|null)=>void){
  const current=park.sites[i],balance=park.tickets+(current?price[current]:0)
  dialog((i+1)+'번 자리 · '+(current?rideNames[current]:'놀이기구 짓기'),current?
   voice(i)+' 교체하거나 철거하면 기존 티켓 '+price[current]+'장을 전부 돌려받아요.':voice(i)+' 범퍼카를 완주하면 점수에 따라 티켓을 받아요. 내 공원은 이 기기에 저장돼요.')
  if(current){seats();button('지금 타기',board).dataset.board=current}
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
   voice(4)+' 최고 기록 '+best+'점 · 45초 동안 노란 화살표가 내 차예요. 방향키나 조이스틱으로 달려 상대 차를 들이받으면 1점! 달리면서 스페이스바나 부스트를 눌러 보세요.')
  seats()
  button(score===undefined?'경기 시작':'한 번 더!',run).dataset.race=''
  dismiss()
 }
 // One map menu grouped by mood instead of a long column of buttons. It
 // starts open (every button keeps its data-park-go) and folds to one chip.
 function routes(p:Park,go:(n:number)=>void){
  quick.replaceChildren()
  const head=document.createElement('button');head.dataset.parkMenu='';head.className='park-menu-head'
  const sync=()=>{head.textContent=quick.classList.contains('folded')?'꾸버랜드 지도 펼치기':'꾸버랜드 지도 접기';head.setAttribute('aria-expanded',String(!quick.classList.contains('folded')))}
  head.onclick=()=>{quick.classList.toggle('folded');sync()}
  quick.append(head)
  const name=(n:number)=>{const site=p.sites[n],fixed=landmark(n);return n===gardenSite.site?'바람꽃 전망정원':n===16?'꾸버 동물원':n===17?'꽃 축제':n===14?'어린이동산':n===15?'별빛 미니열차':n===13?'귀신의 집':fixed?rideNames[fixed.kind]:n===8?'롤러코스터':n===7?'보드게임':n===6?'간식 수레':n===4?'범퍼카':(n+1)+' '+(site?rideNames[site]:'짓기')}
  const groups:[string,number[]][]=[['짜릿한 기구',[8,...landmarks.map(r=>r.site)]],['함께 타요',[4,13,15,14]],['구경하기',[16,17,gardenSite.site]],['놀거리 · 쉼터',[7,6]],['내 놀이터 짓기',[0,1,2,3]]]
  for(const [title,sites] of groups){
   const box=document.createElement('section');box.className='park-menu-group'
   const label=document.createElement('h3');label.textContent=title;box.append(label)
   for(const n of sites){
    const b=document.createElement('button')
    b.textContent=name(n);b.dataset.parkGo=String(n)
    if(n<4)b.style.background=colors[n]!
    b.onclick=()=>go(n)
    box.append(b)
   }
   quick.append(box)
  }
  const extra=document.createElement('section');extra.className='park-menu-group'
  const label=document.createElement('h3');label.textContent='섬 생활';extra.append(label)
  const grove=document.createElement('button'),supplies=document.createElement('button')
  grove.dataset.parkGo='5';grove.textContent='벌목';grove.onclick=()=>go(5)
  supplies.dataset.parkStore='';supplies.textContent='미끼 매점';supplies.onclick=()=>{clear();openBait()}
  extra.append(grove,supplies);quick.append(extra)
  sync()
 }
 return {voice,coaster,featured,views,invite,count:()=>count,angle:()=>angle,hud,info,action,back,hint,quick,stick,card,clear,input,routes,build,race,dialog,button,dismiss}
}
