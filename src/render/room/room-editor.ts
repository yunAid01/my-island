import type {HousePlan} from '../../world/homes/house-plan.ts'
import {canPlace,firstSpace,furnishings,pieceKey,roomPieces,roomStep,withinRoom,type RoomPiece} from '../../world/furniture/furniture.ts'
import {shelfInventory} from './room-shelf.ts'
import {furniturePhoto} from '../icons/prop-photo.ts'
import {roomSound} from './room-sound.ts'
import {deskItems,roomDecor,roomTheme,roomThemes,roomDefaults,roomOptions,roomParts,type RoomDecor} from '../../world/homes/room-decor.ts'
import {furnitureThemes} from '../../world/homes/theme-furniture.ts'
import {decorationBook,type RoomDesign} from './room-book.ts'
import type {Settlement} from '../../world/land/settlement.ts'
import {availableFurniture,migrateFurniture,storeFurniture} from '../furniture/furniture-ledger.ts'
import {islandStorage,seatNames,seatRole} from '../online/island-storage.ts'
import type {HandView} from './hand.ts'
import {sheet} from './editor-style.ts'
import {migrateOwnerFinishes,ownerRoomDesign,stageOwnerRoom} from './room-sync-pilot.ts'

const labels={wall:'벽지',floor:'바닥',quilt:'이불',rug:'러그',bedside:'선반',cabinet:'서랍장'}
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

const blockedText='벽이나 다른 가구에 닿거나 지나갈 길이 막혀요.'
export function roomEditor(hud:HTMLElement,reset:()=>void,preview:(d:RoomDesign,selected?:number,hold?:'yes'|'no')=>void,
 plan:()=>HousePlan,player:()=>{x:number,z:number},owned:()=>number[],inventory?:()=>Settlement,saveInventory?:()=>boolean,inventoryLocked=()=>false,syncRole?:()=>number,view?:HandView){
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
   <div class="moves"><output aria-live="polite"></output>
    <label class="heading">방향<input data-turn type="range" min="0" max="127" step="1"></label>
    <button data-move="ArrowLeft" aria-label="왼쪽">←</button><button data-move="ArrowUp" aria-label="뒤로">↑</button>
    <button data-move="ArrowDown" aria-label="앞으로">↓</button><button data-move="ArrowRight" aria-label="오른쪽">→</button>
    <button data-move="rotate">회전</button><button data-move="store">보관</button>
   </div>
   <select data-desk aria-label="책상 위 소품" hidden></select>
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
 const canonical=()=>syncRole!==undefined&&syncRole()%2===house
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
 // Carried by a finger or turned by the slider. It is only kept where it fits;
 // anywhere else it goes back when let go.
 function hold(p:RoomPiece,to:RoomPiece,done:boolean){
  const next=withinRoom(plan(),roomStep(to)),ok=canPlace(plan(),pieces().filter(q=>q!==p),next,player()),list=pieces().map(q=>q===p?next:q)
  if(!done){preview({...draft,pieces:list},selected,ok?'yes':'no');status.textContent=ok?'손을 떼면 여기에 놓여요.':blockedText;return}
  if(ok&&(next.x!==p.x||next.z!==p.z||next.turn!==p.turn)){draft={...draft,pieces:list};roomSound([520])}
  sync()
  if(!ok)status.textContent=blockedText
 }
 const heading=panel.querySelector<HTMLInputElement>('[data-turn]')!
 for(const type of ['input','change'] as const)heading.addEventListener(type,()=>{const p=available();if(p)hold(p,{...p,turn:Number(heading.value)/32},type==='change')})
 let hand:Promise<void>|undefined
 function reach(){
  if(view)hand??=import('./hand.ts').then(m=>m.roomHand(panel,view,{pieces:()=>pane.hidden?undefined:pieces(),
   choose(p){selected=p?pieceKey(pieces(),p):-1;sync()},hold})).catch(()=>{hand=undefined})
 }
 for(const b of moves)b.onclick=()=>move(b.dataset.move!)
 panel.onkeydown=e=>{
  if(pane.hidden||e.target instanceof HTMLSelectElement||e.target===heading||!e.code.startsWith('Arrow'))return
  e.preventDefault();e.stopPropagation()
  move(e.code)
 }
 function tab(on:boolean){
  if(on)reach()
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
   heading.parentElement!.hidden=!available();heading.value=String((available()?.turn??0)*32)
   desk.hidden=available()?.index!==6
   desk.value=String(draft.desk??1)
   status.textContent=selected<0?(owned().length?'가구를 고르거나, 방 안의 가구를 끌어 보세요.':'마을 가구점에서 산 가구가 여기에 보여요.'):
    furnishings[selected%furnishings.length]!.name+' · 방에서 끌어 옮기고, 막대로 방향을 돌려요.'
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
  if(state&&!inventoryLocked()){
   const migrated=migrateFurniture(state,seat)
   const finishes=canonical()&&migrateOwnerFinishes(state,syncRole!(),islandStorage)
   if(migrated||finishes)saveInventory?.()
  }
  saved=(canonical()&&state?ownerRoomDesign(state,syncRole!(),plan().room):undefined)??book.read(seat,house,plan(),owned())
  if(state?.furnitureRooms)saved={...saved,pieces:roomPieces(state.furnitureRooms[layoutKey()],plan(),owned())}
  for(const b of nav.querySelectorAll('button'))b.hidden=!!plan().room&&['quilt','bedside','cabinet'].includes(b.dataset.part!)
  preview(saved)
  open.hidden=false
  panel.querySelector('p')!.textContent=canonical()?'가구와 방 꾸미기를 내 프로필에 저장해요.':'가구는 프로필에, 벽지와 소품은 이 기기에 저장돼요'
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
  if(canonical()&&state)saved=ownerRoomDesign(state,syncRole!(),plan().room)??saved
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
  if(state&&(inventoryLocked()||basePieces!==JSON.stringify(state.furnitureRooms?.[layoutKey()]??[])||!(canonical()?stageOwnerRoom(state,syncRole!(),house,plan().room,draft):storeFurniture(state,layoutKey(),pieces())))){close();open.textContent='저장 상태 또는 배치가 바뀌었어요. 다시 열어 주세요.';return}
  saved={...draft}
  const profileOk=state?saveInventory?.()??false:true
  const ok=canonical()?profileOk:book.save(seat,house,saved,plan().room)&&profileOk
  close()
  open.textContent=ok?(canonical()?'서버 저장 확인 중…':'저장했어요'):'이번 접속 동안만 유지돼요'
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
