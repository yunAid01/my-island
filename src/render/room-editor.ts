import type {HousePlan} from '../world/house-plan.ts'
import {canPlace,firstSpace,furnishings,pieceKey,roomPieces,type RoomPiece} from '../world/furniture.ts'
import {shelfInventory} from './room-shelf.ts'
import {furniturePhoto} from './prop-photo.ts'
import {roomSound} from './room-sound.ts'
import {deskItems,roomDecor,roomTheme,roomThemes,roomDefaults,roomOptions,roomParts,type RoomDecor} from '../world/room-decor.ts'
import {furnitureThemes} from '../world/theme-furniture.ts'
import {decorationBook,type RoomDesign} from './room-book.ts'
import type {Settlement} from '../world/settlement.ts'
import {availableFurniture,migrateFurniture,storeFurniture} from './furniture-ledger.ts'
import {seatNames,seatRole} from './island-storage.ts'

const labels={wall:'벽지',floor:'바닥',quilt:'이불',rug:'러그',bedside:'선반',cabinet:'서랍장'}
const sheet=`
#openRoomDecor{position:absolute;top:max(4vh,env(safe-area-inset-top));right:4vw;color:#195e51;display:flex;align-items:center;gap:8px}
#openRoomDecor svg{width:22px}
#game.decorating :is(#openRoomDecor,#pad,footer,#leftHUD,.fieldActions){visibility:hidden}
#roomDecor{position:fixed;inset:auto 0 max(8px,env(safe-area-inset-bottom));width:min(600px,97vw);max-width:none;max-height:52dvh;overflow:hidden;margin:0 auto;padding:0;border:0;background:#fffaea;color:#5f4636;border-radius:30px;box-shadow:0 5px 0 #d8c096,0 16px 40px #2b1b1b4d;letter-spacing:-.03em}
#roomDecor[open]{display:flex;flex-direction:column}
#roomDecor::backdrop{background:transparent;backdrop-filter:none}
#roomDecor section{display:flex;align-items:center;gap:7px}
#roomDecor .headline{padding:13px 16px 8px}
#roomDecor .headline>div{flex:1;min-width:0}
#roomDecor h2{font-size:18px;margin:0;color:#5f4636}
#roomDecor p{margin:3px 0 0;font-size:12px;color:#8a7359;line-height:1.45}
#roomDecor button{border:0;box-shadow:none;border-radius:13px;padding:8px 10px;font-size:14px;font-weight:800;min-height:40px;background:#f3ead0;color:#5f4636;transition:transform .16s cubic-bezier(.34,1.56,.64,1)}
#roomDecor button:active{transform:translateY(2px) scale(.97)}
#roomDecor button:focus-visible{outline:3px solid #f0a23a;outline-offset:1px}
/* Category bar: a strip of cut felt with a scalloped hem. */
#roomDecor nav{position:relative;flex:none;display:flex;gap:2px;padding:7px 12px 4px;margin:0 0 11px;background:#3d9f94}
#roomDecor nav:after{content:"";position:absolute;left:0;right:0;top:100%;height:11px;background:radial-gradient(circle at 11px 0,#3d9f94 10.5px,transparent 11px) 0 0/22px 11px repeat-x}
#roomDecor nav button{flex:1;min-width:0;display:grid;justify-items:center;gap:1px;padding:5px 1px 4px;background:none;color:#eafaf3;font-size:12px;white-space:nowrap}
#roomDecor nav svg{width:27px;height:27px}
#roomDecor nav button[aria-pressed=true]{background:#fffaea;color:#2f7f76;transform:translateY(-3px);box-shadow:0 3px 0 #2a6f67}
#roomDecor .page{flex:1;min-height:0;overflow:auto;overscroll-behavior:contain;padding:6px 16px 8px}
#roomDecor .samples{display:grid;grid-template-columns:repeat(auto-fit,minmax(74px,1fr));gap:8px;padding:6px 0}
#roomDecor .samples button{padding:7px 4px 8px;font-size:13px;background:#fffdf4;border-radius:14px;box-shadow:0 2px 0 #eadbb6}
#roomDecor .samples button[aria-pressed=true]{background:#ffd66b;box-shadow:0 3px 0 #dda93a}
#roomDecor i{display:block;margin:0 auto 6px;width:88%;height:38px;border-radius:11px;box-shadow:inset 0 -5px 0 #583a2b1c}
#roomDecor #saveRoomDecor{flex:2;background:#1f7d69;color:#fffbe8;box-shadow:0 3px 0 #155a4b}
#roomDecor #cancelRoomDecor{flex:1}
#roomDecor #resetRoomDecor{font-size:13px;white-space:nowrap}
#roomDecor :is(.arrange,.samples,select,button)[hidden]{display:none}
#roomDecor select{font:inherit;font-size:13px;font-weight:700;background:#f3ead0;color:#5f4636;border:0;border-radius:12px;padding:9px 8px;min-height:40px}
#roomDecor .arrange{display:grid;grid-template-columns:auto minmax(0,1fr);gap:0 10px}
/* Room tabs down the side, one stitched label each. */
#roomDecor .themes{display:grid;gap:5px;align-content:start}
#roomDecor .themes button{padding:7px 9px;min-height:34px;font-size:12px;border-radius:12px 5px 5px 12px;background:#f3ead0;color:#8a7359}
#roomDecor .themes button[aria-pressed=true]{background:#f0a23a;color:#fffbe8}
#roomDecor .pieceShelf{min-height:112px}
#roomDecor .pieceShelf h3{font-size:12px;margin:4px 2px;color:#2f7f76}
#roomDecor .pieceGroup{display:grid;grid-template-columns:repeat(auto-fill,minmax(66px,1fr));gap:7px}
#roomDecor .pieceGroup p{grid-column:1/-1;margin:2px 2px 6px}
#roomDecor .pieceShelf button{position:relative;aspect-ratio:1;min-height:0;padding:5px;font-size:0;background:#fffdf4;border-radius:14px;box-shadow:0 2px 0 #eadbb6}
#roomDecor .pieceShelf svg{display:block;width:100%;height:100%}
#roomDecor .pieceShelf em{position:absolute;right:3px;bottom:3px;min-width:20px;padding:2px 5px;border-radius:9px;background:#5f4636;color:#fffaea;font-size:11px;font-weight:800;line-height:1.3;font-style:normal;text-align:center}
#roomDecor .pieceShelf button[aria-pressed=true]{background:#ffd66b;box-shadow:0 3px 0 #dda93a}
#pieceName{position:fixed;z-index:5;margin:0;pointer-events:none;transform:translate(-50%,-100%);padding:7px 14px 8px;border-radius:15px;background:#3d9f94;color:#fffdf4;font-size:14px;font-weight:800;white-space:nowrap;box-shadow:0 3px 0 #2a6f67;animation:pieceName .2s cubic-bezier(.34,1.56,.64,1)}
#pieceName:after{content:"";position:absolute;left:calc(50% - 8px);top:99%;border:8px solid transparent;border-top-color:#2a6f67;border-bottom:0}
#pieceName[hidden]{display:none}
@keyframes pieceName{from{scale:.7;opacity:0}}
#roomDecor .moves{grid-column:1/-1;position:sticky;bottom:-8px;z-index:1;display:flex;gap:5px;margin:9px 0 0;padding:6px 0 8px;background:#fffaea}
#roomDecor .moves button{flex:1;font-size:15px}
#roomDecor .moves button:disabled{opacity:.45}
#roomDecor .moves button:last-child{color:#b04a3c}
#roomDecor .arrange>select{grid-column:1/-1;margin-top:7px}
#roomDecor output{grid-column:1/-1;display:block;font-size:13px;font-weight:700;margin:8px 2px 0;color:#2f7f76}
#roomDecor .confirm{flex:none;padding:8px 16px 13px;background:#fffaea}
@media(min-aspect-ratio:6/5) and (min-width:560px){
 #roomDecor{inset:0 max(12px,env(safe-area-inset-right)) 0 auto;margin:auto 0;width:min(410px,44vw);max-height:93dvh}
}
@media(max-height:700px),(max-width:410px){
 #roomDecor .headline{padding:9px 11px 6px}
 #roomDecor h2{font-size:16px}
 #roomDecor .headline p{display:none}
 #roomDecor .page{padding:4px 11px 6px}#roomDecor .themes{gap:3px}#roomDecor .themes button{min-height:31px;padding:5px 7px}
 #roomDecor .moves button{padding-inline:4px;font-size:14px}
 #roomDecor .confirm{padding:6px 11px 9px}
 #roomDecor nav{padding-inline:6px}#roomDecor nav svg{width:23px;height:23px}#roomDecor nav button{font-size:11px;min-height:0}
 #roomDecor .samples{grid-template-columns:repeat(auto-fit,minmax(62px,1fr));gap:6px}#roomDecor i{height:28px}
}
@media(prefers-reduced-motion:reduce){#pieceName{animation:none}#roomDecor button{transition:none}}`

