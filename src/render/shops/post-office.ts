import {envelope,stationery,privateSeal} from '../mail/stationery.ts'
import {worldNames as mailNames} from '../online/island-storage.ts'
import type {postStore} from '../mail/post-store.ts'

type Store=ReturnType<typeof postStore>
type Letter={id:string,role:number,to:number,time:number,text:string,style?:MailStyle}
type VillageStore={
 read:()=>Promise<{letters:Letter[]}>
 send:(text:string,to:number,style?:MailStyle)=>Promise<string>
 remove:(id:string)=>Promise<string>
}
type Visit={me:number,box:number,kind:'solo'|'pair'|'village',store:VillageStore}
const stamp=new Intl.DateTimeFormat('ko-KR',{month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'})
const owner=(role:number)=>role===0||role===1
const known=(role:number)=>Number.isInteger(role)&&role>=0&&role<mailNames.length

// The original two-person store has no recipient field. Only infer it for
// that format, never for an incomplete village letter.
function pairStore(store:Store):VillageStore{
 return {
  async read(){
   const {letters}=await store.read()
   return {letters:letters.filter(l=>owner(l.role)).map(l=>({...l,to:1-l.role}))}
  },
  send:text=>store.send(text),
  remove:id=>store.remove(id)
 }
}
import {add,button} from '../mail/mail-dom.ts'
import {envelopeFor,stampFor,themePicker,applyTheme,mailThemesCss} from '../mail/mail-stationery.ts'
import {type MailStyle} from '../../world/mail/mail-style.js'

export function postOffice(store:Store|null,role:()=>number,reset:()=>void,delivered?:(owner:number)=>void,village?:VillageStore|null){
 add(document.head,'style','',stationery+mailThemesCss)
 const dialog=add(document.body,'dialog')
 dialog.id='postOffice'
 dialog.setAttribute('aria-label','집 앞 우체통')
 const panel=add(dialog,'div','inner'),head=add(panel,'div','row')
 const title=add(head,'h2')
 const exit=button(head,'닫기',close,'closePost')
 const line=add(panel,'div','line')
 const status=add(panel,'output')
 const mail=add(panel,'section')
 const drafts=new Map<string,string>(),styles=new Map<string,MailStyle>()
 let visit:Visit|undefined,generation=0,saving=false,timer=0

 function close(){
  if(saving)return
  generation++
  clearTimeout(timer)
  if(dialog.open)dialog.close()
  visit=undefined
  title.textContent=line.textContent=status.textContent=''
  dialog.className=''
  mail.replaceChildren()
  reset()
 }
 const current=(v:Visit)=>visit===v&&dialog.open&&role()===v.me
 dialog.onkeydown=e=>e.stopPropagation()
 dialog.oncancel=e=>{e.preventDefault();close()}
 async function save(v:Visit,run:()=>Promise<string>,done:()=>void){
  if(!current(v)||saving)return
  saving=true
  exit.disabled=mail.inert=true
  status.textContent='저장 중…'
  let error=''
  try{error=await run()}catch{error='저장하지 못했어요. 연결을 확인해 주세요.'}
  saving=false
  exit.disabled=mail.inert=false
  if(!current(v)){if(visit===v)close();return}
  status.textContent=error
  if(!error)done()
 }
 function sheet(v:Visit,to:number,style?:MailStyle){
  const paper=add(mail,'article','paper'),row=add(paper,'div','row')
  add(row,'strong','',mailNames[to]+'에게')
  add(row,'div','seal').innerHTML=v.kind==='pair'?privateSeal:stampFor(style)
  if(v.kind==='village')applyTheme(paper,style)
  return paper
 }
 function sign(paper:HTMLElement,author:number){add(paper,'strong','signature',mailNames[author]+' 씀')}
 function write(v:Visit){
  const {me,box,kind}=v
  const key=[kind,me,box].join('/')
  const paper=sheet(v,box,styles.get(key))
  if(kind==='village')themePicker(paper,styles.get(key),style=>{styles.set(key,style);applyTheme(paper,style)})
  const draft=add(paper,'textarea','words')
  draft.placeholder=kind==='pair'?'우리 둘만 아는 이야기를 적어 봐.':'오늘 함께하고 싶은 일을 적어 볼까?'
  draft.maxLength=160
  draft.setAttribute('aria-label','편지 내용')
  draft.value=drafts.get(key)??''
  sign(paper,me)
  const tools=add(mail,'div','row'),count=add(tools,'span','tag')
  const send=button(tools,kind==='pair'?'비밀 편지 넣기':'우체통에 넣기',()=>{
   const msg=draft.value.trim()
   if(!msg)return
   const style=kind==='village'?styles.get(key):undefined
   save(v,()=>style?v.store.send(msg,box,style):v.store.send(msg,box),()=>{
    drafts.delete(key);styles.delete(key)
    mail.replaceChildren()
    const receipt=add(mail,'div','receipt')
    receipt.innerHTML=kind==='village'?envelopeFor(style):envelope
    if(kind==='village')applyTheme(receipt,style)
    add(receipt,'strong','',mailNames[box]+'의 '+(kind==='pair'?'비밀 ':'')+'우체통에 넣었어요!')
    delivered?.(box)
    timer=window.setTimeout(close,1650)
   })
  },'save')
  const update=()=>{
   if(draft.value)drafts.set(key,draft.value)
   else drafts.delete(key)
   count.textContent=draft.value.length+' / 160'
   send.disabled=!draft.value.trim()
  }
  draft.oninput=update
  update()
  draft.focus()
 }

 // The letter list belongs to a single visit. Neither IDs nor drafts are
 // looked up in a different store when reopening another mailbox.
 function list(v:Visit,snapshot:Letter[],sent:boolean){
  if(!current(v))return
  mail.replaceChildren()
  status.textContent=''
  // A read-only record of the currently retained private letters. No new
  // profile fields, dates or mail contents are exposed to ordinary mailboxes.
  if(v.kind==='pair'&&owner(v.me)&&v.box===v.me){
   const privateLetters=snapshot.filter(l=>owner(l.role)&&owner(l.to)&&l.role!==l.to&&(l.role===v.me||l.to===v.me))
   const received=privateLetters.filter(l=>l.to===v.me).length
   const written=privateLetters.filter(l=>l.role===v.me).length
   const latest=privateLetters.reduce((best,l)=>Number.isFinite(l.time)&&Math.abs(l.time)<=8.64e15?Math.max(best,l.time):best,-Infinity)
   const memory=add(mail,'section','pairMemory')
   add(memory,'h3','','우리의 편지 기록')
   const counts=add(memory,'div','pairMemoryCounts')
   add(counts,'span','pairMemoryReceived','받은 편지 '+received+'통')
   add(counts,'span','pairMemorySent','보낸 편지 '+written+'통')
   add(memory,'p','pairMemoryLatest',Number.isFinite(latest)?'최근 편지 · '+stamp.format(latest):'아직 빈 비밀 편지함이에요.')
   add(memory,'small','','현재 남아 있는 비밀 편지만 세었어요.')
  }
  const tabs=add(mail,'div','row')
  for(const side of [false,true])button(tabs,side?'보낸 편지':'받은 편지',()=>list(v,snapshot,side)).setAttribute('aria-pressed',String(side===sent))
  button(tabs,'새로고침',()=>refresh(v,sent))
  const letters=snapshot.filter(l=>sent?l.role===v.me:l.to===v.me)
  if(!letters.length)add(mail,'p','line',sent?'상대 집 앞 우체통에서 편지를 쓸 수 있어요.':'아직 도착한 편지가 없어요.')
  for(const l of letters){
   const item=button(mail,'',()=>read(l),'envelope')
   item.innerHTML=v.kind==='village'?envelopeFor(l.style):envelope
   if(v.kind==='village')applyTheme(item,l.style)
   const text=add(item,'div')
   add(text,'small','tag',(sent?mailNames[l.to]+'에게':mailNames[l.role]+'에게서')+' · '+stamp.format(l.time))
   add(text,'div','',Array.from(l.text).slice(0,18).join('')+(Array.from(l.text).length>18?'…':''))
  }
  function read(l:Letter){
   if(!current(v))return
   mail.replaceChildren()
   const paper=sheet(v,l.to,l.style)
   add(paper,'p','words',l.text)
   sign(paper,l.role)
   const row=add(mail,'div','row')
   button(row,'목록',()=>list(v,snapshot,sent))
   add(row,'span','tag',stamp.format(l.time))
   if(l.role!==v.me)return
   const del=button(row,'삭제',()=>{
    if(del.dataset.sure){save(v,()=>v.store.remove(l.id),()=>refresh(v,true));return}
    del.dataset.sure='1'
    del.textContent='정말 삭제'
    const undo=()=>{delete del.dataset.sure;del.textContent='삭제'}
    del.onblur=undo
    window.setTimeout(undo,4500)
   })
  }
 }
 async function refresh(v:Visit,sent=false){
  if(!current(v))return
  const version=++generation
  mail.replaceChildren()
  status.textContent='우체통을 열고 있어요…'
  try{
   const {letters}=await v.store.read()
   if(version!==generation||!current(v))return
   const visible=letters.filter(l=>known(l.role)&&known(l.to)&&l.to!==l.role&&(l.role===v.me||l.to===v.me))
   list(v,visible,sent)
  }catch(err){
   if(version!==generation||!current(v))return
   status.textContent=err instanceof Error?err.message:'우체통을 다시 열어 주세요.'
   button(mail,'다시 열기',()=>refresh(v,sent))
  }
 }
 return {open:()=>dialog.open,close,show(box:number,secret=false){
  const me=role()
  if(dialog.open||saving||!known(me)||!known(box))return
  let v:Visit
  if(village&&!secret)v={me,box,kind:'village',store:village}
  else{
   if(!store||!owner(me)||!owner(box)||secret!==store.online)return
   v={me,box,kind:secret?'pair':'solo',store:pairStore(store)}
  }
  reset()
  generation++
  visit=v
  dialog.className=secret?'privatePaper':''
  title.textContent=secret?'둘만의 비밀 우체국':mailNames[box]+'의 우체통'
  line.textContent=secret?'윤꾸익과 박꾸익만 이곳에서 편지를 주고받아요.':
   village?'보낸 사람과 받는 사람만 편지를 볼 수 있어요.':'이 기기에만 저장되는 편지예요.'
  status.textContent=''
  mail.replaceChildren()
  dialog.showModal()
  if(box===me)refresh(v)
  else write(v)
 }}
}
