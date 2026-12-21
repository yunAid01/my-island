import {chapters,epilogue,finale,summary,type Clue} from '../world/island-tale.ts'
import {taleStore} from './tale-store.ts'

const css=`
#islandTale{width:min(510px,94vw);max-width:none;max-height:88dvh;inset:auto 0 max(4vh,env(safe-area-inset-bottom));margin:auto;padding:20px;border:0;border-radius:29px;background:#fffae9;color:#493928;box-shadow:0 7px #c9ad78,0 19px 55px #1839344a;letter-spacing:-.03em;word-break:keep-all;overscroll-behavior:contain}
#islandTale::backdrop{background:linear-gradient(#113a3610,#113a3655)}
#islandTale .heading,#islandTale .choices{display:flex;align-items:center;gap:9px}
#islandTale .heading div{flex:1}
#islandTale h2{font-size:20px;margin:0;color:#226553;line-height:1.3}
#islandTale .totals{font-size:13px;color:#806746;margin-top:2px}
#islandTale button{min-height:42px;background:#e4efdb;color:#285b4a;padding:9px 14px;box-shadow:none;font-size:14px;font-weight:750}
#islandTale button.primary,#islandTale button[aria-pressed=true]{background:#1b7360;color:#fffcea}
#islandTale .choices{justify-content:flex-end;flex-wrap:wrap;margin-top:14px}
#islandTale .choices:empty{display:none}
#islandTale nav{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-top:14px}
#islandTale nav button{border-radius:14px;font-size:13px;padding:6px 2px}
#islandTale nav span{display:block;font-size:11px;margin-top:1px}
#islandTale article{border-radius:19px;margin:13px 0 10px;padding:14px 17px;background:#f5ead1}
#islandTale p{margin:5px 0 0;font-size:16px;line-height:1.55}
#islandTale article+article{margin-top:6px}
#islandTale .unheard{padding:10px 16px;color:#776747;font-size:14px}
#islandTale .hint,#islandTale .device{font-size:13px;color:#6e5b40;line-height:1.5}
#islandTale .device{margin-top:4px;color:#8b4529}
@media(max-width:440px),(max-height:480px){
 #islandTale{padding:15px}
 #islandTale h2{font-size:18px}
 #islandTale button{padding:9px 11px;font-size:13px}
 #islandTale p{font-size:15px}
 #islandTale .choices{gap:6px}
}`

type Offer={text:string,run:()=>void}
export function taleBook(active:()=>number,reset:()=>void){
 const notes=taleStore(active)
 const style=document.createElement('style')
 style.textContent=css
 const panel=document.createElement('dialog')
 panel.id='islandTale'
 panel.setAttribute('aria-labelledby','taleTitle')
 panel.innerHTML=`<div class="heading">
  <svg width="42" height="44" viewBox="0 0 42 44" aria-hidden="true">
   <path fill="#75b369" d="M22 12Q23 0 39 2Q36 14 22 12"/>
   <g transform="rotate(20 21 22)">
    <path fill="#df903e" d="M7 19H35Q36 36 21 43Q6 36 7 19"/>
    <path fill="none" stroke="#ffe6a0" stroke-width="3.5" stroke-linecap="round" d="M12 26Q13 30 16 32"/>
    <path fill="#855036" d="M5 21Q3 11 18 9L15 3L19 2L23 9Q39 10 37 21Q22 25 5 21"/>
    <path fill="none" stroke="#b97c4e" stroke-width="2" d="M10 17L14 14L18 17L22 14L26 17L30 14"/>
   </g>
  </svg>
  <div><h2 id="taleTitle">일곱 섬 이야기</h2><div class="totals"></div></div>
  <button type="button">닫기</button>
 </div><nav aria-label="섬별 이야기"></nav><div class="pages" aria-live="polite"></div>
 <div class="hint"></div><div class="device"></div><div class="choices"></div>`
 document.head.append(style)
 document.body.append(panel)
 const get=(selector:string)=>panel.querySelector<HTMLElement>(selector)!
 const tabs=get('nav'),pages=get('.pages'),actions=get('.choices')
 get('.heading button').onclick=()=>panel.close()
 panel.onclose=reset
 function button(parent:HTMLElement,label:string,run:()=>void,primary=false){
  const el=document.createElement('button')
  el.textContent=label
  el.onclick=run
  if(primary)el.className='primary'
  parent.append(el)
  return el
 }
 function article(title:string,line?:string){
  const item=document.createElement('article')
  if(line){
   const who=document.createElement('b'),text=document.createElement('p')
   who.textContent=title
   text.textContent=line
   item.append(who,text)
  }else{
   item.className='unheard'
   item.textContent=title+' · 아직 듣지 못한 이야기'
  }
  pages.append(item)
 }
 function show(clue?:Clue,offer?:Offer){
  reset()
  const notesHere=notes.read()
  const {islands,total,ending,epilogue:bonus}=summary(notesHere)
  const heard=(v:Clue)=>notesHere.heard.includes(v.key)
  const place=chapters.find(c=>c.id===clue?.id)??chapters.find(c=>c.clues.some(heard))??chapters[0]!
  get('.totals').textContent='섬 '+islands+'/7   ·   주민 '+total+'/28'
  get('.device').textContent=notes.temporary()?'저장할 수 없어 이번 접속 동안만 기록해.':''
  get('.hint').textContent=bonus?'스물여덟 목소리를 모두 모았어. 편지 뒷면도 읽어 봐!':
   ending?'주민 28명의 이야기를 모두 들으면 편지 뒷면을 읽을 수 있어.':
   islands===7?'다람쥐섬 주민에게 다시 말을 걸어 마지막 편지를 열어 봐.':
   '일곱 섬에서 주민 한 명씩 만나고 다람쥐섬에서 마지막 편지를 열어 봐.'
  function view(page:string){
   pages.replaceChildren()
   actions.replaceChildren()
   tabs.hidden=page==='talk'
   for(const el of tabs.querySelectorAll('button'))el.setAttribute('aria-pressed',String(el.dataset.island===page))
   if(page==='talk'&&clue){
    article(place.name+' · '+clue.who,clue.line)
    button(actions,'모아 보기',()=>view(place.id))
    if(offer)button(actions,offer.text,()=>{panel.close();offer.run()},true)
   }else{
    if(page==='end'&&ending){
     article('거목에 남긴 편지',finale)
     if(bonus)article('편지 뒷면',epilogue)
    }else{
     for(const entry of chapters.find(c=>c.id===page)!.clues)article(entry.who,heard(entry)?entry.line:undefined)
    }
    if(clue)button(actions,'대화로 돌아가기',()=>view('talk'))
   }
   if(ending&&page!=='end')button(actions,bonus?'편지와 후일담':'마지막 편지',()=>view('end'),true)
   panel.scrollTop=0
  }
  tabs.replaceChildren()
  for(const c of chapters){
   const tab=button(tabs,c.name,()=>view(c.id))
   tab.dataset.island=c.id
   const number=document.createElement('span')
   number.textContent=c.clues.filter(heard).length+'/4'
   tab.append(number)
  }
  view(clue?'talk':place.id)
  panel.showModal()
 }
 function talk(clue:Clue,offer?:Offer){
  notes.listen(clue)
  show(clue,offer)
 }
 return {talk,browse:()=>show(),open:()=>panel.open}
}
