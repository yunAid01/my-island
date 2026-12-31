import {touch} from '../../render/hud/key-label.ts'

/** How long the button is kept down before the bed goes. */
export const holdFor=900
export type Clearing={at:{x:number,z:number},run:()=>void}
const css=`
#game #clearBed{background:linear-gradient(#e9a08c,#e9a08c) 0/0 100% no-repeat #fbe7dc;color:#7b3527;white-space:nowrap;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;touch-action:none}
#game #clearBed.held{background-size:100% 100%;transition:background-size ${holdFor}ms linear}
`
// Giving a bed back to the lawn stands beside sowing, but takes a long press, so
// a stray tap or key does nothing. Letting go or stepping away calls it off.
export function clearBed(){
 const style=document.createElement('style');style.textContent=css;document.head.append(style)
 const button=document.createElement('button');button.id='clearBed';button.hidden=true
 button.textContent=touch?'꾹 눌러 밭 없애기':'U 꾹 · 밭 없애기'
 document.getElementById('quick')!.before(button)
 let bed:Clearing|undefined,held:Clearing|undefined,timer:ReturnType<typeof setTimeout>|undefined,asked=0
 function stop(){clearTimeout(timer);held=undefined;button.classList.remove('held')}
 function start(){
  // Not asked lately: some other place or window has taken over the screen.
  if(held||!bed||button.hidden||performance.now()-asked>600)return
  held=bed;button.classList.add('held')
  timer=setTimeout(()=>{const done=held;stop();done?.run()},holdFor)
 }
 button.addEventListener('pointerdown',e=>{if(!e.button)start()})
 button.addEventListener('contextmenu',e=>e.preventDefault())
 for(const type of ['pointerup','pointercancel','blur'])window.addEventListener(type,stop)
 button.addEventListener('pointerleave',stop)
 window.addEventListener('keyup',e=>{if(e.code==='KeyU')stop()})
 window.addEventListener('keydown',e=>{
  if(e.code!=='KeyU'||e.repeat||e.ctrlKey||e.metaKey||e.altKey||e.isComposing||button.hidden)return
  if((e.target as HTMLElement|null)?.closest?.('input,textarea,select,[contenteditable]')||document.querySelector('dialog[open]'))return
  e.preventDefault();start()
 })
 return {
  /** Asked every frame: the empty bed in reach, or nothing. */
  offer(next?:Clearing){
   bed=next;asked=performance.now()
   if(button.hidden===!!next)button.hidden=!next
   if(held&&(held.at.x!==next?.at.x||held.at.z!==next.at.z))stop()
  },
  /** The bed about to go, to be marked on the ground. */
  marked:()=>held?.at
 }
}
