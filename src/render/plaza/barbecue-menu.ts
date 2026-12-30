import {fishSkewer,eatGrill,flipGrill,grillStatus,greenStart,skewers,startGrill,type Grill,type Skewer} from '../../world/plaza/barbecue.ts'

const fillings={
 fish:'<path fill="#eac687" d="M3 15Q14 -2 28 15Q14 32 3 15L0 4V26Z"/><path stroke="#9e4327" d="M12 8L18 20M18 7L24 18"/>',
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

export function grillPrompt(grill:Grill,now:number){
 const status=grillStatus(grill,now)
 const burnt=status.phase==='burnt',ready=status.phase==='ready'
 const enabled=burnt||ready||status.canFlip
 const label=burnt?'다시 고르기':ready?'맛있게 먹기':status.canFlip?'뒤집기':grill.flipped?'뒷면 굽는 중':'앞면 굽는 중'
 const hint=burnt?'앗, 탔다! 다시 구워 볼까?':ready?'노릇노릇, 지금이야!':status.canFlip?'지금 뒤집어 줘!':grill.flipped?'초록 칸에 오면 먹어 보자!':'초록 칸에 오면 뒤집어 줘!'
 return {status,enabled,label,hint}
}

const menuStyle=`
body:has(#barbecueMenu[open]) #game>:not(canvas){visibility:hidden}
#barbecueMenu{margin:auto auto max(16px,env(safe-area-inset-bottom));background:#fff2d4;color:#60372b;border:4px solid #fffbeb;width:min(408px,94vw);max-width:96vw;max-height:88dvh;padding:0;overflow:auto;border-radius:30px 29px 31px 27px;text-align:center;box-shadow:0 5px #d7955e,0 15px 34px #462d2a45;font-size:15px}
#barbecueMenu::backdrop{background:linear-gradient(transparent 64%,#34170b45);backdrop-filter:none}
#barbecueMenu button{color:inherit;font-weight:850;touch-action:manipulation;line-height:1.2}
#barbecueMenu button:focus-visible{outline:3px solid #23675d;outline-offset:2px}
#barbecueMenu .cloth{padding:12px 14px;background-color:#ef8263;background-image:linear-gradient(90deg,#ffedd745 50%,transparent 50%),linear-gradient(#ffedd745 50%,transparent 50%);background-size:30px 30px;border-bottom:2px dashed #fffae5;position:relative}
#barbecueMenu h2{background:#fff6d9;border-radius:50px 38px 48px 37px;margin:auto;padding:6px 16px;display:inline-block;color:#783c2a;box-shadow:0 3px #b8503a70;font-size:20px;letter-spacing:-.035em}
#barbecueMenu .close{position:absolute;right:10px;top:calc(50% - 19px);width:38px;height:38px;border-radius:50%;padding:0;background:#fffae5;box-shadow:0 3px #b8503a70;font-size:22px}
#barbecueMenu .picnic{padding:0 16px 18px}
#barbecueMenu .status{font-weight:800;margin:6px 0 12px;line-height:1.35;font-size:clamp(14px,4.2vw,16px);word-break:keep-all}
#barbecueMenu .choices:not([hidden]){display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
#barbecueMenu .choices button{border-radius:13px 15px 19px 17px;padding:9px 4px 12px;font-size:clamp(13px,4vw,15px);box-shadow:0 4px #edc484;background:#fffaf0}
#barbecueMenu .choices svg{display:block;width:100%;transform:rotate(-11deg);margin:4px auto 10px}
#barbecueMenu .fishChoice:not([hidden]){display:grid;grid-template-columns:1fr auto;gap:8px;margin-top:14px;padding:8px;background:#fffae5;border-radius:16px} #barbecueMenu .fishChoice label{grid-column:1/-1;font-weight:800} #grillFishSelect{min-width:0;width:100%;color:inherit;background:#fff;border:1px solid #d7955e;border-radius:8px} #grillFish{background:#fff1c6;padding:9px} #barbecueMenu .choices button:hover{background:#ffe5a0}
#barbecueMenu .meter{margin:16px auto 13px;width:90%;height:18px;background:linear-gradient(to right,#ffc15b var(--grill-start),#42a97f var(--grill-start));border-radius:12px;box-shadow:inset 0 2px #73381f29;position:relative}
#barbecueMenu .meter i{position:absolute;width:14px;height:26px;top:-4px;border-radius:9px;background:#703d31;box-shadow:0 2px 3px #67371c74;border:3px solid #fffef0;transform:translateX(-50%)}
#grillAction{width:92%;min-height:46px;padding:9px;background:#216e62;color:#fffce8!important;box-shadow:0 4px #175247}
#grillAction[aria-disabled=true]{background:#85634a;box-shadow:0 4px #6a4631;cursor:wait}
#barbecueMenu small{display:block;font-size:12px;color:#865641;line-height:1.3;margin:14px 0 0}
#barbecueMenu.hot{width:min(448px,96vw);overflow:hidden}
#barbecueMenu.hot .cloth{padding:0;position:static;border:0}
#barbecueMenu.hot .close{top:calc(50% - 18px);right:8px;background:#eed3ae}
#barbecueMenu.hot :is(h2,small){display:none}
#barbecueMenu.hot .picnic{padding:10px 57px 13px 12px;position:static}
#barbecueMenu.hot .status{font-size:14px;margin:0 0 6px}
#barbecueMenu.hot .cooking{display:grid;align-items:center;grid-template-columns:1fr minmax(115px,37%);gap:9px}
#barbecueMenu.hot .meter{margin:0 auto;height:14px}
#barbecueMenu.hot .meter i{height:22px}
#barbecueMenu.hot #grillAction{width:100%;font-size:14px;min-height:41px;padding:7px 3px}
@media(max-height:440px){
 #barbecueMenu{margin-bottom:9px}
 #barbecueMenu:not(.hot) .cloth{padding:5px}
 #barbecueMenu:not(.hot) :is(small,.status){display:none}
 #barbecueMenu .picnic{padding:6px 12px 10px}
 #barbecueMenu .choices svg{max-height:17px;margin:0 auto 6px}
 #barbecueMenu .choices button{padding:7px 4px}
 #barbecueMenu.hot .picnic{padding:6px 56px 9px 10px}
 #barbecueMenu.hot .status{font-size:13px;margin-bottom:2px}
 #barbecueMenu.hot #grillAction{min-height:35px}
}
`

export function barbecueMenu(notice:(s:string)=>void,serve?:(kind:Skewer['id'])=>void,catches?:{held:()=>{name:string,count:number}[],consume:(name:string)=>boolean}){
 const panel=document.createElement('dialog')
 panel.id='barbecueMenu'
 panel.setAttribute('aria-labelledby','barbecueTitle')
 panel.innerHTML=`<style>${menuStyle}</style>
 <div class="cloth"><h2 id="barbecueTitle">숯불 바비큐장</h2><button class="close" aria-label="닫기">×</button></div>
 <div class="picnic">
 <div class="status" role="status"></div>
 <div class="choices">${skewers.map(s=>`<button data-skewer="${s.id}">${skewerArt(s.id)}${s.name}</button>`).join('')}</div>
 <div class="fishChoice" hidden><label for="grillFishSelect">잡은 생선으로 직접 굽기</label><select id="grillFishSelect"></select><button id="grillFish">생선 굽기</button></div><div class="cooking" hidden><div class="meter" aria-hidden="true" style="--grill-start:${greenStart*100}%"><i></i></div>
 <button id="grillAction"></button></div><small></small></div>`
 document.body.append(panel)
 const get=(s:string)=>panel.querySelector<HTMLElement>(s)!
 const choices=get('.choices'),cooking=get('.cooking'),hint=get('.status'),pointer=get('.meter i'),action=get('#grillAction'),caption=get('small')
 const fishChoice=get('.fishChoice'),fishSelect=get('#grillFishSelect') as HTMLSelectElement,fishButton=get('#grillFish') as HTMLButtonElement
 let grill:Grill|null=null
 const now=()=>performance.now()/1000
 function choose(message='오늘은 어떤 꼬치를 구워 볼까?'){
  grill=null
  panel.classList.remove('hot')
  get('h2').textContent='숯불 바비큐장'
  choices.hidden=false
  fishChoice.hidden=!catches
  fishSelect.replaceChildren(...((panel.open?catches?.held():[])??[]).map(({name,count})=>new Option(name+' ×'+count,name)))
  fishButton.disabled=fishSelect.options.length===0
  if(fishButton.disabled)fishSelect.add(new Option('잡은 생선 없음',''))
  cooking.hidden=true
  hint.textContent=message
  caption.textContent='자리를 비워도 꼬치는 계속 익어!'
 }
 function update(){
  if(!grill)return
  const {status,enabled,label,hint:message}=grillPrompt(grill,now())
  if(hint.textContent!==message){
   hint.textContent=message
   action.textContent=label
   action.setAttribute('aria-disabled',String(!enabled))
  }
  pointer.style.left=status.progress*100+'%'
 }
 function begin(s:Skewer){
  if(!s)return
   if(grill)return
   grill=startGrill(s,now())
   choices.hidden=true
   fishChoice.hidden=true
   cooking.hidden=false
   panel.classList.add('hot')
   get('h2').textContent=s.name+' 굽기'
   update()
   action.focus()
 }
 for(const s of skewers)get('[data-skewer='+s.id+']').onclick=()=>begin(s)
 fishButton.onclick=()=>{const chosen=fishSkewer(fishSelect.value);if(chosen)begin(chosen)}
 action.onclick=()=>{
  if(!grill)return
  const t=now(),{label,status:{phase,canFlip}}=grillPrompt(grill,t)
  if(action.textContent!==label){update();return}
  if(canFlip){grill=flipGrill(grill,t);update();return}
  if(phase==='burnt')choose()
  else if(phase==='ready'&&!eatGrill(grill,t)){
   const line=grill.skewer.name+' 한 입! 숯불 향이 솔솔 나.'
   const kind=grill.skewer.id
   if(grill.skewer.id==='fish'&&!catches?.consume(grill.skewer.species)){choose('생선이 없거나 저장할 수 없어요. 다시 확인해 주세요.');return}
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
 panel.onclose=()=>{if(!panel.open){window.clearInterval(timer);if(grill?.skewer.id==='fish')choose()}}
 choose()
 return {
  open(){
   if(panel.open)return
   panel.showModal()
   if(!grill)choose()
   update()
   if(grill)action.focus()
   else get('[data-skewer]').focus()
   window.clearInterval(timer)
   timer=window.setInterval(update,40)
  },
  controls:()=>panel.open?innerHeight-panel.getBoundingClientRect().top:0,
  phase:()=>grillStatus(grill,now()).phase,
  grill:()=>grill,
  opened:()=>panel.open
 }
}
