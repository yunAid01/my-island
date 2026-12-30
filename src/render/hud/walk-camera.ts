import {adjustOrbit} from '../../world/land/view.ts'

export function walkCamera(canvas:HTMLElement,allowed:()=>boolean){
 let orbit={yaw:0,pitch:0}
 let pointer:{id:number,x:number,y:number,drag:boolean}|undefined
 let ignore=false
 function reset(){orbit=adjustOrbit(orbit,0,0,true)}
 canvas.addEventListener('pointerdown',e=>{
  if(!e.isPrimary||e.button!==0)return
  ignore=false
  if(allowed())pointer={id:e.pointerId,x:e.clientX,y:e.clientY,drag:false}
 })
 canvas.addEventListener('pointermove',e=>{
  if(!pointer||pointer.id!==e.pointerId||!allowed())return
  const dx=e.clientX-pointer.x,dy=e.clientY-pointer.y
  if(!pointer.drag&&Math.hypot(dx,dy)<6)return
  if(!pointer.drag)canvas.setPointerCapture(e.pointerId)
  pointer={id:e.pointerId,x:e.clientX,y:e.clientY,drag:true}
  orbit=adjustOrbit(orbit,dx,dy)
  ignore=true
 })
 function release(e:PointerEvent){
  if(pointer?.id===e.pointerId)pointer=undefined
 }
 canvas.addEventListener('pointerup',release)
 canvas.addEventListener('pointercancel',release)
 canvas.addEventListener('lostpointercapture',release)
 canvas.addEventListener('click',e=>{if(ignore){e.stopImmediatePropagation();ignore=false}},true)
 canvas.addEventListener('dblclick',()=>{if(allowed())reset()})
 return {angles:()=>orbit,reset}
}
