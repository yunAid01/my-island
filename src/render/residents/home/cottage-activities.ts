import {createActivity,type ActivityKind} from '../../../world/residents/home/cottage-activities.ts'
import {tasteLine,type Treat} from '../../../world/residents/dialogue/conversation.ts'
import type {FriendResident} from '../../../world/residents/roster/friend-residents.ts'

const palettes:Record<string,[string,string]>={
 kang:['#216550','#d6f2da'],'park-pup':['#8e500c','#ffe6a7'],min:['#a32856','#ffdaea'],
 hyoseon:['#a82d64','#ffdbe9'],hyerin:['#436921','#dcf5b2']
}
const labels={shelf:'추억 한 장',tea:'티타임',host:'이야기',hobby:'함께 놀기'}
const css=`
#cottageActivity{position:absolute;inset:0;z-index:100;display:grid;justify-items:center;align-items:end;overflow:hidden;background:linear-gradient(transparent 55%,#38221636);padding:0 12px max(4vh,env(safe-area-inset-bottom));pointer-events:auto;isolation:isolate}
#cottageActivity *{box-sizing:border-box}
#cottageActivity .caPaper{position:relative;display:grid;align-content:start;grid-template-columns:126px 1fr;gap:9px 18px;background:#fff8e1 radial-gradient(#c98a4920 .7px,transparent 1px) 0 0 / 7px 7px;color:#543d32;border:4px solid #fffdf1;border-radius:47px 39px 52px 36px / 39px 48px 40px 42px;padding:12px 23px 17px;width:min(682px,100%);max-height:100%;overflow:auto;scrollbar-width:thin;overscroll-behavior:contain;box-shadow:0 5px #ddbc8d,0 12px 32px #39261955,inset 0 0 0 1px #dfb9786e;text-align:left;word-break:keep-all;overflow-wrap:anywhere;letter-spacing:-.035em}
#cottageActivity .caImage{display:grid;place-items:center;grid-column:1;grid-row:1/3;margin:0;align-self:center;transform:rotate(-4deg);border:3px solid #fffdf1;border-radius:26px 24px 31px 20px;background:var(--caSoft);box-shadow:0 3px #dbc8a266}
#cottageActivity svg{display:block;width:100%;height:78px;border-radius:inherit}
#cottageActivity[data-kind=shelf] .caImage{border:5px solid white;border-bottom-width:12px;border-radius:5px;box-shadow:0 3px 9px #69311826}
#cottageActivity .caName{display:flex;align-items:center;gap:8px;font-size:13px;font-weight:800;color:var(--caInk);grid-column:2;grid-row:1}
#cottageActivity .caName strong{flex:none;white-space:nowrap;background:var(--caInk);color:#fffdf2;border-radius:16px 23px 15px 22px;padding:5px 15px;transform:rotate(-3deg);font-size:17px;box-shadow:inset 0 -3px #351e251c}
#cottageActivity button{position:static;margin:0;border:0;box-shadow:inset 0 -3px #351e2514;border-radius:13px 23px 29px 25px;line-height:1.3;background:var(--caSoft);font-family:inherit;font-size:14px;font-weight:800;color:var(--caInk);padding:9px 14px;min-height:40px;min-width:0;touch-action:manipulation;white-space:normal;cursor:pointer;letter-spacing:inherit}
#cottageActivity button[data-done]{margin-left:auto;padding:0;border-radius:50%;color:#67564b;font-size:23px;min-height:33px;width:33px;background:#f1e4c7;flex:none}
#cottageActivity button[data-skip]{padding:3px 6px;flex:none;min-height:30px;box-shadow:none;background:transparent;color:#84613c;font-size:12px;text-decoration:underline;text-underline-offset:3px}
#cottageActivity button[data-finish],#cottageActivity [data-choice]:only-child{background:var(--caInk);color:white}
#cottageActivity button[data-talk]{background:#ffdb7c;color:#66401e}
#cottageActivity button:hover{filter:brightness(.95)}
#cottageActivity button:focus-visible{outline:3px solid #bd6335;outline-offset:2px}
#cottageActivity .caText{grid-column:2;grid-row:2;min-height:3em}
#cottageActivity h3{padding:0;margin:0;font-size:14px;line-height:1.3;color:var(--caInk)}
#cottageActivity p{padding:0;margin:0;font-size:17px;line-height:1.5;font-weight:700}
#cottageActivity .caChoices{grid-column:1/-1;display:flex;justify-content:flex-end;gap:7px}
#cottageActivity .caChoices button{min-width:min(20%,120px)}
#cottageActivity .caChoices [data-talk]:before{content:'✦';padding-right:.25em}
@media(prefers-reduced-motion:no-preference){
 @keyframes caWord{from{opacity:0}to{opacity:1}}
 @keyframes caPop{from{opacity:.4;transform:translateY(8px) scale(.98)}to{opacity:1;transform:none}}
 #cottageActivity .caPaper{animation:caPop .16s ease-out}
 #cottageActivity .caText p.typing span{animation:caWord .045s linear backwards}
 #cottageActivity .caText:has(.typing){cursor:pointer}
}
@media(max-width:590px){
 #cottageActivity{padding:0 8px max(17px,env(safe-area-inset-bottom))}
 #cottageActivity .caPaper{grid-template-columns:68px 1fr;gap:9px;padding:10px 14px 14px;border-radius:31px 30px 34px 27px}
 #cottageActivity .caImage{grid-row:1;border-width:2px;border-radius:12px}
 #cottageActivity svg{height:34px}
 #cottageActivity[data-kind=shelf] .caImage{border-width:2px 2px 5px}
 #cottageActivity .caName{gap:4px;font-size:12px}
 #cottageActivity .caName strong{font-size:15px;padding:5px 10px}
 #cottageActivity .caText{grid-column:1/-1}
 #cottageActivity p{font-size:16px}
 #cottageActivity .caChoices{gap:5px}
 #cottageActivity .caChoices button{flex:1;padding:7px 5px;font-size:13px}
 #cottageActivity .caChoices [data-talk],#cottageActivity .caChoices [data-finish]{flex:1.6}
 #cottageActivity .caChoices [data-talk]:before{display:none}
}
@media(max-width:430px){
 #cottageActivity .caName small{display:none}
 #cottageActivity .caName h3{font-size:13px}
 #cottageActivity .caName button[data-skip]{font-size:11px}
}
@media(max-width:355px){
 #cottageActivity .caPaper{grid-template-columns:53px 1fr;padding-inline:11px}
 #cottageActivity .caName button[data-skip]{font-size:0}
 #cottageActivity .caName button[data-skip]::after{content:'»';font-size:20px}
 #cottageActivity .caChoices button{font-size:12px}
}
@media(max-height:510px) and (min-width:490px){
 #cottageActivity{padding:0 8px max(11px,env(safe-area-inset-bottom))}
 #cottageActivity .caPaper{grid-template-columns:78px 1fr;gap:4px 10px;padding:6px 15px 9px;border-width:2px;border-radius:23px 26px 21px 25px}
 #cottageActivity .caImage{grid-row:1/3;border-radius:16px}
 #cottageActivity svg{height:56px}
 #cottageActivity .caName{font-size:12px}
 #cottageActivity .caName strong{font-size:14px;padding:4px 9px}
 #cottageActivity .caName button{min-height:28px}
 #cottageActivity button[data-done]{width:28px}
 #cottageActivity p{font-size:14px;line-height:1.38}
 #cottageActivity .caText{grid-column:2;min-height:38px}
 #cottageActivity .caChoices button{font-size:13px;padding:6px 9px;min-height:34px}
}
`

