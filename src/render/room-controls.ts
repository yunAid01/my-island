import { muteRoom,roomSound } from './room-sound.ts'
import { css } from './room/style.ts'
export function roomControls(exit:()=>void,switchRoom:(n:number)=>void){
 const style=document.createElement('style')
 style.textContent=css
 document.head.append(style)
 const leave=document.createElement('button'),extra=document.createElement('button'),hint=document.createElement('output')
 leave.id='roomLeave';leave.textContent='집 나가기';leave.onclick=exit
 extra.id='roomExtra';hint.id='roomAdvice'
 for(const node of [leave,extra,hint])node.className='roomPlay'
 const controls=document.createElement('div'),rooms=document.createElement('select'),audio=document.createElement('button')
 controls.id='roomControls';controls.className='roomPlay'
 rooms.setAttribute('aria-label','방 이동')
 rooms.onchange=()=>switchRoom(Number(rooms.value))
 controls.onkeydown=e=>e.stopPropagation()
 audio.textContent='소리 끄기'
 audio.onclick=()=>{audio.textContent=muteRoom()?'소리 켜기':'소리 끄기';roomSound()}
 return {leave,extra,hint,controls,rooms,audio}
}
