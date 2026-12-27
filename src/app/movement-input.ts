import {walkingAxes} from '../world/view.ts'
import {headingWalk} from '../world/heading-walk.ts'

// Movement state only. The caller decides which keyboard events reach this controller.
export function movementInput(pad:HTMLElement,knob:HTMLElement,host:Pick<Window,'onblur'>){
 const keys=new Set<string>()
 let dx=0,dz=0,touch=-1,reverse=false
 const heading=headingWalk()
 function steer(e:PointerEvent){
  if(e.pointerId!==touch)return
  const rect=pad.getBoundingClientRect()
  dx=(e.clientX-rect.left-rect.width/2)/35
  dz=(e.clientY-rect.top-rect.height/2)/35
  const len=Math.max(1,Math.hypot(dx,dz))
  dx/=len;dz/=len
  knob.style.transform='translate('+dx*31+'px,'+dz*31+'px)'
 }
 function reset(){dx=dz=0;touch=-1;reverse=false;heading.reset();knob.style.transform='none';keys.clear()}
 pad.onpointerdown=e=>{touch=e.pointerId;pad.setPointerCapture(touch);steer(e)}
 pad.onpointermove=steer
 pad.onlostpointercapture=reset
 host.onblur=reset
 return {press:(code:string)=>{if(code==='ArrowDown'&&!keys.has(code))reverse=true;return keys.add(code)},release:(code:string)=>keys.delete(code),reset,
  axes:()=>walkingAxes(keys,dx,dz),
  heading(yaw:number,dt:number,enabled:boolean){
   const back=reverse;reverse=false
   const free=touch!==-1||['KeyW','KeyA','KeyS','KeyD'].some(code=>keys.has(code))
   return heading({forward:keys.has('ArrowUp'),turn:Number(keys.has('ArrowRight'))-Number(keys.has('ArrowLeft')),reverse:back},yaw,dt,enabled&&!free)??(enabled&&!free&&keys.has('ArrowDown')?{x:0,z:0,yaw}:undefined)
  }}
}