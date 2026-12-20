import {fish,donate,release,restore} from '../world/fishing.ts'
import {ids,names} from '../world/terrain.ts'

export function journal(active:()=>number,reset:()=>void,visit:()=>void,inventory:()=>string,profile:import('./profile.ts').Profile|null,equip:(host:HTMLElement)=>void){
 const key=(i:number)=>'kkuik.fishing.v1.'+(i?'park':'yun')
 const books=[0,1].map(i=>{
  if(profile)return i===active()?profile.state.fish:restore(null)
  try{return restore(localStorage.getItem(key(i)))}
  catch{return restore(null)}
 })
 function refresh(i:number){
  try{books[i]=restore(localStorage.getItem(key(i)))}catch{ /* retain the current session */ }
 }
 if(!profile)window.addEventListener('storage',event=>{
  for(const i of [0,1])if(event.key===key(i)){
   refresh(i)
   colors=displayed().map(f=>f.color)
   if(modal.open)show()
  }
 })
 const book=()=>books[active()]!
 const modal=document.createElement('dialog')
 modal.id='fishBook'
 document.body.append(modal)
 const displayed=()=>fish.filter(f=>books.some(b=>b[f.name]?.donated))
 let colors=displayed().map(f=>f.color)
 let temporary=false
 function save(){
  colors=displayed().map(f=>f.color)
  if(profile){temporary=!profile.change();return !temporary}
  try{localStorage.setItem(key(active()),JSON.stringify(book()));temporary=false}
  catch{temporary=true}
  return !temporary
 }
 function show(guide=false,tank=false){
  reset()
  const user=active()?'박꾸익':'윤꾸익'
  const owned=Object.values(book()).reduce((n,e)=>n+e.count,0)
  const exhibits=displayed()
  const seen=Object.keys(book()).length
  modal.innerHTML=`<div><b>${user}의 섬 가방</b><button aria-label="닫기">×</button></div>
   <nav><button aria-pressed="${!guide&&!tank}">가방 · ${owned}마리</button><button aria-pressed="${guide}">도감 · ${seen} / ${fish.length}</button><button aria-pressed="${tank}">수족관 · ${exhibits.length}</button></nav>
   <small>${temporary?'저장할 수 없어 이번 접속 동안만 보관돼요.':profile?'캐릭터별 기록 · 한국 시간 기준 낮 06–18시':'이 브라우저에 저장 · 한국 시간 기준 낮 06–18시'}</small>
   ${!guide&&!tank?'<div class="supplies">'+inventory()+'</div>':''}
   ${guide?'<select id="fishFilter" aria-label="섬별 도감"><option value="">모든 섬</option>'+names.map((n,i)=>'<option value="'+ids[i]+'">'+n+'</option>').join('')+'</select>':''}
   ${tank?'<button id="visitTank">동쪽 집 옆 수족관으로</button>':''}<section></section>`
  modal.querySelector('button')!.onclick=()=>modal.close()
  modal.querySelectorAll('nav button').forEach((button,i)=>button.addEventListener('click',()=>show(i===1,i===2)))
  const go=modal.querySelector<HTMLButtonElement>('#visitTank')
  if(go)go.onclick=()=>{modal.close();visit()}
  const host=modal.querySelector<HTMLElement>('.supplies')
  if(host)equip(host)
  const grid=modal.querySelector('section')!
  for(const f of fish){
   const item=book()[f.name]
   if(tank?!exhibits.includes(f):!guide&&!item?.count)continue
   const card=document.createElement('article')
   card.dataset.region=f.region
   const color=item||tank?'#'+f.color.toString(16).padStart(6,'0'):'#c9d4ca'
   const period=f.period==='day'?'낮':f.period==='night'?'밤':'희귀 · 종일'
   card.innerHTML=`<small>${names[ids.indexOf(f.region)]} · ${period}</small>
    <svg width="62" height="38" viewBox="0 0 80 48" aria-hidden="true">
     <path fill="${color}" d="M5 24Q13 11 26 10L37 2L46 10Q55 13 60 21L74 10Q69 24 74 38L60 27Q32 53 5 24Z"/>
     <path d="M27 14Q35 24 27 32M37 15Q46 24 37 32" stroke="#fff8" fill="none" stroke-width="4"/>
     <circle fill="#303944" cx="17" cy="21" r="3"/></svg>
    <strong>${item||tank?f.name:'미발견'}</strong>
    <small>${tank?(books[0]![f.name]?.donated?'윤꾸익':'박꾸익')+' 기증':item?guide?'누적 '+item.total+'마리 · 최고 '+item.best+'cm':'보유 '+item.count+'마리':'물가에서 낚아 봐요'}</small>`
   if(!guide&&!tank){
    const gift=document.createElement('button')
    const given=exhibits.includes(f)
    gift.textContent=given?'기증 완료':'수족관 기증'
    gift.disabled=given
    gift.onclick=()=>{if(donate(book(),f.name))save();show(false,true)}
    card.append(gift)
    const button=document.createElement('button')
    button.textContent='한 마리 놓아주기'
    button.onclick=()=>{if(release(book(),f.name))save();show()}
    card.append(button)
   }
   grid.append(card)
  }
  const filter=modal.querySelector<HTMLSelectElement>('#fishFilter')
  if(filter)filter.onchange=()=>{
   for(const card of Array.from(grid.querySelectorAll('article')))
    card.hidden=!!filter.value&&card.dataset.region!==filter.value
   grid.scrollTop=0
  }
  if(!grid.childElementCount)grid.innerHTML=tank?'<p>가방에서 한 마리를 기증하면 수조에 함께 살아요.</p>':'<p>가방이 비었어요. 낚시터로 가 볼까요?</p>'
  if(!modal.open)modal.showModal()
 }
 modal.onclose=reset
 return {book,show,colors:()=>colors,save,open:()=>modal.open,close:()=>modal.close()}
}
