import {wrapHeading} from '../world/stride.ts'
import {adjustOrbit} from '../world/view.ts'

export function walkCamera(canvas:HTMLElement,allowed:()=>boolean){
 let orbit={yaw:0,pitch:0}
 let pointer:{id:number,x:number,y:number,drag:boolean}|undefined
 let ignore=false
 let bearing:number|undefined,goal:number|undefined,hold=0
 function reset(){orbit=adjustOrbit(orbit,0,0,true);bearing=goal=undefined;hold=0}
 // Keep the current bearing while the player steers; remember the last real
 // step so releasing input smoothly settles behind the avatar.
 function follow(base:number,yaw:number,stepping:boolean,elapsed:number,steering=false){
  const dt=Math.min(.1,elapsed)
  if(pointer?.drag)return (bearing??base)+orbit.yaw
  hold=Math.max(0,hold-dt)
  if(stepping&&hold===0){
   bearing=(bearing??base)+orbit.yaw
   orbit.yaw=0
   goal=yaw+Math.PI
  }
  if(!steering&&bearing!==undefined&&goal!==undefined)
   bearing+=wrapHeading(goal-bearing)*(1-Math.exp(-10*dt))
  return (bearing??base)+orbit.yaw
 }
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
  goal=undefined;hold=.8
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
 return {angles:()=>orbit,reset,follow}
}
