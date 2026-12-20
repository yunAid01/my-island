import * as T from 'three'
import {chatText,historyLimit,type Chat} from '../world/chat.ts'
import type {connect} from './live.ts'

export function islandChat(players:readonly {root:T.Group}[],active:()=>number,live:ReturnType<typeof connect>|null,reset:()=>void){
 const panel=document.querySelector<HTMLDialogElement>('#chatPanel')!
 const toggle=document.querySelector<HTMLButtonElement>('#chatToggle')!
 const input=panel.querySelector('input')!,log=panel.querySelector('ol')!
 const hint=panel.querySelector('output')!
 const names=['윤꾸익','박꾸익']
 const pending=new Map<string,HTMLElement>()
 const seen=new Set<string>()
 let unread=0,composing=false,unsent=false
 const balloons=players.map(({root},i)=>{
  const node=document.createElement('div')
  node.className='speech role'+i;node.hidden=true
  node.setAttribute('aria-hidden','true')
  document.getElementById('game')!.append(node)
  const speaker=document.createElement('strong'),line=document.createElement('span')
  speaker.textContent=names[i]!
  node.append(speaker,line)
  return {node,line,root,head:root.getObjectByName('portrait-head')!,until:0}
 })
 function layout(){
  if(!panel.open)return
  const v=window.visualViewport
  panel.style.bottom=Math.max(10,innerHeight-(v?.height??innerHeight)-(v?.offsetTop??0)+10)+'px'
  panel.style.maxHeight=Math.max(110,(v?.height??innerHeight)-20)+'px'
  log.scrollTop=log.scrollHeight
 }
 window.visualViewport?.addEventListener('resize',layout)
 window.visualViewport?.addEventListener('scroll',layout)
 function guidance(){
  if(!live)return names[active()]+' · 이 기기에서만 보여요. 둘이 대화하려면 각각 온라인으로 입장해 줘.'
  if(!live.ready())return '온라인 연결 중… 연결되면 전송을 눌러 줘.'
  if(!live.partner())return names[1-active()]+' 기다리는 중 · 서로 다른 온라인 캐릭터로 입장해 줘.'
  return names[active()]+' → '+names[1-active()]+' · 최근 '+historyLimit+'개 · Enter 전송'
 }
 function updateHint(){
  const message=(unsent?'전송 안 됨 · ':'')+guidance()
  if(hint.textContent!==message)hint.textContent=message
 }
 function open(){
  reset();unread=0;toggle.textContent='대화'
  updateHint()
  panel.showModal();layout();input.focus({preventScroll:true})
 }
 toggle.onclick=open
 panel.querySelector('button')!.onclick=()=>panel.close()
 panel.onclose=()=>{composing=false;reset();toggle.blur()}
 panel.onpointerdown=e=>{
  if(e.target!==panel)return
  const r=panel.getBoundingClientRect()
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)panel.close()
 }
 function add(m:Chat,local=false){
  if(seen.has(m.id))return
  const row=document.createElement('li'),author=document.createElement('strong'),body=document.createElement('span')
  row.dataset.id=m.id
  row.className='role'+m.role+(local?' mine':'')
  author.textContent=names[m.role]!
  body.textContent=m.text
  row.append(author,body)
  if(live&&local){
   const status=document.createElement('em')
   status.textContent='전송 중'
   row.append(status);pending.set(m.id,status)
   setTimeout(()=>{
    if(pending.has(m.id)){
     status.textContent='수신 미확인 · 상대도 최신 버전으로 접속했는지 확인해 줘.'
     if(panel.open&&row===log.lastElementChild)log.scrollTop=log.scrollHeight
    }
   },6000)
  }
  log.append(row)
  seen.add(m.id)
  if(log.childElementCount>historyLimit){
   const first=log.firstElementChild as HTMLElement
   seen.delete(first.dataset.id!);pending.delete(first.dataset.id!);first.remove()
  }
  log.scrollTop=log.scrollHeight
  if(!panel.open&&!local)toggle.textContent='대화 '+Math.min(++unread,historyLimit)
  const b=balloons[m.role]!
  b.line.textContent=m.text
  b.until=performance.now()+Math.min(12000,5200+m.text.length*90)
 }
 live?.listen(m=>add(m),id=>{
  const status=pending.get(id)
  if(status){status.textContent='전달됨';pending.delete(id)}
 })
 input.addEventListener('compositionstart',()=>{composing=true})
 input.addEventListener('compositionend',()=>{composing=false})
 input.addEventListener('input',()=>{unsent=false})
 function submit(){
  const text=chatText(input.value)
  if(!text||composing)return
  const m={role:active(),text,id:crypto.randomUUID?.()??crypto.getRandomValues(new Uint32Array(4)).join('-')}
  if(live&&!live.chat(m)){unsent=true;updateHint();return}
  add(m,true);input.value=''
  unsent=false;updateHint()
  input.focus({preventScroll:true})
 }
 panel.querySelector('form')!.onsubmit=e=>{e.preventDefault();submit()}
 input.onkeydown=e=>{
  if(e.isComposing||composing)return
  if(e.key==='Enter'){e.preventDefault();if(!e.repeat)submit()}
 }
 const point=new T.Vector3()
 return {
  key(e:KeyboardEvent){
   if(panel.open)return true
   if(e.key!=='Enter'||e.repeat||e.isComposing||document.querySelector('dialog[open]')||
      e.target instanceof HTMLInputElement||e.target instanceof HTMLButtonElement||!toggle.offsetWidth)return false
   e.preventDefault();open();return true
  },
  draw(camera?:T.Camera,solo=false){
   if(panel.open)updateHint()
   let previous:DOMRect|undefined
   const now=performance.now()
   for(const [i,b] of balloons.entries()){
    const n=b.node
    if(!camera||now>b.until||!b.root.visible||(solo&&active()!==i)){n.hidden=true;continue}
    b.head.getWorldPosition(point)
    point.y+=.99
    point.project(camera)
    if(Math.abs(point.x)>1||Math.abs(point.y)>1||Math.abs(point.z)>1){n.hidden=true;continue}
    n.hidden=false
    const x=(point.x+1)*innerWidth/2,y=(1-point.y)*innerHeight/2
    const w=n.offsetWidth,h=n.offsetHeight
    const left=Math.max(8,Math.min(innerWidth-w-8,x-w/2))
    let top=Math.max(8,y-h-12)
    if(previous&&left<previous.right+6&&left+w+6>previous.left&&top<previous.bottom+16&&top+h+16>previous.top){
     if(previous.top>h+24)top=previous.top-h-16
     else top=previous.bottom+16
    }
    n.style.setProperty('--tail',Math.min(w-18,Math.max(18,x-left))+'px')
    n.style.transform='translate('+Math.round(left)+'px,'+Math.round(top)+'px)'
    previous=new DOMRect(left,top,w,h)
   }
  }
 }
}
