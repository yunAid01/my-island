import * as T from 'three'
import {friend} from './friends.ts'
import {guestStyle} from './guest-style.ts'
import {applyAvatar} from './player-avatar.ts'
import {seatNames,seatRole} from './island-storage.ts'
import {daylight,contactShade} from './daylight.ts'
import {avatars} from '../world/avatar.ts'
import {mainLook,mainRole} from '../world/neighbors.ts'

export function avatarRoster(role:number){
 const choices=avatars.map(id=>({
  id,key:mainRole(id)===role?'default':id,name:mainLook(id).name,
  hint:id==='hyoseon'?'크림색 드레스':'브라운 재킷',
  tint:id==='hyoseon'?'#ffdbea':'#e2f6bc'
 }))
 return role>=2?choices:[{id:'default',key:'default',name:'기본',hint:'기본 캐릭터',tint:'#cfefe8'},...choices]
}
type Seat=0|1
const icon=`<svg viewBox="0 0 40 40" width="34" height="34" aria-hidden="true" fill="#ffdfa9" stroke="#553b34" stroke-width="1.8" stroke-linejoin="round">
 <path fill="#fff9dc" d="M9 5Q17 2 32 5Q37 6 37 13L35 30Q34 36 28 36H10Q4 36 4 30V13Q4 7 9 5Z"/>
 <path fill="#54bbab" d="M12 36Q12 28 21 28T30 36Z"/><path d="M10 18C6 16 6 24 11 23Q12 29 21 29T31 22C36 22 35 16 31 17Q31 9 21 9T10 18Z"/>
 <path fill="#945334" d="M10 18Q6 11 15 9Q25 4 31 13L32 18Q25 18 22 13L19 17L17 14Q15 17 10 18Z"/>
 <path d="M15 20V22M26 20V22M19 24Q21 26 23 24" stroke-linecap="round" fill="none"/>
 <path fill="#ffce42" d="M6 2L8 6L13 8L8 10L6 15L4 10L0 8L4 6Z"/></svg>`

