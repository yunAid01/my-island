/** F or the button on the screen, told apart into going down and coming up, so
 * that a shot can be held. The game's own handler still calls `tap`. */
export function pressing(down:()=>void,up:()=>void,wanted:()=>boolean){
 let key=false,repeat=false,finger=false,lifted=-Infinity
 const release=()=>{if(key||finger)up();key=finger=false}
 if(typeof window!=='undefined'){
  window.addEventListener('keydown',e=>{if(e.code==='KeyF'){repeat=e.repeat;if(!e.repeat)key=true}},true)
  window.addEventListener('keyup',e=>{if(e.code==='KeyF'&&key){key=false;up()}})
  window.addEventListener('blur',release)
  const button=document.getElementById('use')
  button?.addEventListener('pointerdown',e=>{if(!wanted()||e.button||!e.isPrimary)return;finger=true;button.setPointerCapture(e.pointerId);down()})
  for(const end of ['pointerup','pointercancel'] as const)button?.addEventListener(end,()=>{if(finger){finger=false;lifted=performance.now();up()}})
 }
 return {tap(){
  // A tap that ended just now was already played; a held key repeats itself.
  if(performance.now()-lifted<400||key&&repeat)return
  down();if(!key)up()
 }}
}
