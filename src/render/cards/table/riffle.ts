import type {TableCard} from './card-table.ts'
import {riffleSound} from './card-sound.ts'

// Thumbing along a friend's fan: the card under the finger rises, its
// neighbours lean away, and letting go takes it.
export function wave(cards:readonly TableCard[],hover:string,at:{seat:number,slot:number}){
 const over=hover?cards.find(c=>c.key===hover)?.at:undefined
 if(!over||!('slot'in over)||over.seat!==at.seat)return {lift:0,push:0}
 const d=at.slot-over.slot,near=Math.max(0,1-Math.abs(d)/3)
 return {lift:.21*near*near,push:Math.sign(d)*.055*near}
}
export function riffle(b:HTMLElement,o:{at:(x:number,y:number)=>{id:string,pick:()=>void}|undefined,point:(id:string)=>void,box:HTMLElement}){
 let finger=-1,last=''
 const over=(e:PointerEvent)=>{
  const found=o.at(e.clientX,e.clientY)
  if(found&&found.id!==last){last=found.id;o.point(last);riffleSound();navigator.vibrate?.(6)}
  if(!found){last='';o.point('')}
  return found
 }
 b.onpointerdown=e=>{if(e.button||finger>=0)return;finger=e.pointerId;last='';b.setPointerCapture(finger);over(e)}
 b.onpointermove=e=>{if(e.pointerId===finger)over(e)}
 b.onpointerup=e=>{
  if(e.pointerId!==finger)return
  finger=-1;const found=over(e);o.point('')
  // The browser's own click would take the card where the finger began.
  b.dataset.dragged='';setTimeout(()=>delete b.dataset.dragged,0)
  found?.pick()
 }
 b.onpointercancel=()=>{finger=-1;o.point('')}
}
