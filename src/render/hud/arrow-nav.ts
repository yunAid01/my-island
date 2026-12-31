import {nearest,neighbour,type Box} from './arrow-pick.ts'
// Arrow keys walk through every open window and the menu drawer; Space and
// Enter press what they rest on. A window needs no key handling of its own.
// Where the arrows already do something (a board, a piece of furniture, a
// character walking about) that part says data-arrows="own" and is left alone.
const items='button,a[href],input:not([type=hidden]),select,textarea,summary,[tabindex="0"]'
const owners='[data-arrows=own],[role=application],#office,#retreat.route-walk,#villageEditor,#isleBuild:has(.bHand:not([hidden])),#roomDecor.arranging:has([data-move]:not(:disabled))'
// Rows of things to choose from, inside windows where the arrows move something else.
export const rows='#villageEditor .vStrip,#isleBuild .bStrip'
// The drawer and the button groups beside it (pet orders and the like) are one place.
const drawer='#hudTray',buttons='#game>footer'
let byKey=false
const kept=new WeakMap<Element,Box>(),steered=new WeakSet<Element>()

const boxOf=(e:Element)=>((e instanceof HTMLInputElement&&/radio|checkbox/.test(e.type)&&e.closest('label'))||e).getBoundingClientRect()
const seen=(e:Element)=>!e.matches(':disabled')&&!e.closest('[inert]')&&e.checkVisibility({visibilityProperty:true})&&boxOf(e).width>2
const closing=(e:Element)=>/^[\s×✕]*(닫기)?[\s×✕]*$/.test(e.textContent??'')||/닫기$/.test(e.getAttribute('aria-label')??'')
const text=(e:Element)=>e instanceof HTMLTextAreaElement||e instanceof HTMLElement&&e.isContentEditable
// A single line has no use for up and down, so those still lead out of it.
const field=(e:Element)=>e instanceof HTMLSelectElement||e instanceof HTMLInputElement&&!/radio|checkbox|button|submit/.test(e.type)

// A list folded out of its field has arrows of its own.
const unfolded=(()=>{try{document.querySelector(':open');return ':open'}catch{return ''}})
const picking=(e:Element)=>e instanceof HTMLOptionElement||e instanceof HTMLSelectElement&&!!unfolded()&&e.matches(unfolded())

/** The window in front, if any. The one with the focus was opened last. */
export function frontWindow(){
 const open=[...document.querySelectorAll<HTMLDialogElement>('dialog:modal')]
 return open.find(d=>d.contains(document.activeElement))??open.at(-1)
}
const owned=(at:Element|undefined,dialog:Element)=>at?!!at.closest(owners)&&!at.closest(rows):
 dialog.matches(owners)||[...dialog.querySelectorAll(owners)].some(e=>!e.closest('[inert]')&&e.checkVisibility())
