import {eatGrill,flipGrill,grillStatus,greenStart,skewers,startGrill,type Grill,type Skewer} from '../world/barbecue.ts'

const fillings={
 shrimp:'<path fill="#f78a53" d="M4 9L0 1 8 3 13 1 11 9Q24 2 29 15C35 31 17 37 8 27Q5 24 10 23C22 27 22 16 14 17L7 18Z"/><path fill="none" stroke="#ffe3b5" d="M15 9L16 15M24 11L21 15M28 19L23 19M26 26L21 24M19 29L17 26"/>',
 mushroom:'<path fill="#fff0bd" d="M10 15Q13 22 9 27C10 32 23 31 22 27L20 15Z"/><path fill="#c47737" d="M2 18C-1 0 31-4 30 17Q29 21 15 20T2 18Z"/><path fill="none" stroke="#ffdc8b" d="M7 13Q8 10 13 9M18 8L20 8"/>',
 meat:'<path fill="#e47547" d="M4 5L20 3Q26 3 29 9L28 23Q27 28 23 28L9 29Q2 29 2 21L1 10Z"/><path fill="#ffbc7c" d="M2 13L7 8L27 7 22 13Z"/><path stroke="#9e4327" d="M7 18L13 25M15 17L20 23M22 16L24 19"/>'
}

export function skewerArt(id:Skewer['id']){
 const pepper='<path fill="#80b84a" d="M0 8Q7 6 11 10L10 27Q5 25 0 27Z"/><path d="M3 12V21" stroke="#dafa87"/>'
 return `<svg viewBox="0 0 172 42" aria-hidden="true" fill="none" stroke="#663928" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.1">
 <path fill="#ffcb7d" d="M2 22L15 19 139 19Q143 14 152 16L167 16Q173 21 167 27L150 27Q140 28 139 24L15 24Z"/>
 ${[15,58,101].map((x,i)=>`<g transform="translate(${x} 5) rotate(${i===1?8:-5} 15 15)">${fillings[id]}</g>`).join('')}
 <g transform="translate(46 5)">${pepper}</g><g transform="translate(89 4)">${pepper}</g></svg>`
}

const charcoal=`<svg viewBox="0 0 328 146" aria-hidden="true" fill="none" stroke="#633631" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">
 <path d="M72 105L61 137H76L91 111M251 105L262 137H247L232 111" fill="#9b6750"/>
 <path d="M40 73Q44 124 64 124H262Q282 124 288 73" fill="#db5842"/>
 <path d="M61 109L80 110" stroke="#ffa87a"/>
 <path d="M140 110H146M161 110H167M182 110H188" stroke-width="7"/>
 <path d="M54 33H274L296 79Q299 95 283 95H45Q30 95 32 79Z" fill="#cbad8a"/>
 <path d="M62 42H265L284 84H44Z" fill="#573e40"/>
 <g fill="#ff8850" stroke="#a84428" stroke-width="2">
 ${[0,1,2,3,4,5,6].map(i=>`<path transform="translate(${55+i*31} 52)" d="M3 12L13 4L27 7L25 22L12 29L0 24Z"/>`).join('')}</g>
 <path stroke="#3f3036" stroke-width="6" d="M55 58H272M51 74H278${Array.from({length:13},(_,i)=>'M'+(66+i*16)+' 42l'+(i-6)*2.6+' 42').join('')}"/>
 <g class="puffs" stroke="#fff6d7" stroke-width="5"><path d="M92 34Q82 26 90 17T92 6M233 27Q240 22 234 15T237 4M167 38Q157 28 165 20T165 10"/></g></svg>`

export function grillPrompt(grill:Grill,now:number){
 const status=grillStatus(grill,now)
 const burnt=status.phase==='burnt',ready=status.phase==='ready'
 const enabled=burnt||ready||status.canFlip
 const label=burnt?'다시 고르기':ready?'맛있게 먹기':status.canFlip?'뒤집기':grill.flipped?'뒷면 굽는 중':'앞면 굽는 중'
 const hint=burnt?'앗, 까맣게 탔다! 새 꼬치로 해 보자.':ready?'노릇노릇, 지금이야!':status.canFlip?'지금 뒤집어 줘!':grill.flipped?'초록 칸에 오면 먹어 보자!':'초록 칸에 오면 뒤집어 줘!'
 return {status,enabled,label,hint}
}

