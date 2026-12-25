import {css} from './avatar-picker/style.ts'
import * as T from 'three'
import {friend} from './friends.ts'
import {guestStyle} from './guest-style.ts'
import {applyAvatar} from './player-avatar.ts'
import {seatNames,seatRole} from './island-storage.ts'
import {daylight,contactShade} from './daylight.ts'
import {previewStage,type PreviewMount} from './preview-stage.ts'
import {avatarRoster} from './avatar-roster.ts'
export {avatarRoster} from './avatar-roster.ts'
type Seat=0|1
const icon=`<svg viewBox="0 0 40 40" width="34" height="34" aria-hidden="true" fill="#ffdfa9" stroke="#553b34" stroke-width="1.8" stroke-linejoin="round">
 <path fill="#fff9dc" d="M9 5Q17 2 32 5Q37 6 37 13L35 30Q34 36 28 36H10Q4 36 4 30V13Q4 7 9 5Z"/>
 <path fill="#54bbab" d="M12 36Q12 28 21 28T30 36Z"/><path d="M10 18C6 16 6 24 11 23Q12 29 21 29T31 22C36 22 35 16 31 17Q31 9 21 9T10 18Z"/>
 <path fill="#945334" d="M10 18Q6 11 15 9Q25 4 31 13L32 18Q25 18 22 13L19 17L17 14Q15 17 10 18Z"/>
 <path d="M15 20V22M26 20V22M19 24Q21 26 23 24" stroke-linecap="round" fill="none"/>
 <path fill="#ffce42" d="M6 2L8 6L13 8L8 10L6 15L4 10L0 8L4 6Z"/></svg>`



// A single off-player scene supplies both the portraits and the turnable preview.
function mirror(host:HTMLElement){
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.05,18)
 const actors=new Map<number,ReturnType<typeof friend>>()
 const portraits=new Map<string,HTMLCanvasElement>()
 let actor:ReturnType<typeof friend>
 // Mobile browsers may refuse another WebGL context. Keep selection usable.
 let stage:PreviewMount
 try{stage=previewStage(464,464,{get:()=>actor.root.rotation.y,set:turn})}
 catch{return}
 daylight(scene,256)
 function draw(owner:Seat,key:string,portrait:boolean){
  const role=seatRole(owner)
  if(actor)actor.root.visible=false
  let next=actors.get(role)
  if(!next){
   next=friend(scene,owner===1)
   if(role===2||role===3)guestStyle(next.root,role)
   contactShade(next.root,1.43)()
   actors.set(role,next)
  }
  actor=next
  actor.root.visible=true
  applyAvatar(actor.root,key)
  actor.animate(.5,0,false)
  const focus=portrait?1.31:1.115
  camera.position.set(0,focus+1.1,6)
  camera.lookAt(0,focus,0)
  camera.zoom=1/(portrait?1.06:1.33)
  camera.updateProjectionMatrix()
  turn(portrait?0:-.16)
 }
 function turn(yaw:number){
  actor.root.rotation.y=yaw
  stage.render(scene,camera)
 }
 function portrait(owner:Seat,key:string){
  const id=seatRole(owner)+'-'+key
  let img=portraits.get(id)
  if(!img){
   draw(owner,key,true)
   img=stage.snapshot(164)
   portraits.set(id,img)
  }
  return img
 }
 return {portrait,show:(owner:Seat,key:string)=>{stage.mount(host,'prepend');draw(owner,key,false)},rotate:()=>turn(actor.root.rotation.y+Math.PI/2)}
}

export function avatarPicker(get:()=>string,set:(key:string)=>void,reset:()=>void,seat:()=>Seat){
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
 <div class="bar"><p>이 기기에 선택을 저장해요.<br>계정과 가방, 집은 그대로예요.</p><button data-choose-avatar>선택 적용</button></div>`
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
  view?.show(owner,key)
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
   b.prepend(view.portrait(owner,choices[i]!.key))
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