const infusions:Record<string,[string,string]>={
 kang:['#b1d745','#69be8d'],'park-pup':['#ffb842','#bd7833'],min:['#ce445f','#ee7171'],
 hyoseon:['#ffc431','#eeb854'],hyerin:['#f39c75','#d57039']
}
// Little postcards echo the real objects on each shelf.
export function activityArt(id:string,kind:ActivityKind,step:number,selected:number,pairing=0){
 const alternate=selected===1
 const art:Record<string,string>={
  kang:`<path fill="#ffb178" stroke="none" d="M0 0H200V77H0Z"/><circle cx="148" cy="35" r="22" fill="#fff5bb" stroke="none"/>
   <path d="M0 29Q44 7 99 47Q140 62 200 36V96H0Z" fill="#70ad87" stroke="none"/>
   <path d="M0 63L200 55V82L0 94Z" fill="#6a6673" stroke="none"/><path d="M0 81L200 69" stroke="white" stroke-dasharray="15 11"/>
   <path fill="#298478" d="M54 66V52Q54 47 65 46L78 30Q97 26 116 30L133 46Q148 47 151 55V66Z"/>
   <path fill="#d2f6ff" d="M74 45L84 34H112L124 45ZM98 35V45"/>
   <circle cx="75" cy="65" r="9" fill="#454352"/><circle cx="129" cy="65" r="9" fill="#454352"/>
   <path d="M74 65h2m52 0h2" stroke="white" stroke-width="5"/>`,
  'park-pup':`<path d="M0 76H200" stroke="#b27553" stroke-width="5"/>
   <path d="M47 75L62 47L46 25H69M33 74Q46 63 59 74Z" fill="#f6ae53" stroke-width="4"/>
   <path d="M66 26L81 14L96 31L67 39Z" fill="#ffae47"/><path d="M81 40L83 47M94 37L101 42" stroke="#eea425"/>
   <path d="M83 74H160V32H94Z" fill="#9a634a"/><path d="M86 69L101 23Q120 19 129 30Q144 23 166 27L154 70Q137 65 119 72Q103 64 86 69Z" fill="#fffef5"/>
   <path d="M129 30L119 72M104 38L117 40M101 47L115 49M98 56L112 58" fill="none"/>
   <path d="M137 34L156 36L151 56L132 53Z" fill="#ffcd69"/><path d="M138 43q3 5 9-3" fill="none"/>`,
  min:`<path d="M41 32L66 46L72 21L88 40L100 12L115 40L134 21L138 46L161 32L143 74Q100 66 57 74Z" fill="#ffcb54"/>
   <path d="M56 65Q100 57 144 65" fill="none" stroke="#fff2be" stroke-width="5"/>
   <path d="M100 31L116 47L100 65L84 47Z" fill="${alternate?'#cdeeff':'#e64771'}"/><path d="M98 40l-6 7" stroke="white"/>
   <circle cx="71" cy="53" r="5" fill="white"/><circle cx="130" cy="53" r="5" fill="white"/>
   <path d="M42 78Q100 71 159 78L155 86H46Z" fill="#bf4869"/>`,
  hyoseon:`<path d="M0 24Q38 11 79 24T160 24T240 24V96H0Z" fill="#82d1ec" stroke="none"/>
   <path d="M0 83Q46 67 95 80T200 75V96H0Z" fill="#ffe09d" stroke="none"/>
   <path d="M45 39L69 49Q101 20 131 52Q105 81 69 58L45 70Z" fill="#ff9961"/>
   <path d="M83 43Q78 56 81 61M98 39L96 65" stroke="white" stroke-width="6"/>
   <circle cx="116" cy="51" r="2"/><circle cx="138" cy="39" r="5" fill="none" stroke="#fff"/><circle cx="151" cy="25" r="3" fill="white" stroke="none"/>
   <path d="M158 78Q147 60 151 50M156 66Q176 63 173 48M160 80L178 69" fill="none" stroke="#ed7273" stroke-width="7"/>`,
  hyerin:`<path d="M119 70Q145 40 151 57Q156 69 141 68Q133 66 143 61" fill="none" stroke="#dc8842" stroke-width="10"/>
   <path d="M74 33L75 9Q78 6 89 20Q100 16 111 20Q125 6 126 10L126 33Q136 46 122 60Q126 74 119 82H77Q70 75 75 60Q63 48 74 33Z" fill="#dc8842"/>
   <path d="M77 46Q87 51 94 42Q100 36 105 42Q114 51 123 45Q121 58 108 59L111 80H87L91 59Q78 56 77 46Z" fill="#fff8e7" stroke="none"/>
   <path d="M84 32l5 1M115 32l-5 1" stroke="#fff5db" stroke-width="4"/>
   <path d="M83 38l6 3-4 1ZM116 38l-6 3 4 1ZM96 45Q99 51 103 45ZM100 50q-4 6-9 1M100 50q4 6 9 1"/>
   <path d="M78 62Q100 69 122 62" stroke="#eb7363" stroke-width="6" fill="none"/>
   <path d="M76 82q-3-16 14-9l1 9Zm32 0q0-14 15-9l1 9Z" fill="#fff"/>
   <circle cx="148" cy="72" r="12" fill="#eb7859"/><path d="M139 69Q151 72 152 82" stroke="white" fill="none"/>`
 }
 const cup=(dx:number,flip:boolean)=>`<g transform="translate(${dx} ${step===3?-5:3}) scale(${flip?-1:1} 1)">
  <path d="M20 47q25-7 13 12q-4 5-14 5" fill="none" stroke-width="5"/>
  <path d="M-23 43H23Q24 78 0 78T-23 43Z" fill="#fffdf2"/>
  <ellipse cy="43" rx="23" ry="6" fill="${step>=2?infusions[id]![selected]:'#f6ead5'}"/>
  ${pairing&&step>=2?'<path d="M-13 41Q-11 32-4 39Q-2 31 6 39Q4 44-4 44Z" fill="#95c75e" stroke-width="1.8"/>':''}
  <path d="M-5 55Q0 51 0 57Q4 51 7 56Q8 60 0 65Q-8 60-5 55Z" fill="var(--caInk)" stroke="none"/>
  ${step>=2?'<path d="M-7 31Q-14 27-8 21T-7 12M5 30Q11 26 6 21" fill="none" stroke="white" stroke-width="4"/>':''}</g>`
 const content=kind==='tea'?cup(step===3?76:64,true)+cup(step===3?124:136,false)+
  (step>=3?'<path fill="#eb7159" stroke="#fff8d8" d="M100 32Q77 17 89 11Q95 8 100 15Q105 8 111 11Q123 17 100 32Z"/>':''):art[id]
 return `<svg viewBox="0 0 200 96" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" stroke="#533d39" fill="#533d39" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.7">
  <path d="M0 0H200V96H0Z" fill="var(--caSoft)" stroke="none"/>${content}
  <path d="M22 31V17M15 24H29M169 17V9M165 13H173M181 38V26M175 32H187" stroke="white" stroke-width="3.6"/></svg>`
}

