import {add,button} from '../mail/mail-dom.ts'
import {hushRooms} from '../room/room-sound.ts'
import type {OfficeContext} from './context.ts'
import {tabDisguise} from './disguise.ts'
import {grid,type Page} from './grid.ts'
import {letterPage} from './letters.ts'
import {officeNotes} from './notes.ts'
import {plainPage} from './plain-page.ts'
import {restFrames} from './rest-frames.ts'
import {quarter,stockPage} from './stock.ts'
import {officeLook} from './style.ts'

export const officeKey='Backquote'
/** The game behind an ordinary sheet. The island keeps living, but nothing is drawn. */
export function office(ctx:OfficeContext){
 add(document.head,'style','',officeLook)
 const dialog=add(document.body,'dialog');dialog.id='office';dialog.setAttribute('aria-label','업무 모드')
 const bar=add(dialog,'div','bar'),name=add(bar,'strong')
 button(bar,'보기 전환',()=>plain(!hidden)).title='Esc 또는 ` 키'
 const memo=button(bar,'메모',()=>notes.toggle());add(bar,'i')
 const exit=button(bar,'문서 닫기',()=>dialog.close())
 // Only for the look of it: what any sheet has above its cells.
 const kit=add(dialog,'div','kit');kit.setAttribute('aria-hidden','true')
 for(const part of ['맑은 고딕  ▾','10  ▾','가  가  가','≡  ≣','%  ,  .0','∑  ▾'])add(kit,'span','',part)
 const fx=add(dialog,'div','fx'),where=add(fx,'output');add(fx,'span','','fx')
 const line=add(fx,'input');line.readOnly=true;line.setAttribute('aria-label','수식 입력줄');line.autocomplete='off';line.maxLength=160
 const paper=add(dialog,'div','paper'),tabs=add(dialog,'div','tabs'),foot=add(dialog,'div','foot'),status=add(foot,'span');add(foot,'span','','100%')
 status.setAttribute('aria-live','polite')
 const sheet=grid(paper,(at,cell)=>{endWriting();list.hidden=true;where.textContent=at;line.value=cell.formula??cell.text})
 const list=add(dialog,'div','list');list.hidden=true
 const notes=officeNotes(dialog,ctx.chat,()=>sheet.box(6,7),count=>{memo.textContent=count?'메모 ('+count+')':'메모';sheet.mark(6,7,!!count)})
 const note=document.getElementById('note')
 let hidden=false,said='',until=0,due=0,writing:((text:string)=>Promise<boolean>)|undefined,sending=false,restore:(()=>void)|undefined
 function say(text:string){said=text;until=performance.now()+6000;foots()}
 function foots(){
  const text=hidden?'준비':performance.now()<until?said:note&&!note.hidden&&note.textContent||'준비'
  if(status.textContent!==text)status.textContent=text
 }
 const stock=stockPage(ctx,say,(at,choices)=>{
  list.replaceChildren();list.hidden=false
  for(const c of choices)button(list,c.label,()=>{list.hidden=true;c.run();sheet.paint()}).title=c.real
  list.style.left=Math.min(at.left,innerWidth-130)+'px';list.style.top=Math.min(at.bottom,innerHeight-choices.length*34-8)+'px'
  list.querySelector('button')?.focus()
 })
 const letters=letterPage(ctx,say,(label,send)=>{writing=send;line.readOnly=false;line.value='';line.placeholder=label;line.focus()})
 const dull=plainPage(),pages:{page:Page,refresh?:()=>void}[]=[stock,letters]
 let shown=pages[0]!
 function endWriting(){writing=undefined;line.readOnly=true;line.placeholder=''}
 line.onkeydown=async e=>{
  const text=line.value.trim()
  if(e.key!=='Enter'||e.isComposing||!writing||!text||sending)return
  e.preventDefault();sending=true;line.readOnly=true
  const job=writing,ok=await job(text).catch(()=>false);sending=false
  // Another cell may have been chosen while the letter was on its way.
  if(writing!==job)return
  if(ok){endWriting();line.value=''}else line.readOnly=false
 }
 function show(next:{page:Page,refresh?:()=>void}){
  shown=next;next.refresh?.();sheet.show(next.page)
  tabs.replaceChildren()
  for(const p of hidden?[{page:dull}]:pages)button(tabs,p.page.title,()=>show(p)).setAttribute('aria-selected',String(p.page===next.page))
 }
 function plain(on:boolean){
  hidden=on;list.hidden=true;exit.hidden=memo.hidden=on;endWriting()
  name.textContent=on?'비품 관리 대장':quarter()+' 재고 현황'
  notes.watch(!on);show(on?{page:dull}:pages[0]!);foots()
 }
 function open(){
  if(dialog.open)return
  ctx.reset();ctx.still(true);hushRooms(true)
  const back=tabDisguise(quarter()+' 업무 자료'),wake=restFrames()
  restore=()=>{back();wake()}
  dialog.showModal();plain(false)
 }
 dialog.onclose=()=>{
  if(dialog.open)return
  notes.watch(false);endWriting();restore?.();restore=undefined
  hushRooms(false);ctx.still(false);ctx.reset()
 }
 dialog.oncancel=e=>e.preventDefault()
 dialog.onpointerdown=e=>{if(!list.contains(e.target as Node))list.hidden=true}
 // First in line for every key, so typing here never walks the island.
 window.addEventListener('keydown',e=>{
  const hide=e.code===officeKey||dialog.open&&e.code==='Escape'
  if(hide){
   e.preventDefault();e.stopImmediatePropagation()
   if(e.repeat)return
   if(!dialog.open){open();return}
   // Anything the island opened meanwhile goes underneath.
   if([...document.querySelectorAll('dialog[open]')].some(d=>d!==dialog)){dialog.close();dialog.showModal()}
   plain(!hidden)
  }else if(dialog.open&&!(e.target instanceof Node&&dialog.contains(e.target)))e.stopImmediatePropagation()
 },true)
 dialog.addEventListener('keydown',e=>e.stopPropagation())
 return {open,
  /** Called each drawn frame. True means this frame can be skipped. */
  rest(){
   if(!dialog.open)return false
   const now=performance.now()
   if(now<due)return true
   due=now+100;stock.tick()
   if(!hidden){shown.refresh?.();sheet.paint()}
   foots();return false
  }}
}