const css=`<style>
#fishBook #openAvatars{display:flex;align-items:center;gap:9px;margin-top:10px;width:100%;padding:7px 14px;background:#f8e7cb;border:1px solid #ead4ae;border-radius:16px;color:#68452f;font-weight:800}
#openAvatars span{margin-left:auto;font-size:13px}
#avatarPicker{padding:18px;width:min(628px,95vw);max-width:95vw;max-height:94dvh;overflow:auto;overscroll-behavior:contain;border:4px solid #fffef4;border-radius:32px;background:#fff8e5;color:#234e48;box-shadow:0 6px #d8c69a,0 23px 66px #12373470;letter-spacing:-.035em;word-break:keep-all}
#avatarPicker::backdrop{background:#10393896;backdrop-filter:blur(3px)}
#avatarPicker button{box-shadow:none;padding:0;min-height:42px;font-weight:800}
#avatarPicker button:focus-visible{outline:3px solid #bf5527;outline-offset:2px}
#avatarPicker .title,#avatarPicker .bar{display:flex;gap:10px;align-items:center;justify-content:space-between}
#avatarPicker h2{margin:0 auto 0 0;font-size:22px}
#avatarPicker [data-close]{width:42px;font-size:25px;background:#efe5cc}
#avatarPicker .body{display:grid;grid-template-columns:43% 1fr;align-items:stretch;margin:14px 0;gap:14px}
#avatarPicker .mirror{display:flex;flex-direction:column;align-items:center;justify-content:center;position:relative;border-radius:23px;overflow:hidden;background:radial-gradient(ellipse at 50% 116%,#fffdf19c 45%,transparent 46%),radial-gradient(#fffa 1.6px,transparent 2px) 0 0/19px 19px,var(--tint);padding:4px 0 12px}
#avatarPicker .mirror canvas{width:100%;max-width:234px;aspect-ratio:1;touch-action:none;cursor:grab}
#avatarPicker .mirror canvas:active{cursor:grabbing}
#avatarPicker [data-turn]{position:absolute;right:8px;top:8px;width:42px;display:grid;place-items:center;background:#fffdf1e6}
#avatarPicker .caption{display:flex;align-items:center;gap:6px;padding:4px 11px;border-radius:20px;background:#fffdf0f5;font-size:13px}
#avatarPicker strong{color:#116456;font-size:16px}
#avatarPicker .roster{display:grid;grid-template-columns:repeat(var(--count),1fr);gap:9px}
#avatarPicker [data-avatar]{min-width:0;background:var(--card);border-radius:19px;font-size:15px;padding:6px 2px;position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px}
#avatarPicker [data-avatar] canvas{width:min(100%,88px);aspect-ratio:1}
#avatarPicker [aria-pressed=true]{box-shadow:inset 0 0 0 3px #116958;background:#f6ffee}
#avatarPicker [aria-pressed=true]::after{content:'✓';position:absolute;right:5px;top:5px;background:#116958;color:white;border-radius:50%;width:21px;line-height:21px;font-size:13px}
#avatarPicker .bar{border-top:2px dashed #d8caa9;padding:14px 2px 0}
#avatarPicker p{font-size:13px;line-height:1.55;margin:0;color:#586257}
#avatarPicker [data-choose-avatar]{flex:none;min-height:48px;padding:9px 21px;border-radius:25px;color:white;background:#106858;box-shadow:0 3px #0c4d45;font-size:16px}
@media(max-width:540px) and (orientation:portrait){
 #avatarPicker{padding:12px;width:min(395px,96vw);border-radius:24px}
 #avatarPicker .body{grid-template-columns:1fr;gap:9px;margin:9px 0}
 #avatarPicker .mirror canvas{width:clamp(120px,30dvh,214px)}
 #avatarPicker .roster{gap:6px}
 #avatarPicker [data-avatar] canvas{width:clamp(44px,10dvh,78px)}
 #avatarPicker .bar{padding-top:10px}
 #avatarPicker [data-choose-avatar]{padding:8px 14px;font-size:15px}
}
@media(max-height:480px) and (orientation:landscape){
 #avatarPicker{padding:8px 12px;border-radius:21px}
 #avatarPicker h2{font-size:18px}
 #avatarPicker .body{margin:5px 0;gap:9px;grid-template-columns:40% 1fr}
 #avatarPicker .bar{padding-top:5px}
 #avatarPicker .mirror{padding:0 0 5px}
 #avatarPicker .mirror canvas{width:min(100%,47dvh)}
 #avatarPicker [data-avatar]{padding:2px;font-size:13px}
 #avatarPicker [data-avatar] canvas{width:min(92%,18dvh)}
 #avatarPicker .caption,#avatarPicker p{font-size:12px}
 #avatarPicker [data-choose-avatar]{min-height:41px;padding:6px 14px}
}
</style>`

// A single off-player scene supplies both the portraits and the turnable preview.
function mirror(host:HTMLElement){
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.05,18)
 // Mobile browsers may refuse another WebGL context. Keep selection usable.
 let renderer:T.WebGLRenderer
 try{renderer=new T.WebGLRenderer({alpha:true,antialias:true})}
 catch{return}
 renderer.setSize(464,464,false)
 daylight(scene,256)
 const canvas=renderer.domElement
 canvas.setAttribute('aria-hidden','true')
 host.prepend(canvas)
 const actors=new Map<number,ReturnType<typeof friend>>()
 const portraits=new Map<string,HTMLCanvasElement>()
 let actor:ReturnType<typeof friend>,drag=-1,start=0,angle=0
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
  renderer.render(scene,camera)
 }
 function portrait(owner:Seat,key:string){
  const id=seatRole(owner)+'-'+key
  let img=portraits.get(id)
  if(!img){
   draw(owner,key,true)
   img=document.createElement('canvas')
   img.width=img.height=164
   img.setAttribute('aria-hidden','true')
   img.getContext('2d')!.drawImage(canvas,0,0,164,164)
   portraits.set(id,img)
  }
  return img
 }
 canvas.onpointerdown=e=>{
  if(drag!==-1)return
  start=e.clientX;angle=actor.root.rotation.y;drag=e.pointerId
  canvas.setPointerCapture(drag)
 }
 canvas.onpointermove=e=>{
  if(drag===e.pointerId)turn(angle+(e.clientX-start)*Math.PI*2/canvas.clientWidth)
 }
 canvas.onlostpointercapture=()=>{drag=-1}
 return {portrait,show:(owner:Seat,key:string)=>draw(owner,key,false),rotate:()=>turn(actor.root.rotation.y+Math.PI/2)}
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
 roster.style.setProperty('--count',String(choices.length))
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
  roster.style.setProperty('--count',String(choices.length))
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
