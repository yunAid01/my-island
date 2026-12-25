import {worldNames} from "./island-storage.ts"
import type {Pose} from '../world/pair.ts'
import {travelDestination} from '../world/travel-companion.ts'
import {ids,names} from '../world/terrain.ts'
import type {connect} from './live.ts'

const players=worldNames
const css=`
#crewPanel::backdrop{background:#162e3a85}
#crewPanel{color:#413731;background:#fff8e7;border:none;border-radius:26px;padding:20px;width:min(500px,95vw);max-width:none;max-height:min(94dvh,760px);overflow:auto;overscroll-behavior:contain;box-shadow:0 16px 44px #0c25314a}
#crewPanel .bar,#crewPanel article,#crewPanel .ticket{display:flex;gap:12px;align-items:center}
#crewPanel h2{margin:0;font-size:22px;letter-spacing:-.04em;color:#17554b}
#crewPanel .bar{justify-content:space-between;margin-bottom:14px}
#crewPanel section{display:grid;gap:8px}
#crewPanel article{padding:10px 12px;border-radius:17px;background:#fffdf4;border:1px solid #e5d9c0}
#crewPanel article>div{flex:1;min-width:0}
#crewPanel article strong{font-size:16px}
#crewPanel article span{display:block;color:#756a59;font-size:13px;margin-top:3px}
#crewPanel article.online span{color:#166657}
#crewPanel i{position:relative;flex:none;width:41px;height:41px;border-radius:50%;background:#b6d9f8;color:#28547e;font:900 18px/41px system-ui;text-align:center}
#crewPanel article:nth-child(2) i{background:#ffd1df;color:#994062}
#crewPanel article:nth-child(3) i{background:#bce9de;color:#135d63}
#crewPanel article:nth-child(4) i{background:#ffd59f;color:#8e4a28}
#crewPanel i::after{content:'';position:absolute;bottom:0;right:0;border:2px solid #fffdf4;border-radius:50%;background:#aaa9a4;width:9px;height:9px}
#crewPanel .online i::after{background:#1bac78}
#crewPanel button{font-size:14px;background:#eae0c6;box-shadow:none;border-radius:14px;white-space:nowrap;padding:10px 15px;min-height:41px}
#crewPanel .follow,#crewPanel .ticket button{background:#136c5d;color:#fffdf6}
#crewPanel .invite{width:100%;margin-top:12px;background:#ffdfa9;color:#713c24}
#crewPanel button:disabled{opacity:.55}
#crewPanel p,#crewPanel output{display:block;font-size:13px;line-height:1.55;word-break:keep-all;margin:12px 0 0;color:#756146}
#crewPanel output{color:#8c3f28}
#crewPanel output:empty{display:none}
#crewPanel .ticket{gap:6px;margin-top:8px}
#crewPanel .ticket input{flex:1;min-width:0;width:0;margin:0;background:white;border:1px solid #c3d9cc;border-radius:13px;text-align:left;padding:10px 12px;font:500 16px/1.3 monospace}
@media(max-width:420px),(max-height:490px){
 #crewPanel{padding:13px;border-radius:21px}
 #crewPanel h2{font-size:19px}
 #crewPanel .bar{margin-bottom:8px}
 #crewPanel section{gap:5px}
 #crewPanel article{padding:8px;gap:8px}
 #crewPanel article strong{font-size:14px}
 #crewPanel article span{font-size:12px}
 #crewPanel button{padding:8px 10px;min-height:39px;font-size:13px}
 #crewPanel i{width:34px;height:34px;font-size:15px;line-height:34px}
 #crewPanel p,#crewPanel output{font-size:12px;margin-top:8px}
}
@media(orientation:landscape) and (max-height:500px) and (min-width:550px){
 #crewPanel{width:min(760px,95vw)}
 #crewPanel section{grid-template-columns:1fr 1fr}
}
`

export async function guestPass(host:number,token:string,request:typeof fetch=fetch){
 if((host!==0&&host!==1)||!token)throw Error('초대 권한이 없어요.')
 const reply=await request('/api/game',{method:'POST',cache:'no-store',redirect:'error',
  headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},
  body:JSON.stringify({op:'invite'}),signal:AbortSignal.timeout(8500)})
 if(!reply.ok)throw Error('손님 암호를 확인할 수 없어요.')
 const pass:unknown=await reply.json()
 if(!pass||typeof pass!=='object'||!('code' in pass)||typeof pass.code!=='string'||
    !pass.code.trim()||pass.code.length>512||/[\n\r]/.test(pass.code))throw Error('유효하지 않은 손님 암호예요.')
 return pass.code
}

