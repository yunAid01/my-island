import {localTankJournal} from '../../../world/local-home-tank.ts'
import {islandStorage,seatNames} from '../../island-storage.ts'
import {fishStudyRoom} from './fish-study-room.ts'
import {fishPrints,printStyle} from './fish-prints.ts'
import {aquariumView} from '../aquarium/aquarium-view.ts'
import {aquariumDesk} from '../aquarium/aquarium-desk.ts'
import {aquariumAccessoryShop,placedAquariumAccessories} from '../aquarium/aquarium-accessory-shop.ts'
import {aquariumName,expandAquarium} from '../../../world/fishing/aquarium/aquarium-project.ts'
import {bagAtlas} from '../../bag-atlas.ts'
import {satchelIcon,tile,storage} from '../../bag-view.ts'
import {catalog,findCatch,toolShortcut,type Page as BookPage} from '../../../world/bag.ts'
import type {Settlement} from '../../../world/settlement.ts'
import {fish,donate,release,restore} from '../../../world/fishing/catalog/fishing.ts'
import {ids,names} from '../../../world/terrain.ts'
import {heldFish,consumeCaughtFish} from '../../../world/fishing/market/fish-market.ts'
import {sellFish} from '../../../world/fishing/market/fish-sale.ts'
import {marketStyle,wildBasket,fishCounter} from '../../market-basket.ts'
import {pocket,pocketStyle} from '../../pocket.ts'
import {harvested} from '../../harvest-events.ts'
import {bugBook,guideLinks} from '../../insect-book.ts'
import {donateBug,insects} from '../../../world/insects.ts'
import {whaleIndex} from '../../whale-collection.ts'

