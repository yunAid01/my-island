import type {postStore} from './post-store.ts'

type Store=ReturnType<typeof postStore>
type Bag=Awaited<ReturnType<Store['read']>>
const names=['윤꾸익','박꾸익']
const pad=(n:number)=>String(n).padStart(2,'0')
const dayOf=(d:Date)=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())
const stamp=new Intl.DateTimeFormat('ko-KR',{month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'})
const css=`
#postOffice::backdrop{background:#17343783}
#postOffice{color:#45382d;background:#fff8e6;border:none;border-radius:25px;padding:0;box-shadow:0 18px 60px #162e3759;width:min(650px,96vw);max-width:none;max-height:min(94dvh,760px);overscroll-behavior:contain;overflow:auto;scrollbar-width:thin}
#postOffice::before{display:block;content:'';height:8px;background:repeating-linear-gradient(120deg,#e16a5a 0 16px,#fff 16px 28px,#3f9693 28px 44px,#fff 44px 56px)}
#postOffice .inner{padding:16px 21px 20px}
#postOffice .row,#postOffice nav,#postOffice form{display:flex;align-items:center;gap:9px}
#postOffice .row{justify-content:space-between}
#postOffice h2{margin:0 auto 0 0;font:900 23px/1.3 system-ui;color:#17594f;letter-spacing:-.04em}
#postOffice .line{font-size:13px;line-height:1.5;color:#756049;margin:6px 0 12px;word-break:keep-all}
#postOffice button{font-size:14px;border-radius:14px;padding:9px 13px;min-height:39px;white-space:nowrap;box-shadow:none;color:#54402d;background:#eee2c7;flex:none}
#postOffice nav{background:#ecdfc2;padding:4px;gap:3px;border-radius:16px;margin-bottom:10px}
#postOffice nav button{background:none;flex:1;padding:8px}
#postOffice button[aria-pressed=true],#postOffice .save{background:#146b60;color:#fffdf1}
#postOffice button:disabled{opacity:.5;cursor:default}
#postOffice .tag{font-size:13px;color:#8d442e}
#postOffice form{background:none;border-radius:0;box-shadow:none;padding:0;width:100%;margin:10px 0}
#postOffice form>*{width:auto}
#postOffice input,#postOffice textarea{font:500 16px/1.45 system-ui;color:#3e3428;background:#fffefa;border:1px solid #dbcbaa;border-radius:14px;padding:10px 12px;width:100%;min-width:0;text-align:left;margin:0}
#postOffice textarea{height:82px;resize:vertical;display:block}
#postOffice input:focus,#postOffice textarea:focus{outline:2px solid #469f94}
#postOffice .notes{display:grid;gap:9px;overflow:auto;max-height:min(31dvh,265px);margin-top:13px;scrollbar-width:thin}
#postOffice article{border-radius:15px;padding:10px 15px;background:#fffcf3;border:1px solid #e6d7b6;min-width:0}
#postOffice article strong{color:#1c7364;font-size:13px}
#postOffice article.mine strong{color:#a34c3b}
#postOffice article p{white-space:pre-wrap;overflow-wrap:anywhere;margin:5px 0 0;line-height:1.45;font-weight:500}
#postOffice article button{font-size:12px;padding:5px 10px;min-height:30px;background:#f5ead3}
#postOffice .pages{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:3px;margin:7px 0 14px}
#postOffice .pages span{text-align:center;font-size:12px;padding:3px;color:#746149}
#postOffice .pages button{padding:0;background:#fffdf4;min-height:36px;border-radius:11px;position:relative;font-size:14px;font-variant-numeric:tabular-nums}
#postOffice .pages button[aria-pressed=true]{background:#146b60}
#postOffice .pages button[aria-current=date]{box-shadow:inset 0 0 0 2px #de9444}
#postOffice .pages button.mark::after{content:'';position:absolute;bottom:2px;left:50%;margin-left:-3px;width:6px;height:5px;background:#ee8267;border-radius:5px}
#postOffice .cal .notes{max-height:140px;margin-top:6px}
#postOffice output{display:block;font-size:13px;line-height:1.5;color:#94482c;word-break:keep-all;margin:8px 0}
#postOffice output:empty{display:none}
@media(max-width:470px),(max-height:490px){
 #postOffice .inner{padding:10px 12px 14px}
 #postOffice button,#postOffice nav button{font-size:13px;padding:7px 10px;min-height:36px}
 #postOffice h2{font-size:19px}
 #postOffice .line{margin:4px 0 8px;font-size:12px}
 #postOffice .pages{gap:2px;margin:4px 0 8px}
 #postOffice .pages button{min-height:32px;font-size:13px}
 #postOffice .row,#postOffice form{gap:6px}
 #postOffice article{padding:8px 11px}
}
`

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

export function postOffice(store:Store,role:()=>number,reset:()=>void){
 add(document.head,'style','',css)
 const dialog=add(document.body,'dialog')
 dialog.id='postOffice'
 dialog.setAttribute('aria-label','꾸익 우체국')
 const panel=add(dialog,'div','inner'),head=add(panel,'div','row')
 add(head,'h2','','꾸익 우체국')
 const reload=button(head,'새로고침',()=>refresh(true))
 button(head,'닫기',close)
 const byline=add(panel,'div','line')
 const tabs=add(panel,'nav')
 const status=add(panel,'output')
 const mail=add(panel,'section'),cal=add(panel,'section','cal')
 const sections=[mail,cal]
 const buttons=['편지함','공유 달력'].map((label,i)=>button(tabs,label,()=>select(i)))
 function select(tab:number){
  sections.forEach((s,i)=>{s.hidden=i!==tab;buttons[i]!.setAttribute('aria-pressed',String(i===tab))})
  status.textContent=''
 }
 let snapshot:Bag,me=0,chosen='',generation=0,reading=false,saving=false,timer=0,ready=false
 const draft=add(mail,'textarea')
 draft.maxLength=160
 draft.setAttribute('aria-label','편지 내용')
 const tools=add(mail,'div','row'),count=add(tools,'span','tag')
 draft.oninput=()=>{count.textContent=draft.value.length+' / 160'}
 const send=button(tools,'편지 보내기',()=>{
  const msg=draft.value.trim()
  if(!msg){draft.focus();return}
  save(()=>store.send(msg),()=>{draft.value='';count.textContent='0 / 160'},'편지를 보냈어요.')
 },'save')
 const pouch=add(mail,'div','notes')
 const months=add(cal,'div','row')
 const prev=button(months,'이전 달',()=>change(-1))
 const month=add(months,'strong')
 const next=button(months,'다음 달',()=>change(1))
 const grid=add(cal,'div','pages')
 const date=add(cal,'label','tag')
 date.htmlFor='postDay'
 const plan=add(cal,'form')
 const event=add(plan,'input')
 event.id='postDay'
 event.type='text'
 event.placeholder='함께할 일'
 event.maxLength=60
 event.required=true
 const schedule=add(plan,'button','save','일정 추가')
 plan.onsubmit=e=>{
  e.preventDefault()
  const msg=event.value.trim(),day=chosen
  if(!msg)return
  save(()=>store.schedule(day,msg),()=>{event.value=''},'공유 달력에 일정을 추가했어요.')
 }
 const agenda=add(cal,'div','notes')
 const controls=[draft,send,event,schedule]
 function lock(){
  controls.forEach(control=>{control.disabled=saving||!ready})
  reload.disabled=reading||saving
 }
 function confirm(btn:HTMLButtonElement,run:()=>Promise<string>,message:string){
  if(btn.dataset.sure){save(run,()=>{},message);return}
  const name=btn.textContent
  btn.dataset.sure='1'
  btn.textContent='정말 삭제'
  const undo=()=>{delete btn.dataset.sure;btn.textContent=name}
  btn.onblur=undo
  setTimeout(undo,4500)
 }
 function note(parent:HTMLElement,id:string,owner:number,label:string,text:string){
  const article=add(parent,'article',me===owner?'mine':'')
  const row=add(article,'div','row')
  add(row,'strong','',names[owner]+' · '+label)
  if(owner===me){
   const del=button(row,'삭제',()=>confirm(del,()=>store.remove(id),'삭제했어요.'))
  }
  add(article,'p','',text)
 }
 function change(step:number){
  const day=new Date(chosen+'T12:00:00')
  day.setMonth(day.getMonth()+step,1)
  chosen=dayOf(day)
  calendar()
 }
 function calendar(){
  const prefix=chosen.slice(0,7),today=dayOf(new Date())
  const y=Number(chosen.slice(0,4)),m=Number(chosen.slice(5,7))
  const events=snapshot.events.filter(e=>e.date.startsWith(prefix)).sort((a,b)=>a.date.localeCompare(b.date))
  month.textContent=y+'년 '+m+'월'
  prev.disabled=prefix==='1900-01'
  next.disabled=prefix==='2199-12'
  date.textContent=m+'월 '+Number(chosen.slice(8))+'일에 일정 추가'
  grid.replaceChildren()
  for(const d of '일월화수목금토')add(grid,'span','',d)
  const days=new Date(y,m,0).getDate()
  for(let i=1;i<=days;i++){
   const key=prefix+'-'+pad(i),marked=events.some(e=>e.date===key)
   const day=button(grid,String(i),()=>{
    chosen=key
    calendar()
    grid.querySelector<HTMLButtonElement>('[aria-pressed=true]')?.focus({preventScroll:true})
   },marked?'mark':'')
   if(i===1)day.style.gridColumnStart=String(new Date(y,m-1,1).getDay()+1)
   if(today===key)day.setAttribute('aria-current','date')
   day.setAttribute('aria-pressed',String(key===chosen))
   day.setAttribute('aria-label',key+(marked?' 일정 있음':''))
  }
  agenda.replaceChildren()
  if(!events.length)add(agenda,'div','line','이번 달에 잡힌 약속이 없어요.')
  for(const e of events)note(agenda,e.id,e.role,e.date.slice(5).replace('-','월 ')+'일',e.text)
 }
 function paint(){
  pouch.replaceChildren()
  for(const l of [...snapshot.letters].sort((a,b)=>b.time-a.time))note(pouch,l.id,l.role,stamp.format(l.time),l.text)
  if(!snapshot.letters.length)add(pouch,'div','line','아직 편지가 없어요. 첫 편지를 써 볼까요?')
  calendar()
 }
 async function refresh(manual=false){
  if(reading||saving||!dialog.open)return
  const version=generation
  reading=true
  lock()
  if(manual)status.textContent='우편함을 열고 있어요…'
  try{
   const data=await store.read()
   if(version!==generation||!dialog.open)return
   if(!ready||JSON.stringify(snapshot)!==JSON.stringify(data)){
    snapshot=data
    ready=true
    paint()
   }
   if(manual)status.textContent=''
  }catch(err){
   if(version===generation)status.textContent=err instanceof Error?err.message:'우편함을 다시 열어 주세요.'
  }finally{
   if(version===generation){reading=false;lock()}
  }
 }
 async function save(run:()=>Promise<string>,done:()=>void,message:string){
  if(!ready||saving||!dialog.open)return
  const version=++generation
  saving=true
  reading=false
  lock()
  status.textContent='저장 중…'
  let error=''
  try{error=await run()}catch{error='저장하지 못했어요. 연결을 확인해 주세요.'}
  if(version!==generation||!dialog.open)return
  saving=false
  lock()
  status.textContent=error||message
  if(error)return
  done()
  await refresh()
 }
 function close(){
  if(dialog.open)dialog.close()
  clearInterval(timer)
  generation++
  reset()
 }
 dialog.onkeydown=e=>e.stopPropagation()
 dialog.oncancel=e=>{e.preventDefault();close()}
 return {open:()=>dialog.open,close,show(){
  if(dialog.open)return
  reset()
  me=role()
  chosen=dayOf(new Date())
  generation++
  ready=reading=saving=false
  snapshot={letters:[],events:[]}
  byline.textContent=names[me]+' → '+names[1-me]+' · '+(store.online?'둘이 공유':'이 기기에서만 저장')
  draft.placeholder=names[1-me]+'에게 편지를 써 보세요.'
  draft.value=event.value=''
  count.textContent='0 / 160'
  select(0)
  paint()
  dialog.showModal()
  refresh(true)
  timer=window.setInterval(()=>{if(!document.hidden)refresh()},30000)
 }}
}