/** Whether the arrows of this window belong to something other than its buttons. */
export function ownArrows(dialog:HTMLElement){
 const at=document.activeElement
 return owned(at&&at!==dialog&&dialog.contains(at)?at:undefined,dialog)
}
/** The menu buttons, while the arrows walk through them instead of the island. */
export function openDrawer(){
 const all=document.querySelector<HTMLElement>(buttons),at=document.activeElement
 return all?.contains(at)&&(byKey||at?.id==='hudMore'&&all.closest('.trayOpen'))?all:undefined
}
// K goes to the menu buttons, and away again; the arrows walk the island otherwise.
function menuKey(e:KeyboardEvent){
 if(e.repeat||frontWindow()||e.target instanceof Element&&e.target.closest('input,textarea,select,[contenteditable=true]'))return
 const tray=document.querySelector<HTMLElement>(drawer),more=document.getElementById('hudMore')
 if(!tray)return
 if(openDrawer()){leaveDrawer();return}
 if(!tray.checkVisibility())more?.click()
 const to=choices(tray,undefined).find(b=>b.id!=='pinTray')
 if(to){byKey=true;pick(to);e.preventDefault();e.stopImmediatePropagation()}
}
function leaveDrawer(){byKey=false;(document.activeElement as HTMLElement|null)?.blur()}
function choices(scope:HTMLElement,at:Element|undefined){
 const row=at?.closest(rows)
 return [...(row??scope).querySelectorAll<HTMLElement>(items)].filter(e=>e!==at&&seen(e)&&(row||!e.closest(owners)))
}
function pick(e:HTMLElement){
 e.focus({preventScroll:true});e.scrollIntoView({block:'nearest',inline:'nearest'})
}
// Where to begin: beside the last place, on what is chosen now, or on the first thing that is not the way out.
function first(scope:HTMLElement,all:HTMLElement[],fresh=false){
 const old=fresh?undefined:kept.get(scope)
 if(old)return all[nearest(old,all.map(boxOf))]
 return all.find(e=>e.matches('[aria-pressed=true],[aria-selected=true],[aria-current]:not([aria-current=false])'))??all.find(e=>!closing(e))??all[0]
}
function scroller(e:Element){
 for(let p:Element|null=e;p;p=p.parentElement)if(p.scrollHeight>p.clientHeight+4&&/auto|scroll/.test(getComputedStyle(p).overflowY))return p
}
function step(scope:HTMLElement,at:HTMLElement|undefined,dx:number,dz:number){
 const all=choices(scope,at),begun=steered.has(scope)
 steered.add(scope)
 if(!at||!begun&&closing(at)&&at.closest('dialog')){const e=first(scope,all,!begun);if(e)pick(e);return}
 const from=boxOf(at),boxes=all.map(boxOf)
 let i=neighbour(from,boxes,dx,dz)
 // Past the end of a line the next line follows, as when reading.
 if(i<0&&dx){
  const after=all.findIndex(e=>at.compareDocumentPosition(e)&Node.DOCUMENT_POSITION_FOLLOWING)
  i=dx>0?after:(after<0?all.length:after)-1
 }
 if(i<0&&dz)i=neighbour(from,boxes,dx,dz,true)
 // A long page is read on the way to a button further down.
 const page=dz?scroller(at)??scroller(scope)??[...scope.querySelectorAll('*')].find(e=>e.contains(at)===false&&scroller(e)===e&&e.checkVisibility()):undefined
 if(page){
  const view=page.getBoundingClientRect(),to=boxes[i],left=dz>0?page.scrollHeight-page.clientHeight-page.scrollTop:page.scrollTop
  if(left>4&&(!to||(dz>0?to.top-view.bottom:view.top-to.top-to.height)>view.height*.5)){page.scrollBy({top:dz*view.height*.6,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});return}
 }
 if(i>=0)pick(all[i]!)
}
/** Handles one key of the window in front. True when nothing else should see it. */
export function arrowKey(e:KeyboardEvent){
 const press=e.code==='Space'||e.key==='Enter',arrow=e.key.startsWith('Arrow')
 if(!press&&!arrow||e.defaultPrevented||e.isComposing||e.ctrlKey||e.altKey||e.metaKey)return false
 const dialog=frontWindow(),scope=dialog??openDrawer()
 if(!scope)return false
 const active=document.activeElement,at=active instanceof HTMLElement&&active!==scope&&scope.contains(active)?active:undefined
 if(dialog&&owned(at,dialog))return false
 if(at&&(picking(at)||text(at)||field(at)&&(press||!/Up|Down/.test(e.key))))return false
 if(press){
  if(!at||!at.matches('button,a[href],summary,input'))return false
  // The press that opened the window, still held down, must not choose anything.
  if(!e.repeat){
   // Someone still talking is heard out first.
   ;(scope.querySelector<HTMLElement>('[data-skip]:not([hidden])')??at).click()
   if(!dialog){
    // A group just folded out is there to be walked into.
    const out=at.getAttribute('aria-expanded')==='true'
    byKey=out
    if(!out){if(document.activeElement===at)at.blur()}
    else if(!scope.contains(document.activeElement))pick(at)
   }
   requestAnimationFrame(()=>{
    // A page drawn anew takes its button along; the place is kept.
    if(frontWindow()!==scope||scope.contains(document.activeElement)&&document.activeElement!==scope)return
    if(kept.has(scope)&&!ownArrows(scope)){const next=first(scope,choices(scope,undefined));if(next)pick(next)}
   })
  }
 }else{
  if(!dialog)byKey=true
  step(scope,at,Number(e.key==='ArrowRight')-Number(e.key==='ArrowLeft'),Number(e.key==='ArrowDown')-Number(e.key==='ArrowUp'))
 }
 e.preventDefault();e.stopImmediatePropagation()
 return true
}
export function arrowNav(){
 document.addEventListener('focusin',e=>{
  const at=e.target as Element,scope=at.closest('dialog,'+buttons)
  if(scope&&at!==scope)kept.set(scope,at.getBoundingClientRect())
 })
 // A window opened again starts afresh.
 document.addEventListener('close',e=>{const d=e.target as Element;kept.delete(d);steered.delete(d)},true)
 window.addEventListener('pointerdown',()=>{byKey=false},true)
 window.addEventListener('keydown',e=>{
  if(arrowKey(e)||e.isComposing||e.ctrlKey||e.altKey||e.metaKey)return
  if(e.code==='KeyK')menuKey(e)
  else if(e.key==='Escape'&&!frontWindow()&&openDrawer())leaveDrawer()
 },true)
}
