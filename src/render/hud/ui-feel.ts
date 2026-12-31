import {roomSound} from '../room/room-sound.ts'
import {bagLook} from './bag-look.ts'
import {arrowNav} from './arrow-nav.ts'
import {keyLegend} from './key-legend.ts'

// How the menus feel under the hand: the pointer is a little mitten, whatever
// it rests on swells and chirps, and arrow keys walk from one item to the next.
const key='kkuik.menu.sound'
export function menuSoundOn(read:()=>string|null){
 try{return read()!=='0'}catch{return true}
}
let on=true
export const menuSound=()=>on
export function setMenuSound(next:boolean){
 on=next
 try{localStorage.setItem(key,next?'1':'0')}catch{ /* keep it for this visit */ }
}
const mitten='<path d="M12.5 4.5Q15.5 2.3 17.6 5.3L23 15.5Q26 12.8 28.2 15.6Q31.2 13.6 33 16.8Q36.2 15.8 37.2 19.4Q39.3 27.5 35.6 33L25.8 37.7Q19.6 37 16.6 31.7L9.8 25Q8.4 21.6 11.8 20.9L17 23.2L10.9 9.2Q9.9 6.2 12.5 4.5Z" fill="#fffdf4"/><path d="M35.8 32.4L38.6 37.8L28 43.4L25.4 37.6Z" fill="#e8674f"/><path d="M23 15.5L25.4 20.4M28.2 15.6L30 19.6M33 16.8L34.2 20" fill="none"/>'
const svg=(size:number)=>'<svg xmlns="http://www.w3.org/2000/svg" width="'+size+'" height="'+size+'" viewBox="0 0 46 46" stroke="#5a3f30" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round">'+mitten+'</svg>'
const compact=':is(#game .islandDock button,#game #hudTray button.stamp,#fishBook .pocketGrid button,#fishBook .pocketLinks button,#toolBelt .toolSlots button,#highStreet .photoShelf button,#villageEditor .vStrip button,#isleBuild .bStrip button)'
const css=`
@media(hover:hover) and (pointer:fine){
 :is(button,summary,select,a[href],label):not(:disabled){cursor:url('data:image/svg+xml,${encodeURIComponent(svg(38))}') 11 4,pointer}
 ${compact}:not(:disabled):hover{scale:1.04;z-index:5}
 dialog button:not(:disabled):hover{scale:1.03}
 dialog ${compact}:not(:disabled):hover{scale:1.04}
}
button{transition:scale .16s cubic-bezier(.3,1.9,.5,1)}
${compact}:not(:disabled):focus-visible{scale:1.04;z-index:5}
dialog :is(button,a,summary,select,input,[tabindex='0']):focus-visible{outline:3px solid #f0a23a;outline-offset:2px}
button:not(:disabled):active{scale:.94}
@media(pointer:coarse){${compact}:not(:disabled):active{scale:1.1}}
#fingerTip{position:fixed;left:0;top:0;width:44px;height:44px;pointer-events:none;z-index:99;margin:0;filter:drop-shadow(0 3px 2px #3b261c40);transition:translate .13s ease-out}
#fingerTip[hidden]{display:none}
#fingerTip svg{width:100%;height:100%}
@media(prefers-reduced-motion:reduce){button{transition:none}#fingerTip{animation:none;transition:none}}
`
export function uiFeel(){
 on=menuSoundOn(()=>localStorage.getItem(key))
 const style=document.createElement('style')
 style.textContent=bagLook+css
 document.head.append(style)
 const finger=document.createElement('div')
 finger.id='fingerTip';finger.hidden=true
 finger.setAttribute('aria-hidden','true')
 finger.innerHTML=svg(44)
 let last:Element|null=null,at=-1
 const button=(e:Event)=>{
  const b=e.target instanceof Element?e.target.closest('button'):null
  return b&&!b.disabled?b:null
 }
 function chirp(){
  const now=performance.now()
  // Browsers only allow sound after a first tap or key.
  if(!on||navigator.userActivation?.hasBeenActive===false||now-at<40&&now>=at)return
  at=now
  roomSound([1175,1568],.052,.018)
 }
 document.addEventListener('pointerover',e=>{
  if(e.pointerType!=='mouse')return
  const b=button(e)
  if(b===last)return
  last=b
  if(b)chirp()
 })
 document.addEventListener('pointerdown',e=>{
  rest()
  if(e.pointerType!=='mouse'&&button(e)?.closest('dialog,#hudTray,.islandDock'))chirp()
 })
 // A keyboard has no pointer of its own, so the mitten follows the focus.
 let under:HTMLElement|null=null
 function point(){
  if(!under)return
  const r=under.getBoundingClientRect(),home=finger.parentElement!
  // Inside a tilted or shifted window, fixed places count from that window.
  const o=home!==document.body&&getComputedStyle(home).transform!=='none'?home.getBoundingClientRect():{left:0,top:0}
  finger.style.translate=(r.left-o.left+r.width*.68)+'px '+(r.top-o.top+r.height*.62)+'px'
 }
 const rest=()=>{under=null;finger.hidden=true}
 document.addEventListener('focusin',e=>{
  const b=button(e)
  if(!b||!b.matches(':focus-visible')||!b.closest('dialog,#game>footer')){rest();return}
  under=b
  ;(b.closest('dialog')??document.body).append(finger)
  point();finger.hidden=false
  chirp()
 })
 document.addEventListener('scroll',point,true)
 document.addEventListener('focusout',rest)
 arrowNav();keyLegend()
}
