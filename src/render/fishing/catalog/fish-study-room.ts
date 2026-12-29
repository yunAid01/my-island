import {laterRoom} from '../../../app/later-room.ts'
import type {fishStudy as Study} from './fish-study.ts'

// The 3D stand follows the island's first download. Until it is here nothing
// is open, and the first look waits for it.
export function fishStudyRoom(modal:HTMLDialogElement){
 const room=laterRoom<ReturnType<typeof Study>>(()=>import('./fish-study.ts').then(m=>m.fishStudy(modal)),text=>{
  const line=document.createElement('p');line.setAttribute('role','status');line.textContent=text
  modal.querySelector('.bagBody')?.prepend(line)
 })
 type Room=ReturnType<typeof Study>
 return {
  open:(...args:Parameters<Room['open']>)=>room.use(s=>{if(modal.open)s.open(...args)}),
  opened:()=>room.ready()?.opened()??false,
  draw:(...args:Parameters<Room['draw']>)=>room.ready()?.draw(...args)??false,
  close:()=>{room.ready()?.close()}
 }
}