export function cottageActivity(id:string,kind:ActivityKind,done:()=>void):HTMLElement{
 const activity=createActivity(id,kind),overlay=document.createElement('div')
 const [ink,soft]=palettes[id]!
 overlay.id='cottageActivity'
 overlay.dataset.kind=kind
 overlay.style.setProperty('--caInk',ink)
 overlay.style.setProperty('--caSoft',soft)
 overlay.innerHTML='<style>'+css+'</style><div class="caPaper" role="group" aria-labelledby="caHeading">'+
  '<div class="caName"><strong></strong><small>'+labels[kind]+'</small><h3 id="caHeading"></h3>'+
  '<button type="button" data-skip aria-label="대사 바로 보기" hidden>바로 보기</button><button type="button" data-done aria-label="활동 닫기">×</button></div>'+
  '<div class="caImage"></div><div class="caText" aria-live="polite" aria-atomic="true"><p></p></div>'+
  '<div class="caChoices"></div></div>'
 const find=(selector:string)=>overlay.querySelector<HTMLElement>(selector)!
 const skip=find('[data-skip]'),speech=find('p')
 function reveal(){
  if(skip.hidden)return
  if(document.activeElement===skip)find('.caChoices button').focus({preventScroll:true})
  skip.hidden=true
  speech.classList.remove('typing')
 }
 function say(words:string){
  const instant=window.matchMedia('(prefers-reduced-motion: reduce)').matches
  skip.hidden=instant
  speech.classList.toggle('typing',!instant)
  if(instant){speech.textContent=words;return}
  // Keep the full line available to screen readers and reserve its final height.
  const letters=Array.from(words,(letter,index)=>{
   const span=document.createElement('span')
   span.style.animationDelay=index*24+'ms'
   span.textContent=letter
   return span
  })
  speech.replaceChildren(...letters)
  letters.at(-1)!.onanimationend=reveal
 }
 function draw(){
  const state=activity.page()
  delete overlay.dataset.tasting
  overlay.dataset.step=String(state.step)
  overlay.dataset.selected=String(state.selected)
  overlay.dataset.reply=String(state.reply)
  find('.caName strong').textContent=state.name
  find('.caImage').innerHTML=activityArt(id,kind,state.step,state.selected,state.pairing)
  find('h3').textContent=state.title
  say(state.words)
  const choices=find('.caChoices')
  choices.replaceChildren()
  state.choices.forEach((text,i)=>{
   const b=document.createElement('button')
   b.type='button';b.dataset.choice=String(i);b.textContent=text
   choices.append(b)
  })
  if(!state.choices.length)choices.innerHTML=(kind==='tea'&&state.step===3?'<button type="button" data-talk>수다 더 떨기</button>':'')+
   (kind==='host'?'<button type="button" data-serve="cookie">쿠키 먹기</button><button type="button" data-serve="tea">차 마시기</button>':'')+
   '<button type="button" data-again>'+
   (kind==='host'?'다른 이야기':kind==='shelf'?'사진 보기':'한 번 더')+'</button><button type="button" data-finish>방으로 돌아가기</button>'
  if(overlay.isConnected)choices.querySelector('button')?.focus({preventScroll:true})
  find('.caPaper').scrollTop=0
 }
 overlay.onkeydown=e=>{
  if(e.code==='Space'&&!skip.hidden){
   e.preventDefault();e.stopPropagation();reveal()
  }
 }
 overlay.onclick=e=>{
  e.stopPropagation()
  if(e.target===overlay)return done()
  const node=e.target as HTMLElement
  if(node.closest('.caText,[data-skip]'))return reveal()
  const button=node.closest('button')
  if(!button)return
  if(button.matches('[data-done],[data-finish]'))return done()
  if(button.dataset.serve){
   const treat=button.dataset.serve as Treat
   overlay.dataset.tasting=treat
   find('h3').textContent=button.textContent
   say(tasteLine(id,treat))
   find('.caChoices').innerHTML='<button type="button" data-again>다른 이야기</button><button type="button" data-finish>방으로 돌아가기</button>'
   find('[data-again]').focus({preventScroll:true})
   return
  }
  if(button.hasAttribute('data-talk'))activity.talk()
  else if(button.hasAttribute('data-again'))activity.restart()
  else if(!activity.choose(Number(button.dataset.choice)))return
  draw()
 }
 draw()
 return overlay
}

