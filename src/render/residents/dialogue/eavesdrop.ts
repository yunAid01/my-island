import type {Remark} from '../../../world/residents/dialogue/resident-chatter.ts'
import {finishLine,speakLine} from '../../talk-text.ts'
const colours=['#2f7f58','#b04a3c','#8a5a1f','#b9506f','#2b6f86'] as const
// The round talk drop, passed back and forth between the neighbours themselves.
export function eavesdrop(names:readonly string[],reset:()=>void){
 const dialog=document.createElement('dialog')
 dialog.id='earTalk';dialog.setAttribute('aria-labelledby','earName')
 dialog.innerHTML='<div><b id="earName"></b></div><p aria-live="polite"></p><button class="away" type="button">살금살금 물러나기</button>'
 document.body.append(dialog)
 const title=dialog.querySelector('b')!,text=dialog.querySelector('p')!,teaButton=document.createElement('button')
 teaButton.type='button';teaButton.textContent='효선 · 혜린과 차 마시기';teaButton.hidden=true;dialog.append(teaButton)
 let lines:readonly Remark[]=[],index=0,started=0,length=0,members:readonly number[]=[]
 function show(){
  const {who,text:words}=lines[index]!
  title.textContent=names[who]!;dialog.style.setProperty('--voice',colours[who]!)
  started=performance.now();length=speakLine(text,words)
 }
 const close=()=>dialog.close()
 function next(){
  if(finishLine(text,started,length))return
  if(++index>=lines.length)close();else show()
 }
 dialog.onclick=next
 dialog.querySelector('button')!.onclick=e=>{e.stopPropagation();close()}
 dialog.addEventListener('close',reset)
 dialog.addEventListener('keydown',e=>{
  e.stopPropagation()
  if((e.code==='Space'||e.code==='Enter')&&!e.repeat&&e.target===dialog){e.preventDefault();next()}
 })
 return {
  open:()=>dialog.open,close,
  start(group:readonly number[],script:readonly Remark[],tea?:()=>boolean){
   if(dialog.open||!script.length)return
   reset();members=group;lines=script;index=0
   teaButton.hidden=!tea;teaButton.disabled=false;teaButton.onclick=e=>{e.stopPropagation();if(tea?.()){teaButton.disabled=true;teaButton.textContent='함께 한 모금!'}};teaButton.textContent='효선 · 혜린과 차 마시기'
   dialog.showModal();dialog.tabIndex=-1;dialog.focus();show()
  },
  // Who is talking and how it sounds, for the two bodies in the scene.
  now(){
   if(!dialog.open)return
   const age=performance.now()-started,{who,mood}=lines[index]!
   return {members,who,mood,line:index,seconds:age/1000,speaking:age<length&&!text.classList.contains('spoken')}
  }
 }
}