type Page=BookPage|'pets'|'bugs'|'bugHall'
export function journal(active:()=>number,reset:()=>void,visit:()=>void,inventory:()=>Settlement,profile:import('../../profile.ts').Profile|null,equip:(host:HTMLElement)=>void,mirror:(host:HTMLElement)=>void,saveInventory:()=>boolean,findPlant:(kind:'flower'|'mushroom')=>void,findBug:(i:number)=>void,atDesk:()=>boolean,localTankEnabled=false){
 const key=(i:number)=>'kkuik.fishing.v1.'+(i?'park':'yun')
 const pilots=localTankEnabled&&!profile?[0,1].map(i=>localTankJournal(islandStorage,i,key(i))):null
 const tanks:string[][]=[[],[]]
 const readPilot=(i:number)=>{const s=pilots![i]!.read();tanks[i]=s.homeTank;return s.fish}
 const books=[0,1].map(i=>{
  if(profile)return i===active()?profile.state.fish:restore(null)
  try{return pilots?readPilot(i):restore(islandStorage.getItem(key(i)))}
  catch{return restore(null)}
 })
 function refresh(i:number){
  try{books[i]=pilots?readPilot(i):restore(islandStorage.getItem(key(i)))}catch{ /* retain the current session */ }
 }
 if(!profile)window.addEventListener('storage',event=>{
  for(const i of [0,1])if(event.key===key(i)||event.key?.endsWith(pilots?.[i]?.key??'never')){
   refresh(i)
   stock=displayed()
   if(modal.open)show(page)
  }
 })
 const book=()=>books[active()]!
 const modal=document.createElement('dialog')
 modal.id='fishBook'
 const study=fishStudyRoom(modal)
 const prints=fishPrints()
 const ocean=aquariumView(modal,()=>{
  show('tank')
  modal.querySelector<HTMLButtonElement>('#oceanEnter')?.focus()
 },()=>inventory().aquarium??0)
 document.body.append(modal)
 const displayed=()=>fish.filter(f=>books.some(b=>b[f.name]?.donated))
 let stock=displayed()
 let temporary=false
 function save(){
  stock=displayed()
  if(profile){temporary=!profile.change();return !temporary}
  try{const i=active();if(pilots){temporary=!pilots[i]!.save({fish:book(),homeTank:tanks[i]!});return !temporary}islandStorage.setItem(key(i),JSON.stringify(book()));temporary=false}
  catch{temporary=true}
  return !temporary
 }
 function tankTransfer(action:'deposit'|'retrieve',name:string){
  if(!pilots||temporary)return false
  const i=active();refresh(i)
  const next=pilots[i]!.transfer({fish:book(),homeTank:tanks[i]!},action,name)
  if(!next)return false
  books[i]=next.fish;tanks[i]=next.homeTank;stock=displayed();temporary=false;return true
 }
 const personalTank=pilots?{tank:()=>tanks[active()]!,book,transfer:tankTransfer}:undefined
 let page:Page='bag',region='',period='',query='',travelling=false,marketOnly=false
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
  }else if(page==='bag'&&!travelling){
   const id=toolShortcut(e.key,inventory())
   if(id!==undefined){
    e.preventDefault()
    modal.querySelector<HTMLButtonElement>('[data-tool="'+id+'"]')?.click()
   }
  }
 }
 function receipt(note:string){
  const banner=document.createElement('div')
  banner.className='tradeThanks'
  banner.setAttribute('role','status')
  banner.textContent=note
  modal.querySelector('.tradeThanks')?.remove()
  modal.querySelector('nav')!.after(banner)
 }
 function show(next:Page='bag'){
  reset()
  study.close()
  prints.reset()
  modal.classList.remove('oceanView','fishStudy')
  if(next!==page||!modal.open){region='';period='';query=''}
  page=next
  const user=seatNames()[active()]!,stock=inventory()
  const owned=Object.values(book()).reduce((n,e)=>n+e.count,0)
  const exhibits=displayed(),seen=Object.keys(book()).length
  const bugs=page==='bugs'||page==='bugHall'
  const current=page==='bugs'?'guide':page==='bugHall'?'tank':page
  const labels:Partial<Record<Page,string>>={bag:'소지품',pets:'펫 옷장',catch:'물고기 · '+owned,guide:'도감 · '+(bugs?(stock.insects?.total.filter(Boolean).length??0)+'/'+insects.length:seen+'/'+fish.length),tank:'공동 기증 · '+(exhibits.length+(stock.insects?.donated.length??0))}
  if(travelling){delete labels.pets;delete labels.tank}if(marketOnly){delete labels.bag;delete labels.pets;delete labels.guide;delete labels.tank}
  const legend=marketOnly?'오늘 잡은 물고기를 판매해요.':travelling?'착용과 제작, 기증은 본섬에서 할 수 있어요.':page==='pets'?'친구와 옷을 고른 뒤 옆으로 쓸어 돌려 보세요.':temporary?'저장할 수 없어 이번 접속 동안만 보관돼요.':
   bugs?'곤충관 · '+(stock.insects?.donated.length??0)+' / '+insects.length+'종 기증':
   page==='bag'?profile?'캐릭터별 보관 · 도구를 누르면 바로 착용해요.':'이 기기에 보관 · 창고 물건은 둘이 함께 써요.':'아침 6시와 저녁 6시에 물고기가 바뀌어요.'
  modal.innerHTML='<div class="bagTop">'+satchelIcon+'<h2 id="bagOwner">'+(marketOnly?'수산시장':current==='guide'?bugs?'곤충 도감':'물고기 도감':user+'의 가방')+'</h2>'+
   '<div class="miles">'+tile(5)+stock.miles.toLocaleString('ko')+'마일</div><button id="closeBag" aria-label="가방 닫기">×</button></div>'+
   '<nav aria-label="가방 분류">'+Object.entries(labels).map(([id,label])=>'<button data-view="'+id+'" aria-pressed="'+(current===id)+'">'+label+'</button>').join('')+'</nav>'+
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
  const sheet=document.createElement('style')
  sheet.textContent=marketStyle+printStyle+pocketStyle
  modal.append(sheet)
  if(page==='bag'){
   if(!travelling)equip(body)
   body.append(...guideLinks(stock,false,()=>show('bugs'),active()))
   if(!travelling)wildBasket(body,stock,{
    find:kind=>{modal.close();findPlant(kind)},
    locked:()=>!!profile?.locked(),
    commit:(kind,count,note)=>{
     const top=body.scrollTop
     harvested(kind,count)
     temporary=!saveInventory()
     show('bag')
     modal.querySelector<HTMLElement>('.bagBody')!.scrollTop=top
     receipt(note)
    }
   })
   storage(body,stock,!!profile)
   pocket(body,stock,{fish:owned,openFish:()=>show('catch')})
  }
  else if(page==='pets')mirror(body)
  else if(page==='bugs'||page==='bugHall'){
   const hall=page==='bugHall'
   bugBook(body,stock,hall,{
    back:()=>show(hall?'tank':'guide'),
    find:i=>{modal.close();findBug(i)},
    donate:i=>{
     if(profile?.locked()){receipt('저장 상태를 확인해 주세요.');return}
     if(!donateBug(stock,i))return
     temporary=!saveInventory()
     show('bugHall')
     receipt(insects[i]!.name+' 기증 완료! 곤충원에서 지내게 됐어요.')
    }
   },travelling)
  }
  else renderFish(body,page)
  if(!modal.open)modal.showModal()
 }
 function addFish(name:string){
  if(profile?.locked()){receipt('저장 상태를 확인해 주세요.');return}
  if(books.some(b=>b[name]?.donated)||!donate(book(),name))return
  const saved=save()
  show('tank')
  receipt(name+' 한 마리를 수족관에 넣었어요!'+(saved?'':' · 저장 실패'))
 }
 function expand(level:number){
  if(profile?.locked()){receipt('저장 상태를 확인해 주세요.');return}
  if(!atDesk()||!expandAquarium(inventory(),level,displayed().length)){
   show('tank');receipt('기증 종수와 자원을 확인해 주세요.');return
  }
  temporary=!saveInventory()
  show('tank')
  receipt(aquariumName(level+1)+' 완공! 바다 터널도 넓어졌어요.'+(temporary?' · 저장 실패':''))
 }
 function renderFish(host:HTMLElement,view:Exclude<BookPage,'bag'>){
  const tank=view==='tank',guide=view==='guide'
  host.innerHTML=(tank?'<button id="oceanEnter" style="display:block;width:100%;margin:0 auto 12px;color:#fffce7;background:linear-gradient(105deg,#104b76,#0d7d87);padding:15px;font-weight:800">바다 터널 관람 · 수족관 꾸미기</button><button id="visitTank">항구 아쿠아리움으로</button>':
   '<div class="catchFilters"><input type="search" id="fishSearch" maxlength="32" autocomplete="off" placeholder="물고기 이름 또는 번호" aria-label="발견한 물고기 이름 또는 도감 번호 검색">'+
    '<select id="fishFilter" aria-label="섬별 도감"><option value="">모든 섬</option>'+
    names.map((name,i)=>'<option value="'+ids[i]+'">'+name+'</option>').join('')+
    '</select><select id="fishPeriod" aria-label="물고기 분류"><option value="">전체</option>'+
    (guide?'<option value="found">발견</option><option value="missing">미발견</option>':'')+
    '<option value="day">낮</option><option value="night">밤</option><option value="rare">희귀</option></select><output></output></div>')+
    '<section class="fishGrid"></section><p class="noCatch" hidden></p>'
  const go=host.querySelector<HTMLButtonElement>('#visitTank')
  if(guide||tank){
   const links=guideLinks(inventory(),tank,()=>show(tank?'bugHall':'bugs'),active())
   if(tank)host.prepend(...links)
   else host.prepend(whaleIndex(inventory(),links))
  }
  if(go){
   go.hidden=atDesk()
   go.onclick=()=>{modal.close();visit()}
  }
  const grid=host.querySelector('section')!,message=host.querySelector<HTMLElement>('.noCatch')!
  if(guide)grid.classList.add('fieldGuide')
  const rows=catalog(book(),books,view)
  if(tank){
   const offer=catalog(book(),books,'catch').filter(row=>row.donor<0)
   host.prepend(aquariumDesk(inventory(),offer,rows.length,atDesk(),addFish,expand,stock.filter(f=>book()[f.name]?.donated).length))
   if(atDesk()&&!profile)host.prepend(aquariumAccessoryShop(active(),inventory(),saveInventory,()=>show('tank')))
  }
  const counter=!travelling&&view==='catch'&&rows.length?fishCounter(host,cart=>{
   if(profile?.locked()){receipt('저장 상태를 확인해 주세요.');return}
   const top=host.scrollTop,home=inventory(),current=book()
   const paid=sellFish(home,current,cart)
   if(!paid){show('catch');receipt('보유 수량을 다시 확인해 주세요.');return}
   // Online profiles store the fish and wallet together. In local mode avoid
   // awarding spendable miles if either of the two old device keys failed.
   const saved=save()
   if(!profile&&(!saved||!saveInventory())){
    home.miles-=paid
    for(const [name,n] of cart)current[name]!.count+=n
    if(saved)save()
    receipt('저장 공간을 확인해 주세요. 판매를 취소했어요.')
    return
   }
   const n=[...cart.values()].reduce((a,b)=>a+b,0)
   harvested('sale',n)
   show('catch')
   modal.querySelector<HTMLElement>('.bagBody')!.scrollTop=top
   receipt('물고기 '+n+'마리 판매 · +'+paid.toLocaleString('ko')+'마일')
  }):undefined
  const enter=host.querySelector<HTMLButtonElement>('#oceanEnter')
  if(enter)enter.onclick=()=>{prints.reset();ocean.display(active(),rows)}
  const cards=rows.map(row=>{
   const {f,index,donor,entry}=row
   const card=document.createElement('article')
   card.dataset.region=f.region
   const when=f.period==='day'?'낮':f.period==='night'?'밤':'희귀 · 종일'
   const title=tank||entry?f.name:'미발견'
   const progress=tank?seatNames()[donor]!+' 기증':!entry?'No. '+String(index+1).padStart(3,'0'):
    guide?'누적 '+entry.total+'마리 · 최고 '+entry.best+'cm':'보유 '+entry.count+'마리'
   card.innerHTML='<small>'+names[ids.indexOf(f.region)]+' · '+when+'</small>'+
    '<strong>'+title+'</strong><small>'+progress+'</small>'
   if(view==='catch'&&!travelling){
    counter?.attach(card,row);if(!marketOnly){
    const gift=document.createElement('button'),free=document.createElement('button')
    gift.disabled=donor>=0
    gift.textContent=gift.disabled?'기증 완료':'수족관 기증'
    gift.onclick=()=>addFish(f.name)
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
    card.append(gift,free)}
   }
   const inspect=document.createElement('button')
   inspect.dataset.study=String(index)
   inspect.textContent=tank||entry?'3D로 살펴보기':'발견 힌트'
   if(guide)inspect.setAttribute('aria-label',title+' '+progress+' '+inspect.textContent)
   inspect.onclick=()=>{
    prints.reset()
    const top=host.scrollTop
    study.open(rows.filter((_,i)=>!cards[i]!.hidden),row,tank,item=>{
     show(view)
     modal.querySelector<HTMLElement>('.bagBody')!.scrollTop=top
     modal.querySelector<HTMLButtonElement>('[data-study="'+item.index+'"]')?.focus()
    },item=>{
     study.close()
     const exhibits=catalog(book(),books,'tank')
     ocean.display(active(),exhibits,Math.max(0,exhibits.findIndex(e=>e.index===item.index)))
    })
   }
   card.append(inspect)
   prints.attach(card,row,tank,()=>inspect.click())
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
   counter?.reset()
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
 modal.onclose=()=>{if(!modal.open){travelling=false;marketOnly=false;study.close();prints.reset();modal.classList.remove('oceanView','fishStudy');reset()}}
 function travelBag(){travelling=true;show('bag')}
 function gallery(...args:Parameters<typeof ocean.draw>){
  if(!modal.open)return false
  if(study.draw(...args)||ocean.draw(...args))return true
  prints.draw(args[0])
  return false
 }
 return {gallery,book,personalTank,show,showMarket:()=>{marketOnly=true;show('catch')},travelBag,held:()=>heldFish(book()),consume:(name:string)=>{if(profile?.locked())return false;if(!profile)refresh(active());return consumeCaughtFish(book(),name,save)},stock:()=>stock,ownStock:()=>stock.filter(f=>book()[f.name]?.donated),accessories:()=>profile?[]:placedAquariumAccessories(active(),inventory()),tour(){show('tank');prints.reset();ocean.display(active(),catalog(book(),books,'tank'))},save,open:()=>modal.open,close:()=>modal.close()}
}
