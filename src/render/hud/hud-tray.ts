// Everything that is not needed on a walk lives in one drawer. The buttons are
// the original elements, moved here, so their handlers and shortcuts still work.
import {sprout} from './kkutendo.ts'
import {uiFeel} from './ui-feel.ts'
import {playBar} from './play-bar.ts'

export const trayOrder=['openIsleMap','openAtlas','mapBtn','portGuide','residents','quests','openPost','zoom','graphicsQuality','bugReport','scenicHud','deskMode','leave'] as const
const key='kkuik.menu.pinned'
export function pinnedMenu(read:()=>string|null){
 try{return read()==='1'}catch{return false}
}

export function hudTray(){
 const game=document.getElementById('game')!,dock=game.querySelector('.islandDock')
 if(!dock)return
 const tray=document.createElement('div')
 tray.id='hudTray'
 tray.setAttribute('role','group')
 tray.setAttribute('aria-label','섬 메뉴')
 const pin=document.getElementById('pinTray')!
 const more=document.createElement('button')
 more.id='hudMore';more.type='button'
 more.setAttribute('aria-controls','hudTray')
 more.innerHTML=sprout+'<span>꾸텐도</span>'
 const title=document.createElement('b')
 title.innerHTML=sprout+'꾸텐도'
 uiFeel()
 tray.append(title)
 for(const id of trayOrder){
  const button=document.getElementById(id)
  if(button)tray.append(button)
 }
 playBar()
 dock.before(tray)
 dock.append(more)
 let pinned=pinnedMenu(()=>localStorage.getItem(key))
 function open(on:boolean){
  game.classList.toggle('trayOpen',on)
  more.setAttribute('aria-expanded',String(on))
  more.querySelector('span')!.textContent=on?'닫기':'꾸텐도'
 }
 function mark(){
  pin.setAttribute('aria-pressed',String(pinned))
  game.classList.toggle('trayPinned',pinned)
 }
 const shown=()=>game.classList.contains('trayOpen')
 more.onclick=e=>{
  // Folding by hand also lets go of the pin, otherwise it would spring back.
  if(shown()&&pinned){pin.click();return}
  open(!shown())
  if(shown()&&!e.detail)tray.querySelector<HTMLButtonElement>('#openIsleMap')?.focus()
 }
 pin.onclick=()=>{
  pinned=!pinned
  try{localStorage.setItem(key,pinned?'1':'0')}catch{ /* keep it for this visit */ }
  mark();open(pinned)
 }
 tray.addEventListener('click',e=>{
  if(pinned||!(e.target instanceof Element)||!e.target.closest('button.stamp,#deskMode'))return
  open(false)
  const panel=document.querySelector('dialog[open]')
  const restore=()=>{if(!shown()&&!document.querySelector('dialog[open]'))more.focus({preventScroll:true})}
  if(panel)panel.addEventListener('close',restore,{once:true})
  else restore()
 })
 document.getElementById('view')?.addEventListener('pointerdown',()=>{if(!pinned)open(false)})
 // Capture, so Escape folds the drawer first and does nothing else.
 window.addEventListener('keydown',e=>{
  if(e.key!=='Escape'||pinned||!shown()||document.querySelector('dialog[open]'))return
  e.stopImmediatePropagation()
  open(false);more.focus()
 },true)
 mark();open(pinned)
 let wasOpen=false
 return {scenic(on:boolean){
  // A temporary scenic view must never undo the user's persisted pin.
  if(on){wasOpen=shown();open(false)}
  else open(wasOpen)
 }}
}
