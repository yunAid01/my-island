import {bottaHomes,conversationBeat} from '../../../world/residents/botta/botta-village.ts'
import {mountLivingClues} from '../dialogue/living-controls.ts'
import type {Topic} from '../../../world/talk/botta-talk.ts'
import {finishLine,speakLine} from '../../talk/talk-text.ts'
export type Host=typeof bottaHomes[number]
type Page={host:Host,text:string,pair?:boolean}
// Their card reads like a letter: every line can be turned back to, a question
// adds the answer and the friend's remark, and there is always another story.
export function visitCard(again:(h:Host)=>{lines:readonly string[],topics:readonly Topic[]},spoke:()=>void){
 const panel=document.createElement('dialog')
 panel.id='bottaVisit'
 panel.setAttribute('aria-labelledby','bottaTitle')
 panel.innerHTML=`<style>
 body:has(#bottaVisit[open]) #game>:not(canvas){visibility:hidden}
 #bottaVisit{margin:auto auto max(4dvh,env(safe-area-inset-bottom));width:min(424px,94vw);color:#493025;border:3px solid #fffcf1;border-radius:24px;padding:14px 18px;background:#fff3c8;box-shadow:0 6px #e8b968}
 #bottaVisit::backdrop{background:linear-gradient(transparent 54%,#17353066)}
 #bottaVisit .clapper{display:flex;align-items:center;gap:12px}
 #bottaVisit h2{margin:0 auto 0 0;font-size:18px;letter-spacing:-.04em}
 #bottaVisit small{font-size:12px;color:#976032;font-weight:700}
 #bottaVisit button:focus-visible{outline:3px solid #ac4a2c;outline-offset:2px}
 #bottaVisit p{margin:8px 0 12px;word-break:keep-all;line-height:1.5;font-size:15px}
 #bottaVisit button{box-shadow:none;padding:9px 14px;font-size:14px;background:#fffefa;color:#59342a}
 #bottaVisit .picks,#bottaVisit .little-secrets{display:flex;gap:7px;flex-wrap:wrap}
 #bottaVisit .picks button{flex:1;background:#216958;color:white;padding:10px 4px;word-break:keep-all}
 #bottaVisit .turns{display:flex;gap:7px;margin-top:9px}
 #bottaVisit .turns button{flex:1}
 #bottaVisit .turns button:disabled{opacity:.45}
 #bottaVisit .picks button[aria-pressed=true]{background:#ad392a}
 @media(max-height:475px){#bottaVisit{padding:6px 12px}#bottaVisit p{margin:4px 0}#bottaVisit .turns{position:absolute;top:16px;right:104px;margin:0}#bottaVisit .turns button{flex:none;padding:9px 12px}}
 </style><div class="clapper"><h2 id="bottaTitle"></h2><button>닫기</button></div><small></small>
 <p aria-live="polite"></p><div class="picks"></div><div class="little-secrets"></div><div class="turns"><button type="button">이전</button><button type="button">다음</button></div>`
 document.body.append(panel)
 const line=panel.querySelector('p')!,choices=panel.querySelector('.picks')!
 const [back,on]=[...panel.querySelectorAll<HTMLButtonElement>('.turns button')] as [HTMLButtonElement,HTMLButtonElement]
 let pages:Page[]=[],at=0,started=0,length=0,owner:Host,due=0
 panel.querySelector('button')!.onclick=()=>panel.close()
 panel.onclose=()=>clearTimeout(due)
 function turn(to:number){
  clearTimeout(due);at=to
  const {host,text}=pages[at]!
  panel.querySelector('h2')!.textContent='보따마을 · '+host.name
  panel.querySelector('small')!.textContent=host.place+'　·　'+host.role
  back.disabled=!at
  on.textContent=at+1<pages.length?'다음':'다른 이야기'
  started=performance.now();length=speakLine(line,text);spoke()
 }
 function ask(topics:readonly Topic[]){
  const extras=panel.querySelector<HTMLElement>('.little-secrets')!;extras.replaceChildren();mountLivingClues(extras,undefined,owner.id)
  choices.replaceChildren(...topics.map(topic=>{
   const pick=document.createElement('button')
   pick.textContent=topic[0];pick.setAttribute('aria-pressed','false')
   pick.onclick=()=>{
    for(const b of choices.children)b.setAttribute('aria-pressed',String(b===pick))
    const id=owner.id,answer=conversationBeat(id,topic,0),echo=conversationBeat(id,topic,3)
    pages.push({host:owner,text:answer.line,pair:true},{host:bottaHomes.find(h=>h.id===echo.id)!,text:echo.line,pair:true})
    turn(pages.length-2)
    // The friend chimes in once the answer has been read.
    due=window.setTimeout(()=>{if(panel.open)turn(pages.length-1)},Math.max(2550,length+1300))
   }
   return pick
  }))
 }
 const more=()=>{
  const {lines,topics}=again(owner),from=pages.length
  pages.push(...lines.map(text=>({host:owner,text})));ask(topics);turn(from)
 }
 function next(){
  if(finishLine(line,started,length))return
  if(at+1<pages.length)turn(at+1);else more()
 }
 function previous(){if(at){turn(at-1);line.classList.add('spoken')}}
 back.onclick=previous;on.onclick=next;line.onclick=next
 panel.onkeydown=e=>{
  e.stopPropagation()
  if(e.code==='ArrowLeft'){e.preventDefault();previous()}
  else if(e.code==='ArrowRight'){e.preventDefault();next()}
 }
 function show(h:Host,opening:readonly string[],topics:readonly Topic[]){
  owner=h;pages=opening.map(text=>({host:h,text}))
  ask(topics);panel.showModal();turn(0)
 }
 return {show,open:()=>panel.open,close:()=>panel.close(),page:()=>pages[at]!,turn:()=>at,speaking:()=>performance.now()-started<length&&!line.classList.contains('spoken')}
}

