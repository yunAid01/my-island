import {add,button} from '../mail/mail-dom.ts'
import type {OfficeContext} from './context.ts'

// Island chat as cell notes: a small note by a cell when a line arrives, and
// the whole list at the side when asked for.
export function officeNotes(root:HTMLElement,chat:OfficeContext['chat'],spot:()=>DOMRect|undefined,changed:(unread:number)=>void){
 const side=add(root,'section','notes'),list=add(side,'ol'),form=add(side,'form'),input=add(form,'input')
 side.hidden=true;side.setAttribute('aria-label','메모')
 input.maxLength=120;input.placeholder='메모 추가';input.setAttribute('aria-label','메모 추가');input.autocomplete='off'
 add(form,'button','','등록').type='submit'
 const pop=button(root,'',()=>toggle(true),'pop');pop.hidden=true
 let on=false,unread=0,timer=0
 function copy(){
  list.replaceChildren(...[...chat.log.children].map(line=>{
   const li=document.createElement('li');li.className=line.classList.contains('mine')?'mine':''
   add(li,'strong','',line.querySelector('strong')?.textContent??'');li.append(line.querySelector('span')?.textContent??'')
   return li
  }))
  list.scrollTop=list.scrollHeight
 }
 function hush(){window.clearTimeout(timer);pop.hidden=true}
 function read(){unread=0;chat.seen();hush();changed(0)}
 function toggle(show=side.hidden){
  side.hidden=!show
  if(show){copy();read();input.focus({preventScroll:true})}
 }
 new MutationObserver(found=>{
  if(!on)return
  copy()
  const fresh=found.flatMap(m=>[...m.addedNodes]).filter((x):x is HTMLElement=>x instanceof HTMLElement&&x.matches('li:not(.mine)'))
  if(!fresh.length)return
  if(!side.hidden){read();return}
  unread+=fresh.length;changed(unread)
  const at=spot(),line=fresh.at(-1)!
  if(!at)return
  pop.replaceChildren();add(pop,'strong','',line.querySelector('strong')?.textContent??'');pop.append(line.querySelector('span')?.textContent??'')
  pop.style.left=Math.min(at.right+4,innerWidth-262)+'px';pop.style.top=Math.min(at.top+2,innerHeight-130)+'px'
  pop.hidden=false;window.clearTimeout(timer);timer=window.setTimeout(()=>{pop.hidden=true},8000)
 }).observe(chat.log,{childList:true})
 form.onsubmit=e=>{
  e.preventDefault()
  if(input.value.trim()&&chat.say(input.value))input.value=''
 }
 input.onkeydown=e=>{if(e.key==='Enter'&&e.isComposing)e.preventDefault()}
 return {toggle,
  /** Off while the plain sheet is up: nothing pops, nothing counts as read. */
  watch(next:boolean){
   on=next;hush()
   if(!next){side.hidden=true;return}
   unread=chat.log.querySelectorAll('[data-unread="1"]').length;changed(unread)
  }}
}
