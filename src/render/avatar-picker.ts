import {css} from './avatar-picker/style.ts'
import {menuPhoto} from './menu-photo.ts'
import {seatNames,seatRole} from './island-storage.ts'
import {avatarRoster} from './avatar-roster.ts'
import {mirror,type Seat} from './avatar-picker/mirror.ts'
export {avatarRoster} from './avatar-roster.ts'
const icon=menuPhoto('face')

export function avatarPicker(get:()=>string,set:(key:string)=>void,reset:()=>void,seat:()=>Seat,look:(seat:number,key:string)=>string|undefined){
 const panel=document.createElement('dialog')
 panel.id='avatarPicker'
 panel.setAttribute('aria-labelledby','avatarTitle')
 panel.innerHTML=css+`<div class="title">${icon}<h2 id="avatarTitle">캐릭터 선택</h2><button data-close aria-label="닫기">×</button></div>
 <div class="body">
  <div class="mirror">
   <button data-turn aria-label="캐릭터 돌려 보기"><svg width="27" height="27" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 11C-2 14 0 23 16 23S34 14 22 11M6 8L11 11L7 16"/><path d="M16 6V17" stroke-dasharray="2 4"/></svg></button>
   <div class="caption" aria-live="polite"><strong></strong><span></span></div>
  </div>
  <div class="roster" role="group" aria-label="플레이할 캐릭터"></div>
 </div>
 <div class="bar"><p>이 기기에 선택을 저장해요.<br>머리 모양은 미래도시 이발소에서 바꿔요.</p><button data-choose-avatar>선택 적용</button></div>`
 document.body.append(panel)
 const roster=panel.querySelector<HTMLElement>('.roster')!,stage=panel.querySelector<HTMLElement>('.mirror')!
 const title=stage.querySelector('strong')!,detail=stage.querySelector('span')!
 let view:ReturnType<typeof mirror>|undefined
 let selected=0,owner:Seat=0
 let choices=avatarRoster(seatRole(seat()))
 // Four faces make two rows beside the mirror and one row under it.
 const columns=()=>{const n=choices.length;roster.style.setProperty('--count',String(n));roster.style.setProperty('--wide',String(n>3?2:n))}
 columns()
 const index=()=>{const key=get();return Math.max(0,choices.findIndex(choice=>choice.key===key))}
 const label=(i:number)=>choices[i]!.id==='default'?seatNames()[seat()]:choices[i]!.name
 function select(i:number){
  selected=i
  const {key,hint,tint}=choices[i]!
  stage.style.setProperty('--tint',tint)
  title.textContent=label(i)
  detail.textContent=hint
  cards.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===i)))
  view?.show(owner,look(owner,key))
 }
 let cards:HTMLButtonElement[]=[]
 function rosterFor(role:number){
  choices=avatarRoster(role)
  columns()
  roster.replaceChildren()
  cards=choices.map(({id,name,tint},i)=>{
  const card=document.createElement('button')
  card.dataset.avatar=id
  card.style.setProperty('--card',tint)
  card.textContent=name
  card.onclick=()=>select(i)
  roster.append(card)
  return card
  })
 }
 const rotate=panel.querySelector<HTMLButtonElement>('[data-turn]')!
 rotate.onclick=()=>view?.rotate()
 panel.querySelector<HTMLButtonElement>('[data-close]')!.onclick=()=>panel.close()
 panel.querySelector<HTMLButtonElement>('[data-choose-avatar]')!.onclick=()=>{
  if(owner===seat())set(choices[selected]!.key)
  panel.close()
 }
 panel.onclose=reset
 function show(){
  if(panel.open)return
  reset()
  owner=seat()
  rosterFor(seatRole(owner))
  view??=mirror(stage)
  rotate.hidden=!view
  cards.forEach((b,i)=>{
   if(!view)return
   b.querySelector('canvas')?.remove()
   b.prepend(view.portrait(owner,look(owner,choices[i]!.key)))
  })
  select(index())
  panel.showModal()
  panel.scrollTop=0
  cards[selected]!.focus({preventScroll:true})
 }
 function button(host:HTMLElement){
  choices=avatarRoster(seatRole(seat()))
  const entry=document.createElement('button')
  entry.id='openAvatars'
  const current=index()
  entry.innerHTML=icon+'캐릭터 선택<span>'+label(current)+' ›</span>'
  entry.onclick=()=>{host.closest('dialog')?.close();show()}
  host.append(entry)
 }
 return {button,opened:()=>panel.open,show}
}
