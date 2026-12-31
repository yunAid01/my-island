import {chatShortcut} from '../../world/talk/chat.ts'
import type {islandChat} from './chat.ts'
import type {WaitingTalk} from '../people/together-window.ts'

const shown=5
const look=`
#together .tripChat{margin-top:16px;padding-top:13px;border-top:2px dashed #e6d8b8;text-align:left}
#together ol{list-style:none;display:flex;flex-direction:column;gap:6px;margin:0 0 9px;padding:0;max-height:min(30dvh,210px);overflow:auto;overscroll-behavior:contain}
#together ol:empty{display:none}
#together li{align-self:flex-start;max-width:88%;padding:6px 11px;border-radius:5px 15px 15px;background:var(--tint,#ece5f7);font-size:14px;line-height:1.35;overflow-wrap:anywhere}
#together li.mine{align-self:flex-end;border-radius:15px 5px 15px 15px}
#together li strong{display:block;color:var(--ink,#5c4386);font-size:11.5px}
#together li em{display:block;font-size:11px;text-align:right;color:#53665c;font-style:normal}
#together form{display:flex;gap:7px;margin:0;padding:0;width:100%;background:none;box-shadow:none}
#together input{flex:1;min-width:0;margin:0;padding:10px 13px;border:0;border-radius:18px;background:#fffdf4;box-shadow:inset 0 0 0 2px #eadcb9;font-size:16px;text-align:left}
#together form button{width:auto;margin:0;padding:10px 14px;font-size:14px;white-space:nowrap}
#together output{display:block;margin-top:6px;font-size:12px;color:#8a4a2c}
#together output:empty{display:none}`

/** Talk while the group gathers: the last lines of the island chat and a field to answer in. */
export const tripChat=(chat:Pick<ReturnType<typeof islandChat>,'log'|'say'|'seen'|'open'>):WaitingTalk=>dialog=>{
 const style=document.createElement('style'),box=document.createElement('section')
 style.textContent=look;document.head.append(style)
 box.className='tripChat';box.setAttribute('aria-label','함께 가는 친구들과 대화')
 box.innerHTML='<ol aria-live="polite"></ol><form><input maxlength="120" autocomplete="off" enterkeyhint="send" placeholder="기다리는 동안 이야기해 봐!" aria-label="보낼 말"><button>보내기</button></form><output></output>'
 dialog.append(box)
 const list=box.querySelector('ol')!,input=box.querySelector('input')!,hint=box.querySelector('output')!
 let composing=false
 function draw(){
  if(!dialog.open)return
  // Lines read here are read; the button outside need not count them again.
  chat.seen()
  list.replaceChildren(...[...chat.log.children].slice(-shown).map(row=>row.cloneNode(true)))
  list.scrollTop=list.scrollHeight
 }
 new MutationObserver(draw).observe(chat.log,{childList:true,subtree:true,characterData:true})
 new MutationObserver(draw).observe(dialog,{attributes:true,attributeFilter:['open']})
 input.addEventListener('compositionstart',()=>{composing=true})
 input.addEventListener('compositionend',()=>{composing=false})
 input.addEventListener('input',()=>{hint.textContent=''})
 function send(){
  if(composing||!input.value.trim())return
  if(chat.say(input.value)){input.value='';hint.textContent=''}
  else hint.textContent='아직 못 보냈어. 연결되면 다시 보내 줘.'
  input.focus({preventScroll:true})
 }
 box.querySelector('form')!.onsubmit=e=>{e.preventDefault();send()}
 input.onkeydown=e=>{
  if(e.isComposing||composing)return
  if(e.key==='Enter'){e.preventDefault();if(!e.repeat)send()}
  // Escape leaves the field first, not the trip.
  if(e.key==='Escape'){e.preventDefault();e.stopPropagation();input.blur()}
 }
 // On the whole page: once the field is left, no part of the window has the focus.
 window.addEventListener('keydown',e=>{
  if(!dialog.open||!chatShortcut(e)||e.target===input||e.code.endsWith('Enter')&&e.target instanceof HTMLButtonElement)return
  e.preventDefault();input.focus({preventScroll:true})
 })
 // A phone's keyboard covers the middle of the page, so the window moves above it.
 const view=window.visualViewport
 function fit(){
  const covered=!!view&&dialog.open&&innerHeight-view.height>120
  dialog.style.margin=covered?view.offsetTop+8+'px auto auto':''
  dialog.style.maxHeight=covered?view.height-16+'px':''
 }
 view?.addEventListener('resize',fit);view?.addEventListener('scroll',fit)
 return {leave(){
  const draft=input.value
  input.value='';hint.textContent='';fit()
  if(!draft.trim())return
  // The group sets off in the middle of a line: finish it in the island chat,
  // which can open once the walk to the pier has put the map away.
  setTimeout(()=>{
   chat.open()
   const field=document.querySelector<HTMLInputElement>('#chatPanel[open] input')
   if(field&&!field.value)field.value=draft
   else if(!field)input.value=draft
  })
 }}
}
