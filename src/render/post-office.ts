import {envelope,seal,stationery} from './stationery.ts'
import type {postStore} from './post-store.ts'

type Store=ReturnType<typeof postStore>
type Bag=Awaited<ReturnType<Store['read']>>
const names=['윤꾸익','박꾸익']
const stamp=new Intl.DateTimeFormat('ko-KR',{month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'})
function add<K extends keyof HTMLElementTagNameMap>(root:HTMLElement,tag:K,cls='',label=''){
 const node=document.createElement(tag)
 node.className=cls
 node.textContent=label
 root.append(node)
 return node
}
function button(root:HTMLElement,label:string,run:()=>void,cls=''){
 const btn=add(root,'button',cls,label)
 btn.type='button'
 btn.onclick=run
 return btn
}

export function postOffice(store:Store,role:()=>number,reset:()=>void,delivered?:(owner:number)=>void){
 add(document.head,'style','',stationery)
 const dialog=add(document.body,'dialog')
 dialog.id='postOffice'
 dialog.setAttribute('aria-label','집 앞 우체통')
 const panel=add(dialog,'div','inner'),head=add(panel,'div','row')
 const title=add(head,'h2')
 const exit=button(head,'닫기',close,'closePost')
 add(panel,'div','line',store.online?'둘만의 우편함':'이 기기에만 저장되는 편지예요.')
 const status=add(panel,'output')
 const mail=add(panel,'section')
 const drafts=new Map<number,string>()
 let me=0,generation=0,saving=false,timer=0
 let snapshot:Bag={letters:[]}
 function close(){
  if(saving)return
  generation++
  clearTimeout(timer)
  if(dialog.open)dialog.close()
  mail.replaceChildren()
  reset()
 }
 dialog.onkeydown=e=>e.stopPropagation()
 dialog.oncancel=e=>{e.preventDefault();close()}
 async function save(run:()=>Promise<string>,done:()=>void){
  if(!dialog.open||saving||role()!==me)return
  saving=true
  exit.disabled=mail.inert=true
  status.textContent='저장 중…'
  try{status.textContent=await run()}catch{status.textContent='저장하지 못했어요. 연결을 확인해 주세요.'}
  saving=false
  exit.disabled=mail.inert=false
  if(!status.textContent)done()
 }
 function sheet(author:number){
  const paper=add(mail,'article','paper'),row=add(paper,'div','row')
  add(row,'strong','',names[1-author]+'에게')
  add(row,'div','seal').innerHTML=seal
  return paper
 }
 function sign(paper:HTMLElement,author:number){add(paper,'strong','signature',names[author]+' 씀')}
 function write(){
  const paper=sheet(me)
  const draft=add(paper,'textarea','words')
  draft.placeholder='오늘 함께하고 싶은 일을 적어 볼까?'
  draft.maxLength=160
  draft.setAttribute('aria-label','편지 내용')
  draft.value=drafts.get(me)??''
  sign(paper,me)
  const tools=add(mail,'div','row'),count=add(tools,'span','tag')
  const send=button(tools,'우체통에 넣기',()=>{
   const msg=draft.value.trim()
   if(!msg)return
   save(()=>store.send(msg),()=>{
    drafts.delete(me)
    mail.replaceChildren()
    const receipt=add(mail,'div','receipt')
    receipt.innerHTML=envelope
    add(receipt,'strong','',names[1-me]+'의 우체통에 넣었어요!')
    delivered?.(1-me)
    timer=window.setTimeout(close,1650)
   })
  },'save')
  const update=()=>{
   drafts.set(me,draft.value)
   count.textContent=draft.value.length+' / 160'
   send.disabled=!draft.value.trim()
  }
  draft.oninput=update
  update()
  draft.focus()
 }
 function read(l:Bag['letters'][number]){
  mail.replaceChildren()
  const sent=l.role===me
  const paper=sheet(l.role)
  add(paper,'p','words',l.text)
  sign(paper,l.role)
  const row=add(mail,'div','row')
  button(row,'목록',()=>list(sent))
  add(row,'span','tag',stamp.format(l.time))
  if(sent){
   const del=button(row,'삭제',()=>{
    if(del.dataset.sure){save(()=>store.remove(l.id),()=>refresh(true));return}
    del.dataset.sure='1'
    del.textContent='정말 삭제'
    const undo=()=>{delete del.dataset.sure;del.textContent='삭제'}
    del.onblur=undo
    window.setTimeout(undo,4500)
   })
  }
 }
 function list(sent:boolean){
  mail.replaceChildren()
  status.textContent=''
  const tabs=add(mail,'div','row')
  for(const side of [false,true])button(tabs,side?'보낸 편지':'받은 편지',()=>list(side)).setAttribute('aria-pressed',String(side===sent))
  button(tabs,'새로고침',()=>refresh(sent))
  const letters=snapshot.letters.filter(l=>(l.role===me)===sent)
  if(!letters.length)add(mail,'p','line',sent?'상대 집 앞 우체통에서 편지를 쓸 수 있어요.':'아직 도착한 편지가 없어요.')
  for(const l of letters){
   const item=button(mail,'',()=>read(l),'envelope')
   item.innerHTML=envelope
   const text=add(item,'div')
   add(text,'small','tag',names[l.role]+' · '+stamp.format(l.time))
   add(text,'div','',Array.from(l.text).slice(0,18).join('')+(Array.from(l.text).length>18?'…':''))
  }
 }
 async function refresh(sent=false){
  const version=++generation
  mail.replaceChildren()
  status.textContent='우체통을 열고 있어요…'
  try{
   const data=await store.read()
   if(version!==generation||!dialog.open||me!==role())return
   snapshot=data
   list(sent)
  }catch(err){
   if(version!==generation)return
   status.textContent=err instanceof Error?err.message:'우체통을 다시 열어 주세요.'
   button(mail,'다시 열기',()=>refresh(sent))
  }
 }
 return {open:()=>dialog.open,close,show(owner:number){
  if(dialog.open||(owner!==0&&owner!==1))return
  reset()
  me=role()
  generation++
  title.textContent=names[owner]+'의 우체통'
  status.textContent=''
  dialog.showModal()
  if(owner===me)refresh()
  else write()
 }}
}
