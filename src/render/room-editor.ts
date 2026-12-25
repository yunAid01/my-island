import type {HousePlan} from '../world/house-plan.ts'
import {canPlace,firstSpace,furnishings,pieceKey,roomPieces,type RoomPiece} from '../world/furniture.ts'
import {shelfInventory} from './room-shelf.ts'
import {furniturePhoto} from './prop-photo.ts'
import {roomSound} from './room-sound.ts'
import {deskItems,roomDecor,roomTheme,roomThemes,roomDefaults,roomOptions,roomParts,type RoomDecor} from '../world/room-decor.ts'
import {decorationBook,type RoomDesign} from './room-book.ts'
import type {Settlement} from '../world/settlement.ts'
import {availableFurniture,migrateFurniture,storeFurniture} from './furniture-ledger.ts'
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
#roomDecor :is(.arrange,.samples,select,button)[hidden]{display:none}
#roomDecor select{font:inherit;font-size:13px;background:#f6ebd1;color:#564027;border:none;border-radius:10px;padding:6px}
#roomDecor [data-part=furniture]{grid-column:1/-1;background:#c0eada;color:#185249}
#roomDecor.arranging nav button:not([data-part=furniture]){display:none}
#roomDecor .pieceShelf{display:grid;gap:6px;max-height:190px;overflow-y:auto;overscroll-behavior:contain}
#roomDecor .pieceShelf h3{font-size:12px;margin:2px 0;color:#175851}
#roomDecor .pieceGroup{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:3px}
#roomDecor .pieceGroup p{grid-column:1/-1;margin:2px 0}
#roomDecor .pieceShelf button{font-size:12px;min-height:36px}
#roomDecor .pieceShelf svg{display:block;width:44px;height:44px;margin:0 auto 2px}
#roomDecor .pieceShelf button[aria-pressed=true]{background:#206657;color:white}
#roomDecor .moves{display:flex;gap:4px;margin:6px 0}
#roomDecor .moves button{flex:1}
#roomDecor .moves button:last-child{color:#872b27}
#roomDecor output{display:block;font-size:12px;margin:5px 0;color:#175851}
#roomDecor .confirm{position:sticky;bottom:0;background:#fff9e9;padding-top:5px}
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
 panel.innerHTML=`<section><div><h2 id="roomTitle"></h2><p>가구 배치는 프로필에, 방 테마는 이 기기에 저장돼요</p></div>
  <select data-theme aria-label="방 테마"><option value="">테마 선택</option></select>
  <button id="resetRoomDecor">처음 모습</button></section>
  <nav aria-label="꾸밀 곳"></nav><div class="samples" role="group"></div>
  <div class="arrange" hidden>
   <div class="pieceShelf"></div>
   <p>보관 중인 가구만 배치할 수 있어요. 배치된 가구는 선택하여 회수할 수 있어요.</p>
   <div class="moves">
    <button data-move="ArrowLeft" aria-label="왼쪽">←</button><button data-move="ArrowUp" aria-label="뒤로">↑</button>
    <button data-move="ArrowDown" aria-label="앞으로">↓</button><button data-move="ArrowRight" aria-label="오른쪽">→</button>
    <button data-move="rotate">회전</button><button data-move="store">보관</button>
   </div>
   <select data-desk aria-label="책상 위 소품" hidden></select><output aria-live="polite"></output>
  </div>
  <section class="confirm"><button id="cancelRoomDecor">취소</button><button id="saveRoomDecor">저장하기</button></section>`
 document.body.append(panel)
 const nav=panel.querySelector('nav')!,samples=panel.querySelector<HTMLElement>('.samples')!
 let seat=0,house=0,part:keyof RoomDecor='wall',saved:RoomDesign=roomDefaults(0),draft={...saved}
 let timer=0,selected=-1,basePieces=''
 const pane=panel.querySelector<HTMLElement>('.arrange')!,shelf=panel.querySelector<HTMLElement>('.pieceShelf')!
 const theme=panel.querySelector<HTMLSelectElement>('[data-theme]')!,desk=panel.querySelector<HTMLSelectElement>('[data-desk]')!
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
  arrange.textContent=on?'‹ 벽지와 소품 꾸미기':'가구 배치하기'
  arrange.setAttribute('aria-pressed',String(on))
  selected=-1

  sync()
 }
 function sync(){
  for(const b of samples.querySelectorAll('button'))b.setAttribute('aria-pressed',String(Number(b.dataset.choice)===draft[part]))
  if(!pane.hidden){
   shelf.replaceChildren()
   const group=(title:string,key:string)=>{
    const h=document.createElement('h3'),list=document.createElement('div')
    h.textContent=title;list.className='pieceGroup';list.dataset.shelf=key
    list.setAttribute('role','group');list.setAttribute('aria-label',title)
    shelf.append(h,list)
    return list
   }
   const stored=group('보관 중인 가구','stored')
   const stock=shelfInventory(owned(),free)
   for(const {index:i,count} of stock){
    const b=document.createElement('button')
    b.dataset.piece=String(i);b.innerHTML=furniturePhoto(i);b.append(furnishings[i]!.name+' · 보관 '+count+'개')
    b.onclick=()=>pick(i);stored.append(b)
   }
   if(!stock.length){
    const text=document.createElement('p');text.textContent='보관 중인 가구가 없어요. 추가 배치는 마을 가구점에서 구매해 주세요.'
    stored.append(text)
   }
   const placed=group('배치된 가구','placed')
   for(const p of pieces()){
    const k=pieceKey(pieces(),p),b=document.createElement('button')
    b.dataset.placed=String(k);b.innerHTML=furniturePhoto(p.index);b.append('✓ '+furnishings[p.index]!.name+' #'+(Math.floor(k/furnishings.length)+1))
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
  b.textContent=labels[key]
  b.onclick=()=>choose(key)
  nav.append(b)
 }
 arrange.dataset.part='furniture'
 arrange.onclick=()=>tab(pane.hidden)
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