const line=(body:string)=>'<svg aria-hidden="true" viewBox="0 0 30 30" fill="none" stroke="#5f4636" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round">'+body+'</svg>'
const partIcons:Record<keyof RoomDecor|'furniture',string>={
 wall:line('<path d="M5 5H21V11H5Z" fill="#f4b7a4"/><path d="M21 8H25V14H14V18" stroke-width="2"/><path d="M12 18H16V26H12Z" fill="#f0b53c"/>'),
 floor:line('<path d="M3 20L12 9H27L20 24H5Z" fill="#d79a55"/><path d="M8 14.500H25M5.5 19H23M16 9L12 14.500M20 14.500L15 24"/>'),
 quilt:line('<path d="M4 12V24M4 21H26V24" stroke-width="2.2"/><path d="M4 20V14Q4 12 7 12H12V20Z" fill="#fff"/><path d="M12 20V11H22Q26 11 26 16V20Z" fill="#ef8b9a"/><path d="M17 11V20"/>'),
 rug:line('<ellipse cx="15" cy="16" rx="12" ry="8" fill="#6fb7bd"/><ellipse cx="15" cy="16" rx="7.5" ry="4.5" fill="#fff3da"/><path d="M3 16L1.5 18M27 16L28.5 18"/>'),
 bedside:line('<path d="M3 21H27V24H3Z" fill="#c08a52"/><path d="M7 24V27M23 24V27"/><path d="M11 21V17M8 9H14L16 17H6Z" fill="#ffd66b"/><path d="M19 21V16H24V21Z" fill="#7ab08a"/>'),
 cabinet:line('<path d="M5 9H25V25H5Z" fill="#c08a52"/><path d="M5 14.500H25M5 20H25M14 12H16M14 17.300H16M14 22.500H16"/><path d="M12 9V5H18V9Z" fill="#ef8b9a"/>'),
 furniture:line('<path d="M7 16V10Q7 7 10 7H20Q23 7 23 10V16" fill="#f0a23a"/><path d="M3 15Q3 12.5 5.5 12.500T8 15V17H22V15Q22 12.5 24.5 12.500T27 15V23H3Z" fill="#f7bd62"/><path d="M6 23V26M24 23V26"/>')
}

