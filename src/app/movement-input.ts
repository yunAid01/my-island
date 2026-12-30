import {walkingAxes} from '../world/land/view.ts'

// Movement state only. The caller decides which keyboard events reach this controller.
export function movementInput(pad:HTMLElement,knob:HTMLElement,host:Pick<Window,'onblur'>){
 const keys=new Set<string>()
 let dx=0,dz=0,touch=-1
 function steer(e:PointerEvent){
  if(e.pointerId!==touch)return
  const rect=pad.getBoundingClientRect()
  dx=(e.clientX-rect.left-rect.width/2)/35
  dz=(e.clientY-rect.top-rect.height/2)/35
  const len=Math.max(1,Math.hypot(dx,dz))
  dx/=len;dz/=len
  knob.style.transform='translate('+dx*31+'px,'+dz*31+'px)'
 }
 function reset(){dx=dz=0;touch=-1;knob.style.transform='none';keys.clear()}
 pad.onpointerdown=e=>{touch=e.pointerId;pad.setPointerCapture(touch);steer(e)}
 pad.onpointermove=steer
 pad.onlostpointercapture=reset
 host.onblur=reset
 return {press:(code:string)=>keys.add(code),release:(code:string)=>keys.delete(code),reset,
  axes:()=>walkingAxes(keys,dx,dz)}
}