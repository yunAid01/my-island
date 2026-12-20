import {fish,release,restore} from '../world/fishing.ts'
import {ids,names} from '../world/terrain.ts'

export function journal(active:()=>number,reset:()=>void){
 const key=(i:number)=>'kkuik.fishing.v1.'+(i?'park':'yun')
 const books=[0,1].map(i=>{
  try{return restore(localStorage.getItem(key(i)))}
  catch{return restore(null)}
 })
 const book=()=>books[active()]!
 const modal=document.createElement('dialog')
 modal.id='fishBook'
 document.body.append(modal)
 let temporary=false
 function save(){
  try{localStorage.setItem(key(active()),JSON.stringify(book()));temporary=false}
  catch{temporary=true}
  return !temporary
 }
 function show(guide=false){
  reset()
  const user=active()?'박꾸익':'윤꾸익'
  const owned=Object.values(book()).reduce((n,e)=>n+e.count,0)
  const seen=Object.keys(book()).length
  modal.innerHTML=`<div><b>${user}의 바다 노트</b><button aria-label="닫기">×</button></div>
   <nav><button aria-pressed="${!guide}">가방 · ${owned}마리</button><button aria-pressed="${guide}">도감 · ${seen} / ${fish.length}</button></nav>
   <small>${temporary?'저장할 수 없어 이번 접속 동안만 보관돼요.':'이 브라우저에 저장 · 한국 시간 기준 낮 06–18시'}</small>
   <section></section>`
  modal.querySelector('button')!.onclick=()=>modal.close()
  modal.querySelectorAll('nav button').forEach((button,i)=>button.addEventListener('click',()=>show(i===1)))
  const grid=modal.querySelector('section')!
  for(const f of fish){
   const item=book()[f.name]
   if(!guide&&!item?.count)continue
   const card=document.createElement('article')
   const color=item?'#'+f.color.toString(16).padStart(6,'0'):'#c9d4ca'
   const period=f.period==='day'?'낮':f.period==='night'?'밤':'희귀 · 종일'
   card.innerHTML=`<small>${names[ids.indexOf(f.region)]} · ${period}</small>
    <svg width="62" height="38" viewBox="0 0 80 48" aria-hidden="true">
     <path fill="${color}" d="M5 24Q13 11 26 10L37 2L46 10Q55 13 60 21L74 10Q69 24 74 38L60 27Q32 53 5 24Z"/>
     <path d="M27 14Q35 24 27 32M37 15Q46 24 37 32" stroke="#fff8" fill="none" stroke-width="4"/>
     <circle fill="#303944" cx="17" cy="21" r="3"/></svg>
    <strong>${item?f.name:'미발견'}</strong>
    <small>${item?guide?'누적 '+item.total+'마리 · 최고 '+item.best+'cm':'보유 '+item.count+'마리':'부두 끝에서 낚아 봐요'}</small>`
   if(!guide){
    const button=document.createElement('button')
    button.textContent='한 마리 놓아주기'
    button.onclick=()=>{if(release(book(),f.name))save();show()}
    card.append(button)
   }
   grid.append(card)
  }
  if(!grid.childElementCount)grid.innerHTML='<p>가방이 비었어요. 낚시 버튼으로 부두에 가 볼까요?</p>'
  if(!modal.open)modal.showModal()
 }
 modal.onclose=reset
 return {book,show,save,open:()=>modal.open,close:()=>modal.close()}
}
