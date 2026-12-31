import {MathUtils,type OrthographicCamera,type PerspectiveCamera} from 'three'
import {figureSlide} from '../../world/land/figure-room.ts'
import {viewHeight,viewWidth} from '../draw/view-size.ts'

const panels='#hudTray,#orderRow .plays,#orderRow .orders,.fieldActions button'
/** Keeps the character beside or above whatever panel is open. */
export function figureRoom(){
 let x=0,y=0,goal={x:0,y:0},looked=-1,slid:PerspectiveCamera|OrthographicCamera|undefined
 return (lens:PerspectiveCamera|OrthographicCamera,t:number,elapsed:number)=>{
  if(typeof document==='undefined')return
  const w=viewWidth(),h=viewHeight()
  // Reading the layout costs a little, so not on every frame.
  if(t-looked>.15||t<looked){
   looked=t
   const boxes=[...document.querySelectorAll('#game :is('+panels+'),#chatPanel[open]')].map(e=>e.getBoundingClientRect()).filter(r=>r.width>0)
   goal=figureSlide(w,h,boxes)
  }
  x=MathUtils.damp(x,goal.x,9,elapsed);y=MathUtils.damp(y,goal.y,9,elapsed)
  if(slid&&slid!==lens){slid.clearViewOffset();slid=undefined}
  if(x>.5||y>.5){lens.setViewOffset(w,h,x,y,w,h);slid=lens}
  else if(slid){slid.clearViewOffset();slid=undefined}
 }
}
