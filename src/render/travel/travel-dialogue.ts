import type {Remark} from '../../world/residents/dialogue/resident-chatter.ts'
import {finishLine,speakLine} from '../talk/talk-text.ts'
const colours=['#2f7f58','#b04a3c','#8a5a1f','#b9506f','#2b6f86'] as const
export type Voice={members:readonly number[],who:number,mood?:Remark['mood'],line:number,seconds:number,speaking:boolean}
// `ask` is a question: only its answers and leaving are offered.
// `run` may return words to stay on the page with, such as a shared sip of tea.
export type TalkAction={text:string,run:()=>void|string,stays?:boolean}
type Scene={names:readonly string[],members:readonly number[],lines:readonly Remark[],reset:()=>void,leave?:string,last?:string,actions?:readonly TalkAction[],ask?:boolean}
// One round talk drop serves every island: friends passing it back and forth,
// or a single neighbour telling the player something. Lines already read can
// be turned back to, like the pages of a letter.
function talkBox(){
 const dialog=document.createElement('dialog')
 dialog.id='earTalk';dialog.setAttribute('aria-labelledby','earName')
 dialog.innerHTML='<div><b id="earName"></b><span class="turn" aria-hidden="true"></span></div><p aria-live="polite"></p><div class="pages"><button class="back" type="button">이전</button><button class="away" type="button"></button><button class="on" type="button"></button></div>'
 document.body.append(dialog)
 const title=dialog.querySelector('b')!,text=dialog.querySelector('p')!,turn=dialog.querySelector<HTMLElement>('.turn')!,row=dialog.querySelector('.pages')!
 const [back,away,on]=['.back','.away','.on'].map(k=>dialog.querySelector<HTMLButtonElement>(k)!) as [HTMLButtonElement,HTMLButtonElement,HTMLButtonElement]
 let scene:Scene|undefined,index=0,started=0,length=0,owner:object|undefined
 function show(){
  const {who,text:words}=scene!.lines[index]!
  title.textContent=scene!.names[who]!;dialog.style.setProperty('--voice',colours[who%colours.length]!)
  turn.textContent=index+1+' / '+scene!.lines.length
  back.disabled=!index
  on.textContent=index+1<scene!.lines.length?'다음':scene!.last??'끝'
  if(dialog.contains(document.activeElement))lead()
  started=performance.now();length=speakLine(text,words)
 }
 // The arrows walk along the answers; the likeliest one is held from the start.
 function lead(){
  const at=document.activeElement
  if(at===dialog||at instanceof HTMLButtonElement&&(at.disabled||at.hidden))(on.hidden?row.querySelector<HTMLButtonElement>('.more')??away:on).focus()
 }
 // The browser reports a closed dialog a little late, by which time the next
 // talk may already be open, so letting go happens here and only once.
 const release=()=>{const done=scene;scene=undefined;owner=undefined;done?.reset()}
 const close=()=>{dialog.close();release()}
 function next(){
  if(finishLine(text,started,length))return
  if(scene!.ask)return
  if(index+1>=scene!.lines.length)close();else{index++;show()}
 }
 function previous(){if(index){index--;show();text.classList.add('spoken')}}
 dialog.onclick=e=>{if(!(e.target as Element).closest('button'))next()}
 back.onclick=previous;on.onclick=next;away.onclick=close
 dialog.addEventListener('close',()=>{if(!dialog.open)release()})
 dialog.addEventListener('keydown',e=>{
  e.stopPropagation()
  if((e.code==='Space'||e.code==='Enter')&&!e.repeat&&e.target===dialog){e.preventDefault();next()}
 })
 return {
  close,busy:()=>dialog.open,open:(me:object)=>dialog.open&&owner===me,
  start(me:object,play:Scene){
   if(dialog.open||!play.lines.length)return false
   play.reset();owner=me;scene=play;index=0
   away.textContent=play.leave??'살금살금 물러나기'
   back.hidden=on.hidden=turn.hidden=!!play.ask
   for(const b of row.querySelectorAll('.more'))b.remove()
   for(const action of play.actions??[]){
    const b=document.createElement('button');b.className='more';b.type='button';b.textContent=action.text
    b.onclick=()=>{
      if(action.stays){const said=action.run();if(said){b.textContent=said;b.disabled=true}}
      else{close();action.run()}
     }
    row.insertBefore(b,on)
   }
   dialog.showModal();dialog.tabIndex=-1;dialog.focus();show()
   return true
  },
  // Who is talking and how it sounds, for the bodies in the scene.
  now(me:object):Voice|undefined{
   if(!dialog.open||owner!==me||!scene)return
   const age=performance.now()-started,{who,mood}=scene.lines[index]!
   return {members:scene.members,who,mood,line:index,seconds:age/1000,speaking:age<length&&!text.classList.contains('spoken')}
  }
 }
}
let box:ReturnType<typeof talkBox>|undefined
export function travelDialogue(){
 const me={},open=()=>!!box?.open(me)
 // The page gets its dialog only when somebody first has something to say.
 return {open,close:()=>{if(open())box!.close()},start:(scene:Scene)=>(box??=talkBox()).start(me,scene),now:()=>box?.now(me)}
}
