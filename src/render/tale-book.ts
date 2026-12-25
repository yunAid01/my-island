import {chronicleProgress} from '../world/island-chronicle.ts'
import {islandAfterword} from '../world/island-afterword.ts'
import {chapters,epilogue,finale,notebooks,seaNotes,summary,type Clue} from '../world/island-tale.ts'
import {connections} from '../world/island-stories.ts'
import {friends,bond,friendLine,progress,stages} from '../world/lanterns.ts'
import {taleStore,type Festival} from './tale-store.ts'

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
#islandTale .tabs{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-top:14px}
#islandTale nav{display:contents}
#islandTale .tabs button{border-radius:14px;font-size:13px;padding:6px 2px}
#islandTale .links[aria-pressed=false]{color:#814822;background:#f5e2b7}
#islandTale nav span{display:block;font-size:11px;margin-top:1px}
#islandTale .intro{font-size:14px;color:#635235;margin:13px 3px}
#islandTale .pair{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;text-align:center;gap:3px 9px;padding:9px 12px;border-radius:18px;margin:7px 0;background:var(--paper);color:var(--ink);font-size:13px}
#islandTale .pair:first-child{margin-top:14px}
#islandTale .pair b{grid-column:1/-1}
#islandTale .pair button{min-height:40px;color:inherit;background:#ffffffa6;padding:5px;font-size:14px;border-radius:13px}
#islandTale .pair button:only-of-type{grid-column:1/-1}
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
export function taleBook(active:()=>number,reset:()=>void,ctx:Festival){
 const notes=taleStore(active,undefined,ctx)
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
  <div><h2 id="taleTitle">꾸익섬 등불 축제</h2><div class="totals"></div></div>
  <button type="button">닫기</button>
 </div><div class="tabs"><button type="button" data-island="home" style="grid-column:span 2">본섬 · 등불 수첩</button><button type="button" data-island="friends">친밀도</button><button type="button" data-island="album">지난 이야기</button><nav aria-label="섬별 이야기"></nav><button type="button" class="links" data-island="links">연결 지도</button></div>
 <div class="pages" aria-live="polite"></div>
 <div class="hint"></div><div class="device"></div><div class="choices"></div>`
 document.head.append(style)
 document.body.append(panel)
 const get=(selector:string)=>panel.querySelector<HTMLElement>(selector)!
 const tabs=get('.tabs'),pages=get('.pages'),actions=get('.choices')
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
 function article(title:string,line?:string,reply?:string){
  const item=document.createElement('article')
  if(line){
   const who=document.createElement('b')
   who.textContent=title
   item.append(who)
   for(const sentence of [line,reply])if(sentence){
    const text=document.createElement('p')
    text.textContent=sentence
    item.append(text)
   }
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
  const find=(id:string)=>notebooks.find(c=>c.id===id)!
  const speaker=(v:Clue)=>v.role?v.who+' · '+v.role:v.who
  get('.totals').textContent='섬 '+islands+'/7   ·   주민 '+total+'/28'
  get('.device').textContent=notes.temporary()?'저장할 수 없어 이번 접속 동안만 기록해.':''
  get('.hint').textContent=notesHere.oldLetter!=='none'&&islands<7?'전에 열었던 편지는 그대로 간직했어. 달나라섬에서 새 이야기를 들어 봐.':
   bonus?'편지 뒷면도 읽어 봐!':
   ending?'주민 28명의 이야기를 모두 들으면 편지 뒷면을 읽을 수 있어.':
   '탐험 기록은 차곡차곡 쌓여. 꾸익섬에 돌아와 등불을 켜면 보상을 받을 수 있어.'
  function pair(left:string,right:string|undefined,title:string,paper:string,ink:string){
   const row=document.createElement('div'),label=document.createElement('b')
   row.className='pair'
   row.style.setProperty('--paper',paper)
   row.style.setProperty('--ink',ink)
   label.textContent=title
   row.append(label)
   function add(id:string){
    const chapter=find(id)
    button(row,chapter.name+(chapter.clues.some(heard)?' ✓':''),()=>view(id))
   }
   add(left)
   if(right){row.append('↔');add(right)}
   pages.append(row)
  }
  function view(page:string){
   pages.replaceChildren()
   actions.replaceChildren()
   tabs.hidden=page==='talk'
   for(const el of tabs.querySelectorAll('button'))el.setAttribute('aria-pressed',String(el.dataset.island===page))
   if(page==='talk'&&clue){
    article(find(clue.id).name+' · '+speaker(clue),clue.line,clue.reply)
    const after=islandAfterword(clue,notesHere.heard)
    if(after)article('다시 만난 뒤 · '+speaker(clue),after)
    const story=chronicleProgress(clue.id,notesHere.heard)
    button(actions,'섬의 기억 · '+(story.acts.filter(a=>a.part).length+(story.coda?1:0))+'/4장',()=>view(clue.id))
    if(offer)button(actions,offer.text,()=>{panel.close();offer.run()},true)
   }else{
    const j=notes.journey(),step=j.step
    if(page==='home'){
     const {stage,goals,ready}=progress(j)
     if(stage){
      article('등불 '+(step+1)+' / '+stages.length+'  ·  '+stage.title,stage.lead)
      for(const {label,target,value} of goals){
       const row=document.createElement('div')
       row.style.cssText='display:flex;justify-content:space-between;padding:6px 10px;font-size:14px;font-weight:700'
       row.style.color=value===target?'#267355':'#83552d'
       const count=document.createElement('span')
       count.textContent=value+' / '+target
       row.append((value===target?'✓ ':'○ ')+label,count)
       pages.append(row)
      }
      const claim=button(actions,ready&&ctx.where()!=='home'?'꾸익섬에서 불 켜기':'등불 켜기  ·  +'+stage.miles+'마일',()=>{
       const done=notes.claim(step)
       if(!done){get('.device').textContent='저장 상태를 확인하고 수첩을 다시 열어 줘.';return}
       pages.replaceChildren();actions.replaceChildren()
       article(done.title+'  ·  +'+done.miles+'마일',done.result)
       if(j.tale.ending&&j.step===stages.length)article('광장에 도착한 편지',finale)
       if(notes.temporary())get('.device').textContent='이번 접속 동안만 기록해.'
       button(actions,j.step===stages.length?'축제 보러 가기':'다음 이야기',()=>{
        if(j.step===stages.length){panel.close();ctx.celebrate()}else view('home')
       },true)
      },ready)
      claim.disabled=!ready||ctx.where()!=='home'||!!ctx.profile?.locked()
      if(claim.disabled)claim.style.opacity='.7'
     }else{
      article('아홉 개의 등불을 모두 켰어!',stages.at(-1)!.result)
      if(ctx.where()==='home')button(actions,'축제 다시 보기',()=>{panel.close();ctx.celebrate()})
     }
    }else if(page==='friends'){
     article('마음을 여는 세 가지 방법','인사, 차 한 잔, 쿠키 한 입마다 하트가 하나씩 쌓여. 서로 다른 추억을 둘 이상 모아 봐.')
     for(const [i,[id,name]] of friends.entries()){
      const mask=j.bonds[i]!,n=bond(j,id)
      const list=['인사','차','쿠키'].map((action,bit)=>((mask&(1<<bit))?'✓ ':'○ ')+action).join('  ·  ')
      article(name+'   '+'♥'.repeat(n)+'♡'.repeat(3-n),list,friendLine(j,id))
     }
    }else if(page==='album'){
     if(!step)article('축제 앨범','첫 등불을 켜면 친구들과의 추억이 여기에 남아.')
     for(const s of stages.slice(0,step).reverse())article(s.title,s.result)
    }else if(page==='end'&&ending){
     article('거목에 남긴 편지',finale)
     if(bonus)article('편지 뒷면',epilogue)
    }else if(page==='links'){
     pair(...connections[0],'#e7e5f8','#51478c')
     pair(...connections[1],'#deefdb','#256446')
     pair(...connections[2],'#f8dfd3','#914929')
     pair('squirrel',undefined,'도토리 악보를 찾아서','#f5e5c8','#71431c')
     button(actions,'심해섬 별책 · '+seaNotes.clues.filter(heard).length+'/4',()=>view('deep'))
    }else{
     const chapter=find(page),intro=document.createElement('p')
     intro.className='intro'
     intro.textContent=chapter.intro
     pages.append(intro)
     const story=chronicleProgress(chapter.id,notesHere.heard)
     const heading=document.createElement('h3')
     heading.textContent='섬의 기억 · '+(story.acts.filter(a=>a.part).length+(story.coda?1:0))+'/4장'
     heading.style.cssText='color:#326759;margin:15px 3px 8px;font-size:16px'
     pages.append(heading)
     for(const [i,act] of story.acts.entries()){
      if(act.part)article(act.part.title,act.part.text)
      else article('제'+(i+1)+'장 · 주민 '+act.required+'명 만나기',undefined)
     }
     if(story.coda)article(story.coda.title,story.coda.text)
     else article('후일담 · 두 섬의 기억 (이 섬 주민 4명, '+find(story.partner).name+' 주민 2명)',undefined)
     for(const entry of chapter.clues)article(speaker(entry),heard(entry)?entry.line:undefined,entry.reply)
     if(story.coda){
      const heading=document.createElement('h3');heading.textContent='다시 만난 주민들의 이야기'
      heading.style.cssText='color:#326759;margin:20px 3px 8px;font-size:16px';pages.append(heading)
      for(const entry of chapter.clues){const line=islandAfterword(entry,notesHere.heard);if(line)article(speaker(entry),line)}
     }
    }
    if(clue)button(actions,'대화로 돌아가기',()=>view('talk'))
   }
   if(ending&&page!=='end')button(actions,bonus?'편지와 후일담':'마지막 편지',()=>view('end'),true)
   panel.scrollTop=0
  }
  const nav=get('nav')
  nav.replaceChildren()
  get('.links').onclick=()=>view('links')
  for(const c of chapters){
   const tab=button(nav,c.name,()=>view(c.id))
   tab.dataset.island=c.id
   const number=document.createElement('span')
   number.textContent=c.clues.filter(heard).length+'/4'
   tab.append(number)
  }
  for(const id of ['home','friends','album'])get('[data-island='+id+']').onclick=()=>view(id)
  view(clue?'talk':'home')
  panel.showModal()
 }
 function talk(clue:Clue,offer?:Offer){
  notes.listen(clue)
  show(clue,offer)
 }
 return {talk,heard:(clue:Clue)=>notes.read().heard.includes(clue.key),step:()=>notes.journey().step,meet:notes.meet,harvest:notes.harvest,browse:()=>show(),open:()=>panel.open}
}
