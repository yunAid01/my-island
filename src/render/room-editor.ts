import {roomDefaults,roomOptions,roomParts,type RoomDecor} from '../world/room-decor.ts'
import {decorationBook} from './room-book.ts'
import {seatNames,seatRole} from './island-storage.ts'

const labels={wall:'벽지',floor:'바닥',quilt:'이불',rug:'러그',bedside:'침대 선반',cabinet:'서랍장 위'}
const sheet=`
#openRoomDecor{position:absolute;top:max(4vh,env(safe-area-inset-top));right:4vw;color:#195e51;display:flex;align-items:center;gap:8px}
#openRoomDecor svg{width:22px}
#game.decorating :is(#openRoomDecor,#pad,footer,#leftHUD,.fieldActions){visibility:hidden}
#roomDecor{position:fixed;inset:auto 0 max(10px,env(safe-area-inset-bottom));width:min(540px,96vw);max-width:none;max-height:49dvh;overflow:auto;overscroll-behavior:contain;margin:0 auto;padding:16px;background:#fff9e9;color:#524333;border:3px solid #fffef3;border-radius:28px;box-shadow:0 5px #c7ae86,0 14px 38px #2b1b1b4d;letter-spacing:-.04em}
#roomDecor::backdrop{background:transparent}
#roomDecor section{display:flex;align-items:center;justify-content:space-between;gap:6px}
#roomDecor h2{font-size:18px;color:#176153;margin:0}
#roomDecor p{margin:3px 0 0;font-size:12px;color:#87694e}
#roomDecor button{box-shadow:none;border-radius:14px;padding:8px 5px;font-size:14px;min-height:40px;letter-spacing:-.04em;background:#f2e8d2}
#roomDecor button:focus-visible{outline-offset:1px}
#roomDecor nav,#roomDecor .samples{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:5px;margin:12px 0}
#roomDecor nav button[aria-pressed=true]{background:#236f63;color:white}
#roomDecor .samples{grid-template-columns:repeat(auto-fit,minmax(54px,1fr));padding:8px 0;border-block:1px dashed #dbcdb0}
#roomDecor .samples button{flex:1;background:none;border:2px solid transparent;font-size:12px;padding:4px 0}
#roomDecor .samples button[aria-pressed=true]{border-color:#20806b;background:#e2f1e6;color:#105548}
#roomDecor i{display:block;margin:0 auto 5px;width:28px;height:28px;border-radius:50%;box-shadow:inset 0 -3px 0 #583a2b25,0 0 0 1px #71472022}
#roomDecor #saveRoomDecor{flex:2;background:#146858;color:white}
#roomDecor #cancelRoomDecor{flex:1}
#roomDecor #resetRoomDecor{background:none;color:#82583a;font-size:13px;white-space:nowrap}
@media(min-aspect-ratio:6/5) and (min-width:560px){
 #roomDecor{inset:0 max(10px,env(safe-area-inset-right)) 0 auto;margin:auto 0;width:min(368px,44vw);max-height:93dvh}
}
@media(max-height:700px),(max-width:410px){
 #roomDecor{padding:10px}
 #roomDecor h2{font-size:16px}
 #roomDecor nav,#roomDecor .samples{margin:7px 0;gap:3px}
 #roomDecor button{font-size:13px;padding:4px;min-height:35px}
 #roomDecor .samples button{font-size:11px}
 #roomDecor .samples{padding:5px 0}
}`

