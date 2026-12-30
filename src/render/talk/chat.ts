import {chatLabel,chatNotice} from './chat-notice.ts'
import {worldNames} from "../online/island-storage.ts"
import * as T from 'three'
import {chatShortcut,chatText,historyLimit,chatExpired,type Chat} from '../../world/talk/chat.ts'
import type {connect} from '../online/live.ts'
import {speechPlacement} from './speech-placement.ts';import {drawClubSpeech} from '../residents/club/chatter-bubble.ts'

export function islandChat(players:readonly {root:T.Group}[],active:()=>number,live:ReturnType<typeof connect>|null,reset:()=>void){
 const panel=document.querySelector<HTMLDialogElement>('#chatPanel')!
 const toggle=document.querySelector<HTMLButtonElement>('#chatToggle')!
 const input=panel.querySelector('input')!,log=panel.querySelector('ol')!
 const hint=panel.querySelector('output')!
 const names=worldNames
 const pending=new Map<string,HTMLElement>()
 const seen=new Set<string>()
 let unread=0,composing=false,unsent=false
 function sceneToggle(){
  return document.body.classList.contains('city-playing')?document.querySelector<HTMLButtonElement>('#futureCity [data-city-chat]'):document.body.classList.contains('park-playing')?parkToggle:toggle
 }
 function visibleToggle(){
  const button=sceneToggle()
  return !!button&&!button.disabled&&!button.hidden&&!!button.getClientRects().length&&getComputedStyle(button).visibility==='visible'
 }
 const balloons=players.map(({root},i)=>{
  const node=document.createElement('div')
  node.className='speech role'+i;node.hidden=true
  node.setAttribute('aria-hidden','true')
  document.getElementById('game')!.append(node)
  const speaker=document.createElement('strong'),line=document.createElement('span')
  speaker.textContent=names[i]!
  node.append(speaker,line)
  return {node,line,root,head:root.getObjectByName('portrait-head')??root,until:0,tail:'',transform:''}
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
  if(!live)return names[active()]+' · 이 기기에서만 보여요. 함께 대화하려면 각자 온라인으로 입장해 줘.'
  if(!live.ready())return '온라인 연결 중… 연결되면 전송을 눌러 줘.'
  const online=live.others().map(p=>names[p.role]).join(' · ')
  if(!online)return names[active()]+' · 다른 친구가 접속하면 모두에게 보낼 수 있어요.'
  return '전체 대화 · '+names[active()]+' (나) · '+online+' · 최근 '+historyLimit+'개'
 }
 function updateHint(){
  const message=(unsent?'전송 안 됨 · ':'')+guidance()
  if(hint.textContent!==message)hint.textContent=message
 }
 function allRead(){unread=0;for(const row of [...log.children])(row as HTMLElement).dataset.unread='0';syncLabels()}
 function open(){
  prune(Date.now())
  if(panel.open||document.querySelector('dialog[open]')||!visibleToggle())return
  reset();allRead()
  updateHint()
  panel.showModal();layout();input.focus({preventScroll:true})
 }
 toggle.onclick=open
 toggle.title='대화 열기 (C, /, Enter)'
 toggle.setAttribute('aria-keyshortcuts','C / Enter')
 const parkToggle=document.createElement('button')
 parkToggle.id='parkChat';parkToggle.title=toggle.title
 parkToggle.setAttribute('aria-haspopup','dialog')
 parkToggle.textContent='대화 · C'
 parkToggle.onclick=open
 let notice:ReturnType<typeof chatNotice>|undefined
 function syncLabels(){
  if(!unread)notice?.clear()
  chatLabel(toggle,unread);chatLabel(parkToggle,unread)
  const city=document.querySelector<HTMLButtonElement>('#futureCity [data-city-chat]')
  if(city){chatLabel(city,unread);city.title=toggle.title;city.setAttribute('aria-haspopup','dialog');city.setAttribute('aria-keyshortcuts','C / Enter')}
 }
 // Register before the amusement controls so a chat shortcut never starts a ride.
 function shortcut(e:KeyboardEvent){
  if(panel.open)return true
  if(!chatShortcut(e)||document.querySelector('dialog[open]')||
    e.target instanceof HTMLElement&&e.target.closest('input,textarea,select,[contenteditable=true]')||
    e.code.endsWith('Enter')&&e.target instanceof HTMLButtonElement||
    !visibleToggle())return false
  e.preventDefault();e.stopImmediatePropagation()
  open();return true
 }
 window.addEventListener('keydown',shortcut,true)
 panel.querySelector('button')!.onclick=()=>panel.close()
 panel.onclose=()=>{composing=false;reset();sceneToggle()?.blur()}
 panel.onpointerdown=e=>{
  if(e.target!==panel)return
  const r=panel.getBoundingClientRect()
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)panel.close()
 }
  function prune(now:number){
  let expiredUnread=0
  for(const entry of [...log.children]){
   const row=entry as HTMLElement
   if(!chatExpired(Number(row.dataset.received),now))continue
   seen.delete(row.dataset.key!)
   if(row.classList.contains('mine'))pending.delete(row.dataset.id!)
   else if(row.dataset.unread==='1')expiredUnread++
   row.remove()
  }
  if(expiredUnread){unread=Math.max(0,unread-expiredUnread);syncLabels()}
 }
 let nextPrune=0
 function add(m:Chat,local=false){
  prune(Date.now())
  // Retries are duplicates only within the same sender's history.
  const key=m.role+':'+m.id
  if(seen.has(key))return
  const row=document.createElement('li'),author=document.createElement('strong'),body=document.createElement('span')
  row.dataset.id=m.id;row.dataset.key=key;row.dataset.received=String(Date.now())
  if(!panel.open&&!local)row.dataset.unread='1'
  row.className='role'+m.role+(local?' mine':'')
  author.textContent=names[m.role]!
  body.textContent=m.text
  row.append(author,body)
  if(live&&local){
   const status=document.createElement('em')
   status.textContent='전송 중'
   row.append(status);pending.set(m.id,status)
   setTimeout(()=>{
    if(pending.get(m.id)===status){
     status.textContent='수신 미확인 · 친구들의 접속 상태를 확인해 줘.'
     if(panel.open&&row===log.lastElementChild)log.scrollTop=log.scrollHeight
    }
   },6000)
  }
  log.append(row)
  seen.add(key)
  if(log.childElementCount>historyLimit){
   const first=log.firstElementChild as HTMLElement
   seen.delete(first.dataset.key!)
   if(first.classList.contains('mine'))pending.delete(first.dataset.id!)
   if(first.dataset.unread==='1')unread--
   first.remove()
  }
  log.scrollTop=log.scrollHeight
  if(!panel.open&&!local){
   unread++;syncLabels()
   notice??=chatNotice(sceneToggle,open)
   notice.show(names[m.role]!,m.text)
  }
  const b=balloons[m.role]
  if(!b)return
  b.line.textContent=m.text
  // The closed log already shows this incoming line in the tappable preview.
  b.until=local||panel.open?performance.now()+Math.min(12000,5200+m.text.length*90):0
  if(!b.until)b.node.hidden=true
 }
 live?.listen(m=>add(m),id=>{
  const status=pending.get(id)
  if(status){status.textContent='전달됨';pending.delete(id)}
 })
 input.addEventListener('compositionstart',()=>{composing=true})
 input.addEventListener('compositionend',()=>{composing=false})
 input.addEventListener('input',()=>{unsent=false})
 function say(raw:string){
  const text=chatText(raw)
  if(!text)return false
  const m={role:active(),text,id:crypto.randomUUID?.()??crypto.getRandomValues(new Uint32Array(4)).join('-')}
  if(live&&!live.chat(m))return false
  add(m,true);return true
 }
 function submit(){
  if(composing||!chatText(input.value))return
  if(!say(input.value)){unsent=true;updateHint();return}
  input.value=''
  unsent=false;updateHint()
  input.focus({preventScroll:true})
 }
 panel.querySelector('form')!.onsubmit=e=>{e.preventDefault();submit()}
 input.onkeydown=e=>{
  if(e.isComposing||composing)return
  if(e.key==='Enter'){e.preventDefault();if(!e.repeat)submit()}
 }
 const place=speechPlacement()
 return {
  parkToggle,open,log,say,seen:allRead,
  key:(_e:KeyboardEvent)=>panel.open,
  draw(camera?:T.Camera,indoorRoot?:(role:number)=>T.Group|undefined,park=false){
   const wallTime=Date.now()
   if(wallTime>=nextPrune){nextPrune=wallTime+60000;prune(wallTime)}
   if(panel.open)updateHint()
   let occupied:DOMRect[]|undefined
   const now=performance.now()
   for(const [i,b] of balloons.entries()){
    const n=b.node
    const root=indoorRoot&&(park||active()!==i)?indoorRoot(i):b.root
    if(!camera||now>b.until||!root?.visible){if(!n.hidden)n.hidden=true;continue}
    const head=root===b.root?b.head:root.getObjectByName('portrait-head')??root
    if(!occupied)occupied=panel.open?[panel.getBoundingClientRect()]:[]
    place(b,head,camera,occupied)
   }
   drawClubSpeech(park||indoorRoot?undefined:camera,occupied)
  }
 }
}