const menuStyle=`
#barbecueMenu{background:#fff2d4;color:#60372b;border:4px solid #fffbeb;width:min(408px,95vw);max-width:96vw;max-height:95dvh;padding:0;overflow:auto;border-radius:33px 31px 38px 32px;text-align:center;box-shadow:0 5px #d7955e,0 18px 40px #462d2a45;font-size:15px}
#barbecueMenu::backdrop{background:#45262b73}
#barbecueMenu button{color:inherit;font-weight:850;touch-action:manipulation;line-height:1.2}
#barbecueMenu button:focus-visible{outline:3px solid #23675d;outline-offset:2px}
#barbecueMenu .cloth{padding:12px 14px;background-color:#ef8263;background-image:linear-gradient(90deg,#ffedd745 50%,transparent 50%),linear-gradient(#ffedd745 50%,transparent 50%);background-size:30px 30px;border-bottom:2px dashed #fffae5;position:relative}
#barbecueMenu h2{background:#fff6d9;border-radius:50px 38px 48px 37px;margin:auto;padding:6px 16px;display:inline-block;color:#783c2a;box-shadow:0 3px #b8503a70;font-size:20px;letter-spacing:-.035em}
#barbecueMenu .close{position:absolute;right:10px;top:calc(50% - 19px);width:38px;height:38px;border-radius:50%;padding:0;background:#fffae5;box-shadow:0 3px #b8503a70;font-size:22px}
#barbecueMenu .picnic{padding:0 16px 18px}
#barbecueMenu .brazier{width:98%;max-width:42vh;position:relative;margin:5px auto 0;border-radius:44% 41% 47% 35%;background:radial-gradient(ellipse,#ffa95d 5%,#ffc48970 46%,transparent 70%)}
#barbecueMenu .brazier>svg{display:block;width:100%}
#barbecueMenu .spit{position:absolute;inset:13% 0 auto;transform:rotate(-5deg);filter:drop-shadow(0 5px 1px #4c202779)}
#barbecueMenu .spit svg{display:block;width:100%;transition:transform .32s,filter .5s}
#barbecueMenu .spit.flipped svg{transform:rotateX(180deg)}
#barbecueMenu .puffs{animation:grill-steam 1.6s infinite ease-in-out}
@keyframes grill-steam{0%{opacity:0;transform:translateY(12px)}50%{opacity:1}100%{opacity:0;transform:translateY(-4px)}}
@media(prefers-reduced-motion:reduce){#barbecueMenu .puffs{animation:none}#barbecueMenu .spit svg{transition:none}}
#barbecueMenu .status{font-weight:800;margin:6px 0 12px;line-height:1.35;font-size:clamp(14px,4.2vw,16px);word-break:keep-all}
#barbecueMenu .choices:not([hidden]){display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
#barbecueMenu .choices button{border-radius:18px 15px 19px 17px;padding:9px 4px 12px;font-size:clamp(13px,4vw,15px);box-shadow:0 4px #edc484;background:#fffaf0}
#barbecueMenu .choices svg{display:block;width:100%;transform:rotate(-11deg);margin:4px auto 10px}
#barbecueMenu .choices button:hover{background:#ffe5a0}
#barbecueMenu .meter{margin:16px auto 13px;width:90%;height:18px;background:linear-gradient(to right,#ffc15b var(--grill-start),#42a97f var(--grill-start));border-radius:12px;box-shadow:inset 0 2px #73381f29;position:relative}
#barbecueMenu .meter i{position:absolute;width:14px;height:26px;top:-4px;border-radius:9px;background:#703d31;box-shadow:0 2px 3px #67371c74;border:3px solid #fffef0;transform:translateX(-50%)}
#grillAction{width:92%;min-height:46px;padding:9px;background:#216e62;color:#fffce8!important;box-shadow:0 4px #175247}
#grillAction[aria-disabled=true]{background:#85634a;box-shadow:0 4px #6a4631;cursor:wait}
#barbecueMenu small{display:block;font-size:12px;color:#865641;line-height:1.3;margin:14px 0 0}
@media(max-height:420px) and (min-width:510px){
 #barbecueMenu{width:min(580px,96vw)}
 #barbecueMenu .picnic{display:grid;grid-template-columns:36% 1fr;column-gap:10px;align-items:center}
 #barbecueMenu .brazier{grid-row:1/4;max-width:none}
 #barbecueMenu .status{margin-top:10px}
}
`

