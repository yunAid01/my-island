import {islandStorage,seatNames} from './island-storage.ts'
import {fishStudy} from './fish-study.ts'
import {aquariumView} from './aquarium-view.ts'
import {bagAtlas} from './bag-atlas.ts'
import {satchelIcon,tile,storage,fishIcon} from './bag-view.ts'
import {catalog,findCatch,toolShortcut,type Page as BookPage} from '../world/bag.ts'
import type {Settlement} from '../world/settlement.ts'
import {fish,donate,release,restore} from '../world/fishing.ts'
import {ids,names} from '../world/terrain.ts'

type Page=BookPage|'pets'
export function journal(active:()=>number,reset:()=>void,visit:()=>void,inventory:()=>Settlement,profile:import('./profile.ts').Profile|null,equip:(host:HTMLElement)=>void,mirror:(host:HTMLElement)=>void){
 const key=(i:number)=>'kkuik.fishing.v1.'+(i?'park':'yun')
 const books=[0,1].map(i=>{
  if(profile)return i===active()?profile.state.fish:restore(null)
  try{return restore(islandStorage.getItem(key(i)))}
  catch{return restore(null)}
 })
 function refresh(i:number){
  try{books[i]=restore(islandStorage.getItem(key(i)))}catch{ /* retain the current session */ }
 }
 if(!profile)window.addEventListener('storage',event=>{
  for(const i of [0,1])if(event.key===key(i)){
   refresh(i)
   stock=displayed()
   if(modal.open)show(page)
  }
 })
 const book=()=>books[active()]!
 const modal=document.createElement('dialog')
 modal.id='fishBook'
 const study=fishStudy(modal)
 const ocean=aquariumView(modal,()=>{
  show('tank')
  modal.querySelector<HTMLButtonElement>('#oceanEnter')?.focus()
 })
 document.body.append(modal)
 const displayed=()=>fish.filter(f=>books.some(b=>b[f.name]?.donated))
 let stock=displayed()
 let temporary=false
 function save(){
  stock=displayed()
  if(profile){temporary=!profile.change();return !temporary}
  try{islandStorage.setItem(key(active()),JSON.stringify(book()));temporary=false}
  catch{temporary=true}
  return !temporary
 }
 let page:Page='bag',region='',period='',query=''
 modal.setAttribute('aria-labelledby','bagOwner')
 modal.style.setProperty('--bag-sprites','url("'+bagAtlas+'")')
 modal.onpointerdown=e=>{
  if(e.target!==modal)return
  const r=modal.getBoundingClientRect()
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close()
 }
 modal.onkeydown=e=>{
  // Keep input in the dialog, including Space, Enter and the game's hotkeys.
  e.stopPropagation()
  if(e.isComposing||e.ctrlKey||e.altKey||e.metaKey||e.repeat)return
  if(study.opened()&&e.code==='Escape'){
   e.preventDefault();modal.querySelector<HTMLButtonElement>('#studyBack')?.click();return
  }
  if(ocean.opened()&&e.code==='Escape'){
   e.preventDefault()
   modal.querySelector<HTMLButtonElement>('#oceanExit')?.click()
   return
  }
  if(e.target instanceof HTMLInputElement){
   if(e.code!=='Escape')return
   if(e.target.value){
    e.preventDefault()
    e.target.value=''
    e.target.dispatchEvent(new Event('input'))
    return
   }
  }
  if(e.code==='Escape'||e.code==='KeyB'){
   e.preventDefault()
   modal.close()
  }else if(page==='bag'){
   const id=toolShortcut(e.key,inventory())
   if(id!==undefined){
    e.preventDefault()
    modal.querySelector<HTMLButtonElement>('[data-tool="'+id+'"]')?.click()
   }
  }
 }
 function show(next:Page='bag'){
  reset()
  modal.classList.remove('oceanView','fishStudy')
  if(next!==page||!modal.open){region='';period='';query=''}
  page=next
  const user=seatNames()[active()]!,stock=inventory()
  const owned=Object.values(book()).reduce((n,e)=>n+e.count,0)
  const exhibits=displayed(),seen=Object.keys(book()).length
  const labels:Partial<Record<Page,string>>={bag:'소지품',pets:'펫 옷장',catch:'물고기 · '+owned,guide:'도감 · '+seen+'/'+fish.length,tank:'수족관 · '+exhibits.length}
  const legend=page==='pets'?'친구와 옷을 고른 뒤 옆으로 쓸어 돌려 보세요.':temporary?'저장할 수 없어 이번 접속 동안만 보관돼요.':
   page==='bag'?profile?'캐릭터별 보관 · 도구를 누르면 바로 착용해요.':'이 기기에 보관 · 창고 물건은 둘이 함께 써요.':'한국 시간 기준 · 낮 06–18시 · 밤 18–06시'
  modal.innerHTML='<div class="bagTop">'+satchelIcon+'<h2 id="bagOwner">'+user+'의 섬 가방</h2>'+
   '<div class="miles">'+tile(5)+stock.miles.toLocaleString('ko')+'마일</div><button id="closeBag" aria-label="가방 닫기">×</button></div>'+
   '<nav aria-label="가방 분류">'+Object.entries(labels).map(([id,label])=>'<button data-view="'+id+'" aria-pressed="'+(page===id)+'">'+label+'</button>').join('')+'</nav>'+
   '<div class="bagBody"></div><div class="bagFoot">'+legend+'</div>'
  modal.querySelector<HTMLButtonElement>('#closeBag')!.onclick=()=>modal.close()
  for(const button of modal.querySelectorAll<HTMLButtonElement>('nav button')){
   button.onclick=()=>{
    const view=button.dataset.view as Page
    show(view)
    modal.querySelector<HTMLButtonElement>('[data-view="'+view+'"]')!.focus()
   }
  }
  const body=modal.querySelector<HTMLElement>('.bagBody')!
  if(page==='bag'){equip(body);storage(body,stock,!!profile)}
  else if(page==='pets')mirror(body)
  else renderFish(body,page)
  if(!modal.open)modal.showModal()
 }
 function renderFish(host:HTMLElement,view:Exclude<BookPage,'bag'>){
  const tank=view==='tank',guide=view==='guide'
  host.innerHTML=(tank?'<button id="oceanEnter" style="display:block;width:100%;margin:0 auto 12px;color:#fffce7;background:linear-gradient(105deg,#104b76,#0d7d87);padding:15px;font-weight:800">바다 터널 관람 · 수족관 꾸미기</button><button id="visitTank">동쪽 집 옆 수족관으로</button>':
   '<div class="catchFilters"><input type="search" id="fishSearch" maxlength="32" autocomplete="off" placeholder="물고기 이름 또는 번호" aria-label="발견한 물고기 이름 또는 도감 번호 검색">'+
    '<select id="fishFilter" aria-label="섬별 도감"><option value="">모든 섬</option>'+
    names.map((name,i)=>'<option value="'+ids[i]+'">'+name+'</option>').join('')+
    '</select><select id="fishPeriod" aria-label="물고기 분류"><option value="">전체</option>'+
    (guide?'<option value="found">발견</option><option value="missing">미발견</option>':'')+
    '<option value="day">낮</option><option value="night">밤</option><option value="rare">희귀</option></select><output></output></div>')+
    '<section class="fishGrid"></section><p class="noCatch" hidden></p>'
  const go=host.querySelector<HTMLButtonElement>('#visitTank')
  if(go)go.onclick=()=>{modal.close();visit()}
  const grid=host.querySelector('section')!,message=host.querySelector<HTMLElement>('.noCatch')!
  const rows=catalog(book(),books,view)
  const enter=host.querySelector<HTMLButtonElement>('#oceanEnter')
  if(enter)enter.onclick=()=>ocean.display(active(),rows)
  const cards=rows.map(row=>{
   const {f,index,donor,entry}=row
   const card=document.createElement('article')
   card.dataset.region=f.region
   const when=f.period==='day'?'낮':f.period==='night'?'밤':'희귀 · 종일'
   const title=tank||entry?f.name:'미발견'
   const progress=tank?seatNames()[donor]!+' 기증':!entry?'No. '+String(index+1).padStart(3,'0'):
    guide?'누적 '+entry.total+'마리 · 최고 '+entry.best+'cm':'보유 '+entry.count+'마리'
   card.innerHTML='<small>'+names[ids.indexOf(f.region)]+' · '+when+'</small>'+fishIcon(row,!!entry||tank)+
    '<strong>'+title+'</strong><small>'+progress+'</small>'
   if(view==='catch'){
    const gift=document.createElement('button'),free=document.createElement('button')
    gift.disabled=donor>=0
    gift.textContent=gift.disabled?'기증 완료':'수족관 기증'
    gift.onclick=()=>{
     if(donate(book(),f.name)){
      save();show('tank')
      modal.querySelector<HTMLButtonElement>('#visitTank')?.focus()
     }
    }
    free.textContent='한 마리 놓아주기'
    free.onclick=()=>{
     const box=document.createElement('div')
     box.className='releaseFish'
     box.innerHTML='<strong>한 마리 놓아줄까요?</strong><button>취소</button><button>놓아주기</button>'
     card.append(box);free.hidden=gift.hidden=true
     const cancel=box.querySelector('button')!,confirm=box.querySelector<HTMLButtonElement>('button:last-child')!
     cancel.onclick=()=>{box.remove();free.hidden=gift.hidden=false;free.focus()}
     confirm.onclick=()=>{
      const top=host.scrollTop
      if(release(book(),f.name))save()
      show('catch')
      modal.querySelector<HTMLElement>('.bagBody')!.scrollTop=top
      modal.querySelector<HTMLButtonElement>('[data-view=catch]')!.focus()
     }
     cancel.focus()
    }
    card.append(gift,free)
   }
   const inspect=document.createElement('button')
   inspect.dataset.study=String(index)
   inspect.textContent=tank||entry?'3D로 살펴보기':'발견 힌트'
   inspect.onclick=()=>{
    const top=host.scrollTop
    study.open(rows.filter((_,i)=>!cards[i]!.hidden),row,tank,item=>{
     show(view)
     modal.querySelector<HTMLElement>('.bagBody')!.scrollTop=top
     modal.querySelector<HTMLButtonElement>('[data-study="'+item.index+'"]')?.focus()
    },item=>{
     const exhibits=catalog(book(),books,'tank')
     ocean.display(active(),exhibits,Math.max(0,exhibits.findIndex(e=>e.index===item.index)))
    })
   }
   card.append(inspect)
   grid.append(card)
   return card
  })
  const island=host.querySelector<HTMLSelectElement>('#fishFilter')
  const kind=host.querySelector<HTMLSelectElement>('#fishPeriod')
  const search=host.querySelector<HTMLInputElement>('#fishSearch')
  const total=host.querySelector('output')
  function filter(){
   let count=0
   rows.forEach((row,i)=>{
    const visible=findCatch(row,region,period,query)
    cards[i]!.hidden=!visible
    if(visible)count++
   })
   if(total)total.value=count+'종'
   message.hidden=count>0
   message.textContent=tank?'잡은 물고기를 기증하면 여기서 만날 수 있어요.':
    query.trim()&&guide?'찾는 물고기가 없어요. 미발견 물고기는 도감 번호로 찾아보세요.':
    rows.length?'이 조건에 맞는 물고기가 없어요.':'아직 잡은 물고기가 없어요. 낚시터에서 만나 봐요!'
   host.scrollTop=0
  }
  if(search){
   search.value=query
   search.oninput=()=>{query=search.value;filter()}
  }
  if(island&&kind){
   island.value=region;kind.value=period
   island.onchange=kind.onchange=()=>{region=island.value;period=kind.value;filter()}
  }
  filter()
 }
 modal.onclose=()=>{if(!modal.open){modal.classList.remove('oceanView','fishStudy');reset()}}
 return {gallery:(...args:Parameters<typeof ocean.draw>)=>study.draw(...args)||ocean.draw(...args),book,show,stock:()=>stock,save,open:()=>modal.open,close:()=>modal.close()}
}
