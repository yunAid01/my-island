import {readAccountRoom} from './account-house-observation.ts'
import type {AccountEntryTicket} from './account-preview-session.ts'
import type {MainPort} from './account-main-port.ts'
import {roomFinishLimits} from '../../world/homes/room-finish-save.js'

type House=NonNullable<ReturnType<typeof readAccountRoom>>
type Join=Parameters<MainPort['join']>
// Local club visit menu: the game interior owns the camera, actor and layout.
// No legacy room write or furniture import. Edits target the owner's ground floor.
export function accountHomeVisits(parent:HTMLElement,t:AccountEntryTicket,capacity:number,room:Join[0],actor:Join[1],free:()=>boolean){
 if(location.hostname!=='127.0.0.1')throw Error('Local only')
 let current:House|undefined,closed=false,busy=false
 const box=document.createElement('section'),toggle=document.createElement('button')
 const neighbor=document.createElement('select'),note=document.createElement('output')
 const kit=parent.querySelector<HTMLElement>('[data-field-kit]')!,field=parent.querySelector<HTMLButtonElement>('.field-toggle')!
 toggle.textContent='우리 집';toggle.style.cssText='position:absolute;left:10px;top:166px;pointer-events:auto;padding:9px;border-radius:12px;background:#fcf2d7'
 box.style.cssText='position:absolute;left:10px;top:210px;max-height:calc(100dvh - 232px);overflow:auto;pointer-events:auto;width:186px;background:#fff7df;color:#314833;padding:8px;border-radius:14px'
 box.setAttribute('aria-label','우리 집과 이웃');box.hidden=true;note.style.display='block'
 neighbor.setAttribute('aria-label','이웃 선택')
 for(let i=0;i<capacity;i++)if(i!==t.role)neighbor.add(new Option('주민 '+(i+1),String(i)))
 box.append(neighbor,note);parent.append(toggle,box)
 function show(){
  toggle.hidden=!kit.hidden
  toggle.textContent=box.hidden?'우리 집':'집 메뉴 닫기'
  field.hidden=!box.hidden||!!current
  outside.hidden=!current;paint.hidden=current?.owner!==t.role
  enter.hidden=visit.hidden=ask.hidden=!!current
  neighbor.disabled=busy||!!current&&current.owner!==t.role
 }
 toggle.onclick=()=>{box.hidden=!box.hidden;show()}
 const request=async(command:object)=>{
  const r=await fetch('/api/world',{method:'POST',cache:'no-store',redirect:'error',signal:AbortSignal.timeout(4000),
   headers:{'Content-Type':'application/json',Authorization:'Bearer '+t.token},body:JSON.stringify({op:'account-house',command})})
  if(closed||!r.ok)throw Error('House unavailable')
  return r.json()
 }
 function leave(){
  if(current&&room.visitor()===current.owner)room.exit()
  current=undefined;note.textContent='방문이 끝났어요'
 }
 function view(data:unknown,owner:number,after=0){
  const next=readAccountRoom(data,owner,after)
  if(!next||closed)throw Error('Invalid design')
  if(!current){
   if(!free()||room.inside()||document.querySelector('dialog[open]'))throw Error('Finish the current task')
   room.visit(actor,owner,next.rooms)
  }else if(current.owner!==owner||!room.refreshVisit(owner,next.rooms))throw Error('Room changed')
  current=next
  note.textContent=(owner===t.role?'내 집':'주민 '+(owner+1)+'의 집')+' · 기록 '+next.revision
 }
 async function mine(edit=false){
  const d=current?.rooms[0]
  if(edit&&(!d||current?.owner!==t.role))throw Error('Owner only')
  const command:Record<string,unknown>={op:'load',room:0}
  if(d&&edit){
   const {pieces,...finish}=d
   finish.wall=(finish.wall+1)%roomFinishLimits.wall
   Object.assign(command,{op:'edit',revision:current!.revision,pieces,finish})
  }
  const r=await request(command)
  if(r.room!==0||r.level!==0)throw Error('Only new homes')
  view({owner:t.role,level:r.level,revision:r.revision,rooms:[{room:0,finish:r.finish,pieces:r.pieces}]},t.role,current?.revision)
 }
 async function visitPeer(peer:number,after=0){
  const {snapshot}=await request({op:'visit',peer,after})
  if(!after||snapshot!==null)view(snapshot,peer,after)
 }
 async function run(work:()=>Promise<void>|void,refresh=false){
  if(closed||busy)return
  busy=true;show()
  try{await work()}catch{if(refresh)leave();else note.textContent='집이나 방문 허락을 확인해 주세요.'}
  finally{busy=false;show()}
 }
 function button(label:string,fn:(peer:number)=>void|Promise<void>){
  const el=document.createElement('button');el.textContent=label
  el.style.cssText='padding:7px;margin:2px;background:#e1ebcf;color:#305641;border-radius:9px'
  el.onclick=()=>void run(()=>fn(Number(neighbor.value)));box.append(el);return el
 }
 const consent=(op:string,text:string)=>async(peer:number)=>{await request({op,peer});note.textContent=text}
 const enter=button('들어가기',()=>mine())
 const ask=button('방문 요청',consent('knock','허락을 기다려요'))
 button('허락하기',consent('accept','방문을 허락했어요'))
 const visit=button('방문하기',peer=>visitPeer(peer))
 button('허락 취소',consent('revoke','허락을 취소했어요'))
 const paint=button('벽지 바꾸기',()=>mine(true))
 const outside=button('밖으로',leave)
 show()
 const timer=setInterval(()=>{
  if(closed||busy)return
  if(current&&room.visitor()!==current.owner)leave()
  show()
  const v=current
  if(v&&v.owner!==t.role)void run(()=>visitPeer(v.owner,v.revision),true)
 },1400)
 return {stop(){closed=true;clearInterval(timer);leave();box.remove();toggle.remove()}}
}