function add<K extends keyof HTMLElementTagNameMap>(parent:HTMLElement,tag:K,cls='',label=''){
 const el=document.createElement(tag)
 el.className=cls
 el.textContent=label
 parent.append(el)
 return el
}
function label(node:HTMLElement,value:string){
 if(node.textContent!==value)node.textContent=value
}
function destination(p:Pose){
 if(p.zone==='travel')return travelDestination(p)==='city'?'미래도시':travelDestination(p)==='park'?'꾸버랜드':'이동 중'
 if(p.zone==='room')return '집 안'
 return p.zone==='home'?names[0]:names[ids.indexOf(p.zone)]+' · '+(p.seed+1)+'번'
}

export function crew(live:ReturnType<typeof connect>,role:number,hostToken:string,reset:()=>void,follow:(peer:Pose)=>void,canFollow:(peer:Pose)=>boolean=(p)=>p.zone!=='room'&&p.zone!=='travel'){
 const toggle=document.getElementById('crew')!
 toggle.hidden=false
 toggle.setAttribute('aria-haspopup','dialog')
 toggle.onclick=show
 add(document.head,'style','',css)
 const dialog=add(document.body,'dialog')
 dialog.id='crewPanel'
 dialog.setAttribute('aria-label','함께하는 친구들')
 const head=add(dialog,'div','bar'),title=add(head,'h2')
 add(head,'button','','닫기').onclick=close
 const roster=add(dialog,'section')
 const owner=(role===0||role===1)&&!!hostToken
 let version=0
 const slots=players.map((name,i)=>{
  const row=add(roster,'article')
  add(row,'i','',name[0]).setAttribute('aria-hidden','true')
  const info=add(row,'div')
  add(info,'strong','',name+(role===i?' · 나':''))
  const state=add(info,'span')
  const visit=add(row,'button','follow','따라가기')
  visit.onclick=()=>{
   // Re-read the position in case the player sailed or disconnected since the last frame.
   const peer=live.get(i)
   if(!live.ready()||!peer||!canFollow(peer)){tick();return}
   close()
   follow(peer)
  }
  return {row,state,visit}
 })
 if(owner)add(dialog,'p','','친구에게 게임 주소와 손님 암호만 보내세요. 입장 화면에서 손님 암호를 입력한 뒤 효선이나 혜린을 고르면 돼요. 주인 암호는 공유하지 마세요.')
 const invite=owner?add(dialog,'button','invite','손님 암호 보기'):null
 const note=add(dialog,'output'),ticket=add(dialog,'div','ticket')
 const code=add(ticket,'input')
 code.readOnly=true
 code.autocomplete='off'
 code.setAttribute('aria-label','손님 암호')
 code.onclick=()=>code.select()
 const copy=add(ticket,'button','','암호 복사')
 copy.onclick=async()=>{
  if(!code.value||!dialog.open)return
  const current=version
  try{
   await navigator.clipboard.writeText(code.value)
   if(current===version)copy.textContent='복사 완료'
  }catch{
   if(current!==version)return
   code.focus()
   code.select()
   note.textContent='손님 암호를 선택했어요. 직접 복사해 주세요.'
  }
 }
 function clear(){
  version++
  code.value=''
  copy.textContent='암호 복사'
  ticket.hidden=true
  note.textContent=''
  if(invite){
   invite.textContent='손님 암호 보기'
   invite.disabled=false
  }
 }
 if(invite)invite.onclick=async()=>{
  if(code.value){clear();return}
  const current=++version
  invite.disabled=true
  invite.textContent='확인 중…'
  note.textContent=''
  try{
   const pass=await guestPass(role,hostToken)
   if(current!==version||!dialog.open)return
   code.value=pass
   ticket.hidden=false
   invite.textContent='손님 암호 가리기'
   ticket.scrollIntoView({block:'nearest'})
  }catch{
   if(current!==version)return
   clear()
   note.textContent='손님 암호를 확인하지 못했어요. 잠시 후 다시 시도해 주세요.'
  }
  if(current===version)invite.disabled=false
 }
 function tick(){
  const ready=live.ready()
  let count=ready?1:0
  for(let i=0;i<slots.length;i++){
   const mine=i===role
   const peer=ready&&!mine?live.get(i):null
   if(peer)count++
   if(!dialog.open)continue
   const {row,state,visit}=slots[i]!
   const online=mine?ready:!!peer
   if(row.classList.contains('online')!==online)row.classList.toggle('online',online)
   label(state,mine?(ready?'접속 중':'연결 중'):peer?destination(peer):ready?'미접속':'확인 중')
   const hidden=!peer||!canFollow(peer)
   if(visit.hidden!==hidden)visit.hidden=hidden
  }
  label(toggle,'친구 '+count+'/4')
  if(dialog.open)label(title,'함께하는 친구들 '+count+'/4')
 }
 function close(){
  clear()
  dialog.close()
  reset()
 }
 function show(){
  if(dialog.open)return
  reset()
  clear()
  dialog.showModal()
  tick()
 }
 dialog.oncancel=e=>{e.preventDefault();close()}
 dialog.onkeydown=e=>e.stopPropagation()
 dialog.onclose=()=>{if(!dialog.open)clear()}
 clear()
 tick()
 return {show,open:()=>dialog.open,tick}
}
