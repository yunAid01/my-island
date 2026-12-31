const slack=6
type Hold={id:number,y:number,top:number,at:number,speed:number,moved:boolean}

/** A mouse can push a long page up and down the way a finger does. Touch keeps
 * the browser's own scrolling; parts matching `except` keep their own drag. */
export function dragScroll(host:HTMLElement,except='select,input'){
 let held:Hold|undefined,swallow=false,glide=0
 host.addEventListener('pointerdown',e=>{
  cancelAnimationFrame(glide);swallow=false;held=undefined
  // The scrollbar lies outside the client box and keeps its own drag.
  if(e.pointerType!=='mouse'||e.button||host.scrollHeight<=host.clientHeight||(e.target as Element).closest(except)||
   e.clientX>host.getBoundingClientRect().left+host.clientLeft+host.clientWidth)return
  held={id:e.pointerId,y:e.clientY,top:host.scrollTop,at:e.timeStamp,speed:0,moved:false}
 })
 host.addEventListener('pointermove',e=>{
  if(!held||e.pointerId!==held.id)return
  if(!(e.buttons&1)){held=undefined;return}
  if(!held.moved){
   if(Math.abs(e.clientY-held.y)<slack)return
   held.moved=true;held.y=e.clientY;host.setPointerCapture(e.pointerId);host.classList.add('dragging')
  }
  const before=host.scrollTop
  host.scrollTop=held.top+held.y-e.clientY
  const dt=Math.max(1,e.timeStamp-held.at)
  held.speed=held.speed*.6+(host.scrollTop-before)/dt*.4;held.at=e.timeStamp
 })
 const end=(e:PointerEvent)=>{
  const last=held;held=undefined
  if(!last?.moved)return
  host.classList.remove('dragging')
  // The click that follows a drag must not put clothes on.
  swallow=e.type==='pointerup'
  if(e.type!=='pointerup'||e.timeStamp-last.at>80||matchMedia('(prefers-reduced-motion:reduce)').matches)return
  let speed=last.speed,then=performance.now(),top=host.scrollTop
  const roll=(now:number)=>{
   const dt=Math.min(40,Math.max(0,now-then));then=now
   top+=speed*dt;speed*=Math.exp(-dt/160);host.scrollTop=top
   if(Math.abs(speed)>.02&&host.isConnected)glide=requestAnimationFrame(roll)
  }
  glide=requestAnimationFrame(roll)
 }
 host.addEventListener('pointerup',end)
 host.addEventListener('pointercancel',end)
 host.addEventListener('wheel',()=>cancelAnimationFrame(glide),{passive:true})
 host.addEventListener('click',e=>{if(swallow&&e.detail){e.stopPropagation();e.preventDefault()}swallow=false},true)
 host.addEventListener('dragstart',e=>e.preventDefault())
}