export function roomEditor(hud:HTMLElement,reset:()=>void,preview:(d:RoomDecor)=>void){
 const styles=document.createElement('style')
 styles.textContent=sheet
 document.head.append(styles)
 const book=decorationBook()
 const open=document.createElement('button')
 open.hidden=true
 open.id='openRoomDecor'
 open.setAttribute('aria-haspopup','dialog')
 const icon='<svg aria-hidden="true" viewBox="0 0 28 28" fill="none" stroke="#654633" stroke-width="1.8" stroke-linejoin="round"><path d="M4 13L14 4 24 13V25H4Z" fill="#ffdc8d"/><path d="M2 14L14 3 26 14" stroke="#cd6644" stroke-width="3"/><path d="M11 25V17H17V25Z" fill="#59b4a0"/></svg>'
 open.innerHTML=icon+'집 꾸미기'
 open.onkeydown=e=>{if(e.code==='Space'||e.code==='Enter')e.stopPropagation()}
 hud.append(open)
 const panel=document.createElement('dialog')
 panel.id='roomDecor'
 panel.setAttribute('aria-labelledby','roomTitle')
 panel.innerHTML=`<section><div><h2 id="roomTitle"></h2><p>미리보기 · 이 기기에만 저장돼요</p></div>
  <button id="resetRoomDecor">처음 모습</button></section>
  <nav aria-label="꾸밀 곳"></nav><div class="samples" role="group"></div>
  <section><button id="cancelRoomDecor">취소</button><button id="saveRoomDecor">저장하기</button></section>`
 document.body.append(panel)
 const nav=panel.querySelector('nav')!,samples=panel.querySelector<HTMLElement>('.samples')!
 let seat=0,house=0,part:keyof RoomDecor='wall',saved=roomDefaults(0),draft={...saved}
 let timer=0
 function sync(){
  for(const b of samples.querySelectorAll('button'))b.setAttribute('aria-pressed',String(Number(b.dataset.choice)===draft[part]))
  preview(draft)
 }
 function choose(key:keyof RoomDecor){
  part=key
  for(const b of nav.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.part===key))
  samples.setAttribute('aria-label',labels[key])
  samples.replaceChildren()
  const options:readonly (readonly [string,number,number?])[]=roomOptions[key]
  options.forEach(([label,color],i)=>{
   const choice=document.createElement('button'),swatch=document.createElement('i')
   choice.dataset.choice=String(i)
   swatch.style.background='#'+color.toString(16).padStart(6,'0')
   choice.append(swatch,label)
   choice.onclick=()=>{draft[key]=i;sync()}
   samples.append(choice)
  })
  sync()
 }
 for(const key of roomParts){
  const b=document.createElement('button')
  b.dataset.part=key
  b.textContent=labels[key]
  b.onclick=()=>choose(key)
  nav.append(b)
 }
 function enter(active:number,id:number){
  seat=active;house=id
  saved=book.read(seat,house)
  preview(saved)
  open.hidden=false
  const names=seatNames()
  panel.querySelector('h2')!.textContent=(names[id]?names[id]+'의 집':'공동 별채')+' 꾸미기'
 }
 function close(){
  preview(saved)
  hud.classList.remove('decorating')
  panel.close();open.blur();reset()
 }
 function show(key:keyof RoomDecor){
  reset();draft={...saved}
  choose(key)
  hud.classList.add('decorating')
  panel.showModal()
  nav.querySelector<HTMLButtonElement>('[data-part='+key+']')!.focus()
 }
 open.onclick=()=>show('wall')
 panel.oncancel=e=>{e.preventDefault();close()}
 panel.querySelector<HTMLButtonElement>('#cancelRoomDecor')!.onclick=close
 panel.querySelector<HTMLButtonElement>('#resetRoomDecor')!.onclick=()=>{draft=roomDefaults(house,seatRole(seat)>=2);sync()}
 panel.querySelector<HTMLButtonElement>('#saveRoomDecor')!.onclick=()=>{
  saved={...draft}
  const ok=book.save(seat,house,saved)
  close()
  open.textContent=ok?'저장했어요':'이번 접속 동안만 유지돼요'
  clearTimeout(timer)
  timer=window.setTimeout(()=>{open.innerHTML=icon+'집 꾸미기'},ok?1300:3200)
 }
 function exit(){
  if(panel.open)close()
  clearTimeout(timer)
  open.hidden=true
  open.innerHTML=icon+'집 꾸미기'
 }
 return {enter,exit,editing:()=>panel.open,panel,cabinet:()=>show('cabinet')}
}