export function barbecueMenu(notice:(s:string)=>void,serve?:(kind:Skewer['id'])=>void){
 const panel=document.createElement('dialog')
 panel.id='barbecueMenu'
 panel.setAttribute('aria-labelledby','barbecueTitle')
 panel.innerHTML=`<style>${menuStyle}</style>
 <div class="cloth"><h2 id="barbecueTitle">숯불 바비큐장</h2><button class="close" aria-label="닫기">×</button></div>
 <div class="picnic"><div class="brazier">${charcoal}<div class="spit"></div></div>
 <div class="status" role="status"></div>
 <div class="choices">${skewers.map(s=>`<button data-skewer="${s.id}">${skewerArt(s.id)}${s.name}</button>`).join('')}</div>
 <div class="cooking" hidden><div class="meter" aria-hidden="true" style="--grill-start:${greenStart*100}%"><i></i></div>
 <button id="grillAction"></button></div><small></small></div>`
 document.body.append(panel)
 const get=(s:string)=>panel.querySelector<HTMLElement>(s)!
 const spit=get('.spit'),choices=get('.choices'),cooking=get('.cooking'),hint=get('.status'),pointer=get('.meter i'),action=get('#grillAction'),caption=get('small')
 let grill:Grill|null=null
 const now=()=>performance.now()/1000
 function choose(message='오늘은 어떤 꼬치를 구워 볼까?'){
  grill=null
  spit.innerHTML=''
  choices.hidden=false
  cooking.hidden=true
  hint.textContent=message
  caption.textContent='마을에서 준비했어. 마음껏 골라!'
 }
 function update(){
  if(!grill)return
  const {status,enabled,label,hint:message}=grillPrompt(grill,now())
  if(hint.textContent!==message){
   hint.textContent=message
   action.textContent=label
   action.setAttribute('aria-disabled',String(!enabled))
   spit.classList.toggle('flipped',grill.flipped)
   caption.textContent=status.phase==='burnt'?'조금 더 일찍 꺼내 보자!':grill.skewer.name+' · 자리를 비워도 계속 익어!'
  }
  pointer.style.left=status.progress*100+'%'
  const shade=grill.flipped ? .3+status.progress*.7 : status.progress*.55
  spit.querySelector('svg')!.style.filter=status.phase==='burnt'?'brightness(.32) saturate(.3)':`brightness(${1-shade*.24}) saturate(${1+shade*.6})`
 }
 for(const s of skewers){
  get('[data-skewer='+s.id+']').onclick=()=>{
   if(grill)return
   grill=startGrill(s,now())
   choices.hidden=true
   cooking.hidden=false
   spit.innerHTML=skewerArt(s.id)
   update()
   action.focus()
  }
 }
 action.onclick=()=>{
  if(!grill)return
  const t=now(),{label,status:{phase,canFlip}}=grillPrompt(grill,t)
  if(action.textContent!==label){update();return}
  if(canFlip){grill=flipGrill(grill,t);update();return}
  if(phase==='burnt')choose()
  else if(phase==='ready'&&!eatGrill(grill,t)){
   const line=grill.skewer.name+' 한 입! 숯불 향이 솔솔 나.'
   const kind=grill.skewer.id
   choose(line)
   notice(line)
   if(serve){panel.close();serve(kind);return}
  }else return
  get('[data-skewer]').focus()
 }
 get('.close').onclick=()=>panel.close()
 panel.onkeydown=e=>{
  e.stopPropagation()
  if(e.repeat&&(e.code==='Space'||e.code==='Enter'))e.preventDefault()
 }
 let timer:number|undefined
 panel.onclose=()=>{if(!panel.open)window.clearInterval(timer)}
 choose()
 return {
  open(){
   if(panel.open)return
   update()
   panel.showModal()
   if(grill)action.focus()
   else get('[data-skewer]').focus()
   window.clearInterval(timer)
   timer=window.setInterval(update,40)
  },
  phase:()=>grillStatus(grill,now()).phase,
  grill:()=>grill,
  opened:()=>panel.open
 }
}
