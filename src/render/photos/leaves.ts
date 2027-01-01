import {sweep} from '../../world/photos/leaf.ts'
import {el} from './look.ts'

// One photo at a time: the picture, a round arrow on either side, and a sweep of the finger.
const arrow=(step:number,flip:(step:number)=>void)=>{
 const b=el('button',{type:'button',className:'pbTurn '+(step<0?'before':'after'),ariaLabel:step<0?'이전 사진':'다음 사진',onclick:()=>flip(step)})
 b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+(step<0?'M15 4.5 7.5 12l7.5 7.5':'M9 4.5l7.5 7.5L9 19.5')+'"/></svg>';return b
}
export function leaf(many:boolean,came:number,flip:(step:number)=>void){
 const stage=el('div',{className:'pbStage pbLeaf',tabIndex:-1},el('p',{className:'pbWait'},'사진을 꺼내는 중이야…'))
 if(many){
  stage.append(arrow(-1,flip),arrow(1,flip))
  let from:{x:number,y:number}|undefined
  stage.onpointerdown=e=>{from=e.isPrimary&&!(e.target as Element).closest('button')?{x:e.clientX,y:e.clientY}:undefined}
  stage.onpointerup=e=>{const step=from?sweep(e.clientX-from.x,e.clientY-from.y):0;from=undefined;if(step)flip(step)}
  stage.onpointercancel=()=>{from=undefined}
 }
 return {stage,show(picture:HTMLCanvasElement){
  stage.querySelector('.pbWait')?.remove();if(came)picture.classList.add(came>0?'fromRight':'fromLeft');stage.prepend(picture)
 }}
}
/** Arrows of a window showing one photo: sideways turns it, up and down walks the buttons. */
export function leafKeys(dialog:HTMLDialogElement,flip:()=>((step:number)=>void)|undefined){
 dialog.addEventListener('keydown',e=>{
  if(dialog.dataset.arrows!=='own'||!e.key.startsWith('Arrow')||e.ctrlKey||e.altKey||e.metaKey)return
  e.preventDefault();e.stopPropagation()
  const side=Number(e.key==='ArrowRight')-Number(e.key==='ArrowLeft'),down=Number(e.key==='ArrowDown')-Number(e.key==='ArrowUp'),turn=flip()
  if(side&&turn){turn(side);return}
  const all=[...dialog.querySelectorAll<HTMLButtonElement>('.pbActs button:not(:disabled),.pbHead button')].sort((a,b)=>Number(!!a.closest('.pbHead'))-Number(!!b.closest('.pbHead'))),at=all.indexOf(document.activeElement as HTMLButtonElement),step=side||down
  if(all.length)all[at<0?(step>0?0:all.length-1):(at+step+all.length)%all.length]!.focus()
 })
}