export function roomEditor(hud:HTMLElement,reset:()=>void,preview:(d:RoomDesign,selected?:number)=>void,
 plan:()=>HousePlan,player:()=>{x:number,z:number},owned:()=>number[],inventory?:()=>Settlement,saveInventory?:()=>boolean,inventoryLocked=()=>false){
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
 panel.innerHTML=`<section class="headline"><div><h2 id="roomTitle"></h2><p>가구는 프로필에, 벽지와 소품은 이 기기에 저장돼요</p></div>
  <select data-theme aria-label="방 테마"><option value="">테마 선택</option></select>
  <button id="resetRoomDecor">처음 모습</button></section>
  <nav aria-label="꾸밀 곳"></nav><div class="page"><div class="samples" role="group"></div>
  <div class="arrange" hidden>
   <div class="themes" role="group" aria-label="가구 종류"></div>
   <div class="pieceShelf"></div>
   <div class="moves">
    <button data-move="ArrowLeft" aria-label="왼쪽">←</button><button data-move="ArrowUp" aria-label="뒤로">↑</button>
    <button data-move="ArrowDown" aria-label="앞으로">↓</button><button data-move="ArrowRight" aria-label="오른쪽">→</button>
    <button data-move="rotate">회전</button><button data-move="store">보관</button>
   </div>
   <select data-desk aria-label="책상 위 소품" hidden></select><output aria-live="polite"></output>
  </div></div>
  <section class="confirm"><button id="cancelRoomDecor">취소</button><button id="saveRoomDecor">저장하기</button></section>`
 document.body.append(panel)
 // A little name bubble over whichever piece the hand is on.
 const bubble=document.createElement('div');bubble.id='pieceName';bubble.hidden=true;bubble.setAttribute('aria-hidden','true');panel.append(bubble)
 function name(button?:HTMLElement|null){
  bubble.hidden=true
  if(!button?.title)return
  const r=button.getBoundingClientRect()
  bubble.textContent=button.title;bubble.hidden=false
  const half=bubble.offsetWidth/2+6
  bubble.style.left=Math.max(half,Math.min(innerWidth-half,r.left+r.width/2))+'px';bubble.style.top=Math.max(44,r.top-6)+'px'
 }
 let kind=-1
 const nav=panel.querySelector('nav')!,samples=panel.querySelector<HTMLElement>('.samples')!
 let seat=0,house=0,part:keyof RoomDecor='wall',saved:RoomDesign=roomDefaults(0),draft={...saved}
 let timer=0,selected=-1,basePieces=''
 const pane=panel.querySelector<HTMLElement>('.arrange')!,shelf=panel.querySelector<HTMLElement>('.pieceShelf')!
 const theme=panel.querySelector<HTMLSelectElement>('[data-theme]')!,desk=panel.querySelector<HTMLSelectElement>('[data-desk]')!
 for(const event of ['pointerover','focusin'] as const)shelf.addEventListener(event,e=>name((e.target as Element).closest('button')))
 for(const event of ['pointerleave','focusout','scroll'] as const)shelf.addEventListener(event,()=>name())
 panel.querySelector('.page')!.addEventListener('scroll',()=>name())
 const kinds=panel.querySelector<HTMLElement>('.themes')!
 for(const [i,label] of ['전체',...furnitureThemes.map(t=>t.name)].entries()){
  const b=document.createElement('button');b.type='button';b.textContent=label
  b.onclick=()=>{kind=i-1;sync()}
  kinds.append(b)
 }
 const status=panel.querySelector('output')!,arrange=document.createElement('button')
 const moves=panel.querySelectorAll<HTMLButtonElement>('[data-move]')
 const pieces=()=>draft.pieces??[]
 const available=()=>pieces().find(p=>pieceKey(pieces(),p)===selected)
 const layoutKey=()=>house+'.'+plan().room
 const free=(i:number)=>Math.max(0,(inventory?availableFurniture(inventory(),layoutKey(),i):owned().filter(n=>n===i).length)-pieces().filter(p=>p.index===i).length)
 roomThemes.forEach(({name},i)=>theme.add(new Option(name,String(i))))
 theme.onchange=()=>{
  if(!theme.value)return
  draft=roomTheme(draft,Number(theme.value))
  theme.value=''
  roomSound();sync()
 }
 deskItems.forEach((name,i)=>desk.add(new Option('책상 위 · '+name,String(i))))
 desk.onchange=()=>{draft={...draft,desk:Number(desk.value)};roomSound();sync()}
 function pick(i:number){
  if(free(i)>0){
   const item=firstSpace(plan(),pieces(),i,player())
   if(!item){status.textContent='공간이 부족해요. 다른 가구를 먼저 보관해 주세요.';return}
   draft={...draft,pieces:[...pieces(),item]}
   selected=pieceKey(pieces(),item);roomSound();sync()
  }else{status.textContent='가구점에서 같은 가구를 추가 구매해 주세요.'}
 }
 function move(direction:string){
  const p=available()
  if(!p)return
  const others=pieces().filter(q=>q!==p)
  if(direction==='store'){
   draft={...draft,pieces:others};selected=-1
   roomSound([784,520]);sync()
   return
  }
  const dx=direction==='ArrowLeft'?-.5:direction==='ArrowRight'?.5:0
  const dz=direction==='ArrowUp'?-.5:direction==='ArrowDown'?.5:0
  const rotate=direction==='rotate'
  let next:RoomPiece={...p,turn:(p.turn+(rotate?1:0))%4}
  for(let n=0;n<(rotate?1:plan().width*2);n++){
   next={...next,x:next.x+dx,z:next.z+dz}
   if(canPlace(plan(),others,next,player())){
    draft={...draft,pieces:pieces().map(q=>q===p?next:q)}
    roomSound([rotate?784:520]);sync()
    return
   }
  }
  status.textContent='거기는 길이 막혀요. 다른 방향을 골라 주세요.'
 }
 for(const b of moves)b.onclick=()=>move(b.dataset.move!)
 panel.onkeydown=e=>{
  if(pane.hidden||e.target instanceof HTMLSelectElement||!e.code.startsWith('Arrow'))return
  e.preventDefault();e.stopPropagation()
  move(e.code)
 }
 function tab(on:boolean){
  pane.hidden=!on;samples.hidden=on;theme.hidden=on
  panel.classList.toggle('arranging',on)
  if(on)for(const b of nav.querySelectorAll('button'))b.setAttribute('aria-pressed','false')
  arrange.setAttribute('aria-pressed',String(on))
  selected=-1;name()
  sync()
 }
 function sync(){
  for(const b of samples.querySelectorAll('button'))b.setAttribute('aria-pressed',String(Number(b.dataset.choice)===draft[part]))
  if(!pane.hidden){
   name();shelf.replaceChildren()
   for(const [i,b] of [...kinds.children].entries())b.setAttribute('aria-pressed',String(i-1===kind))
   const range=furnitureThemes[kind],shown=(i:number)=>!range||i>=range.from&&i<range.to
   const group=(title:string,key:string)=>{
    const h=document.createElement('h3'),list=document.createElement('div')
    h.textContent=title;list.className='pieceGroup';list.dataset.shelf=key
    list.setAttribute('role','group');list.setAttribute('aria-label',title)
    shelf.append(h,list)
    return list
   }
   const stored=group('보관 중인 가구','stored')
   const stock=shelfInventory(owned(),free).filter(row=>shown(row.index))
   for(const {index:i,count} of stock){
    const b=document.createElement('button')
    b.dataset.piece=String(i);b.innerHTML=furniturePhoto(i)+'<em>'+count+'</em>';b.title=furnishings[i]!.name;b.setAttribute('aria-label',b.title+' · 보관 '+count+'개')
    b.onclick=()=>pick(i);stored.append(b)
   }
   if(!stock.length){
    const text=document.createElement('p');text.textContent=range?range.name+' 가구가 없어요. 마을 가구점에 들러 보세요.':'보관 중인 가구가 없어요. 마을 가구점에서 살 수 있어요.'
    stored.append(text)
   }
   const placed=group('배치된 가구','placed')
   for(const p of pieces().filter(p=>shown(p.index))){
    const k=pieceKey(pieces(),p),b=document.createElement('button')
    b.dataset.placed=String(k);b.innerHTML=furniturePhoto(p.index);b.title=furnishings[p.index]!.name;b.setAttribute('aria-label',b.title+' '+(Math.floor(k/furnishings.length)+1)+'번 고르기')
    b.setAttribute('aria-pressed',String(k===selected));b.onclick=()=>{selected=k;sync()};placed.append(b)
   }
   for(const b of moves)b.disabled=!available()
   desk.hidden=available()?.index!==6
   desk.value=String(draft.desk??1)
   status.textContent=selected<0?(owned().length?'가구를 골라 놓아 보세요.':'마을 가구점에서 산 가구가 여기에 보여요.'):
    furnishings[selected%furnishings.length]!.name+' · 방향키로 옮기거나 회전할 수 있어요.'
  }
  preview(draft,selected)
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
  b.innerHTML=partIcons[key]+labels[key]
  b.onclick=()=>{if(!pane.hidden)tab(false);choose(key)}
  nav.append(b)
 }
 arrange.dataset.part='furniture'
 arrange.innerHTML=partIcons.furniture+'가구'
 arrange.onclick=()=>{if(pane.hidden)tab(true)}
 nav.append(arrange)
 function enter(active:number,id:number){
  seat=active;house=id
  const state=inventory?.()
  if(state&&!inventoryLocked()&&migrateFurniture(state,seat))saveInventory?.()
  saved=book.read(seat,house,plan(),owned())
  if(state?.furnitureRooms)saved={...saved,pieces:roomPieces(state.furnitureRooms[layoutKey()],plan(),owned())}
  for(const b of nav.querySelectorAll('button'))b.hidden=!!plan().room&&['quilt','bedside','cabinet'].includes(b.dataset.part!)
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
  reset()
  const state=inventory?.()
  if(state&&inventoryLocked()){open.textContent='저장 상태를 확인해 주세요';return}
  if(state&&migrateFurniture(state,seat))saveInventory?.()
  if(state?.furnitureRooms)saved={...saved,pieces:roomPieces(state.furnitureRooms[layoutKey()],plan(),owned())}
  basePieces=JSON.stringify(state?.furnitureRooms?.[layoutKey()]??[])
  draft={...saved}
  tab(false);choose(key)
  hud.classList.add('decorating')
  panel.showModal()
  nav.querySelector<HTMLButtonElement>('[data-part='+key+']')!.focus()
 }
 open.onclick=()=>show('wall')
 panel.oncancel=e=>{e.preventDefault();close()}
 panel.querySelector<HTMLButtonElement>('#cancelRoomDecor')!.onclick=close
 panel.querySelector<HTMLButtonElement>('#resetRoomDecor')!.onclick=()=>{draft={...roomDecor(null,house,seatRole(seat)>=2,plan().room),pieces:[],desk:1};selected=-1;sync()}
 panel.querySelector<HTMLButtonElement>('#saveRoomDecor')!.onclick=()=>{
  const state=inventory?.()
  if(state&&(inventoryLocked()||basePieces!==JSON.stringify(state.furnitureRooms?.[layoutKey()]??[])||!storeFurniture(state,layoutKey(),pieces()))){close();open.textContent='저장 상태 또는 배치가 바뀌었어요. 다시 열어 주세요.';return}
  saved={...draft}
  const profileOk=state?saveInventory?.()??false:true
  const ok=book.save(seat,house,saved,plan().room)&&profileOk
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