// The shared cottage furniture and camera remain, but no 꾸익섬 resident
// stories, names or old pet anecdotes are borrowed by a friend-world resident.
export function friendCottageActivity(resident:FriendResident,kind:ActivityKind,done:()=>void):HTMLElement{
 const overlay=document.createElement('div')
 overlay.id='cottageActivity';overlay.dataset.kind=kind
 overlay.style.setProperty('--caInk','#495e4e')
 overlay.style.setProperty('--caSoft','#dcebd0')
 overlay.innerHTML='<style>'+css+'</style><div class="caPaper" role="group" aria-label="섬 이웃 이야기">'+
  '<div class="caName"><strong></strong><small></small><button type="button" data-done aria-label="활동 닫기">×</button></div>'+
  '<div class="caImage"><svg viewBox="0 0 200 96" aria-hidden="true"><path fill="#8ca276" d="M56 16h88a16 16 0 0 1 16 16v26a16 16 0 0 1-16 16h-32L92 90V74H56a16 16 0 0 1-16-16V32a16 16 0 0 1 16-16Z"/><g fill="#fffdf2"><circle cx="76" cy="45" r="6"/><circle cx="100" cy="45" r="6"/><circle cx="124" cy="45" r="6"/></g></svg></div>'+
  '<div class="caText" aria-live="polite"><h3></h3><p></p></div><div class="caChoices"></div></div>'
 const find=(selector:string)=>overlay.querySelector<HTMLElement>(selector)!
 find('strong').textContent=resident.name
 find('small').textContent=labels[kind]
 find('h3').textContent=resident.bio
 const line=resident.stories[kind==='shelf'?1:kind==='hobby'?2:0]!
 let step=0
 function button(text:string,action:()=>void,attr='data-choice'){
  const b=document.createElement('button');b.type='button';b.setAttribute(attr,'');b.textContent=text;b.onclick=action
  find('.caChoices').append(b)
 }
 function draw(){
  delete overlay.dataset.tasting
  overlay.dataset.step=String(step)
  find('p').textContent=line[step%line.length]!
  find('.caChoices').replaceChildren()
  if(step<line.length-1)button('다음 이야기',()=>{step++;draw()})
  else {
   button('다시 이야기하기',()=>{step=0;draw()})
   if(kind==='tea'||kind==='host')for(const [i,treat] of (['cookie','tea'] as const).entries()){
    button(i?'차 마시기':'쿠키 먹기',()=>{
     overlay.dataset.tasting=treat
     find('p').textContent=resident.treats[i]!
    })
   }
  }
  button('방으로 돌아가기',done,'data-finish')
 }
 find('[data-done]').onclick=done
 draw()
 return overlay
}