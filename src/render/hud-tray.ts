// Everything that is not needed on a walk lives in one drawer. The buttons are
// the original elements, moved here, so their handlers and shortcuts still work.
import {menuPhoto} from './menu-photo.ts'
import {menuSound,setMenuSound,uiFeel} from './ui-feel.ts'
import {musicOn,setMusic} from './music/music-setting.ts'

export const trayOrder=['openIsleMap','openAtlas','mapBtn','portGuide','residents','quests','openPost','crew','play','wave','fish','zoom','switch','graphicsQuality','leave'] as const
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
 const pin=document.createElement('button')
 pin.id='pinTray';pin.type='button'
 const more=document.createElement('button')
 more.id='hudMore';more.type='button'
 more.setAttribute('aria-controls','hudTray')
 more.innerHTML=menuPhoto('hudMore')+'<span>더보기</span>'
 const title=document.createElement('b')
 title.textContent='섬 메뉴'
 const sound=document.createElement('button')
 sound.id='menuSound';sound.type='button'
 const tune=()=>{
  sound.textContent=menuSound()?'소리 켬':'소리 끔'
  sound.setAttribute('aria-pressed',String(menuSound()))
  sound.setAttribute('aria-label','효과음')
 }
 const music=document.createElement('button')
 music.id='menuMusic';music.type='button'
 const hum=()=>{
  music.textContent=musicOn()?'음악 켬':'음악 끔'
  music.setAttribute('aria-pressed',String(musicOn()))
  music.setAttribute('aria-label','섬 음악')
 }
 music.onclick=()=>{setMusic(!musicOn());hum()}
 sound.onclick=()=>{setMenuSound(!menuSound());tune()}
 uiFeel();tune();hum()
 tray.append(title,sound,music,pin)
 for(const id of trayOrder){
  const button=document.getElementById(id)
  if(button)tray.append(button)
 }
 const scenic=document.getElementById('scenicHud')
 if(scenic)tray.append(scenic)
 dock.before(tray)
 dock.append(more)
 let pinned=pinnedMenu(()=>localStorage.getItem(key))
 function open(on:boolean){
  game.classList.toggle('trayOpen',on)
  more.setAttribute('aria-expanded',String(on))
 }
 function mark(){
  pin.textContent=pinned?'고정됨':'늘 펼치기'
  pin.setAttribute('aria-pressed',String(pinned))
 }
 const shown=()=>game.classList.contains('trayOpen')
 more.onclick=()=>{
  // Folding by hand also lets go of the pin, otherwise it would spring back.
  if(shown()&&pinned)pin.click()
  open(!shown())
 }
 pin.onclick=()=>{
  pinned=!pinned
  try{localStorage.setItem(key,pinned?'1':'0')}catch{ /* keep it for this visit */ }
  mark()
 }
 tray.addEventListener('click',e=>{
  if(!pinned&&e.target instanceof Element&&e.target.closest('button.stamp'))open(false)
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
