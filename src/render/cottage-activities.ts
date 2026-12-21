import {createActivity,type ActivityKind} from '../world/cottage-activities.ts'

const palettes:Record<string,[string,string]>={
 kang:['#216550','#d6f2da'],'park-pup':['#8e500c','#ffe6a7'],min:['#a32856','#ffdaea'],
 hyoseon:['#12648a','#d8f3ff'],hyerin:['#a24422','#ffdbbd']
}
const labels={shelf:'추억 한 장',tea:'티타임',host:'이야기',hobby:'함께 놀기'}
const css=`
#cottageActivity{position:absolute;inset:0;z-index:100;display:grid;place-items:center;overflow:hidden;background:#17253277;padding:10px;pointer-events:auto;isolation:isolate}
#cottageActivity *{box-sizing:border-box}
#cottageActivity .caPaper{position:relative;display:grid;align-content:start;gap:12px;background:#fff9ed;color:#413029;border:3px solid white;border-radius:28px;padding:17px;width:min(348px,100%);max-height:100%;overflow:auto;scrollbar-width:thin;overscroll-behavior:contain;box-shadow:0 16px 36px #21231444;text-align:left;word-break:keep-all;overflow-wrap:anywhere;letter-spacing:-.035em}
#cottageActivity .caImage{display:grid;place-items:center;margin:0;align-self:center}
#cottageActivity svg{display:block;width:100%;height:110px;border-radius:17px;background:var(--caSoft)}
#cottageActivity[data-kind=shelf] svg{background:white;border:6px solid white;border-bottom-width:15px;border-radius:5px;box-shadow:0 3px 9px #69311826;transform:rotate(-2deg);height:134px;width:86%}
#cottageActivity .caName{display:flex;align-items:center;gap:8px;font-size:13px;font-weight:800;color:var(--caInk)}
#cottageActivity .caName strong{padding:5px 12px;background:var(--caSoft);border-radius:18px}
#cottageActivity button{position:static;margin:0;border:0;box-shadow:none;border-radius:15px;line-height:1.35;background:var(--caSoft);font-family:inherit;font-size:14px;font-weight:800;color:var(--caInk);padding:10px;min-height:41px;min-width:0;touch-action:manipulation;white-space:normal;cursor:pointer;letter-spacing:inherit}
#cottageActivity button[data-done]{margin-left:auto;padding:0;border-radius:50%;color:#67564b;font-size:23px;min-height:34px;width:34px;background:#f1e9d7}
#cottageActivity button[data-finish],#cottageActivity [data-choice]:only-child{background:var(--caInk);color:white}
#cottageActivity button:hover{filter:brightness(.94)}
#cottageActivity button:focus-visible{outline:3px solid #283d5f;outline-offset:2px}
#cottageActivity h3{padding:0;margin:0 0 6px;font-size:19px;line-height:1.35;color:var(--caInk)}
#cottageActivity p{padding:0;margin:0;font-size:15px;line-height:1.55;font-weight:650}
#cottageActivity .caChoices{display:grid;gap:7px}
#cottageActivity .caChoices:has([data-finish]){grid-template-columns:1fr 1fr}
@media(max-height:510px) and (min-width:490px){
 #cottageActivity .caPaper{grid-template-columns:31% 1fr;width:min(552px,100%);padding:12px 15px;gap:8px 16px}
 #cottageActivity .caName{grid-column:1}
 #cottageActivity .caImage{grid-column:1;grid-row:2 / 4;align-self:start}
 #cottageActivity svg,#cottageActivity[data-kind=shelf] svg{height:auto;width:100%}
 #cottageActivity .caText{grid-column:2;grid-row:1 / 3}
 #cottageActivity .caChoices{grid-column:2;grid-row:3}
 #cottageActivity .caName{font-size:12px;gap:4px}
 #cottageActivity .caName strong{padding:4px 7px}
}
@media(max-width:489px) and (max-height:520px){
 #cottageActivity .caPaper{gap:8px;padding:12px}
 #cottageActivity svg,#cottageActivity[data-kind=shelf] svg{height:72px}
}
`

// Little postcards echo the real objects on each shelf.
export function activityArt(id:string,kind:ActivityKind,step:number,selected:number){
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
  hyerin:`<path d="M74 34Q77 17 98 19Q122 16 127 35Q131 51 122 60Q126 74 119 82H77Q70 75 75 60Q64 49 74 34Z" fill="#fff8ee"/>
   <path d="M81 25Q70 11 57 37Q49 56 68 53L81 33ZM119 25Q135 13 144 40Q145 56 131 52Z" fill="#a46a48"/>
   <circle cx="87" cy="40" r="2"/><circle cx="111" cy="40" r="2"/><path d="M96 47Q99 53 103 47ZM100 52q-4 6-9 1M100 52q4 6 9 1"/>
   <path d="M78 62Q100 69 122 62" stroke="#eb7363" stroke-width="6" fill="none"/>
   <path d="M76 82q-3-16 14-9l1 9Zm32 0q0-14 15-9l1 9Z" fill="#fff"/>
   <circle cx="148" cy="72" r="12" fill="#eb7859"/><path d="M139 69Q151 72 152 82" stroke="white" fill="none"/>`
 }
 const cup=(dx:number,flip:boolean)=>`<g transform="translate(${dx} ${step===3?-5:3}) scale(${flip?-1:1} 1)">
  <path d="M20 47q25-7 13 12q-4 5-14 5" fill="none" stroke-width="5"/>
  <path d="M-23 43H23Q24 78 0 78T-23 43Z" fill="#fffdf2"/>
  <ellipse cy="43" rx="23" ry="6" fill="${step>=2?alternate?'#eb9475':'#eeb243':'#f6ead5'}"/>
  <path d="M-5 55Q0 51 0 57Q4 51 7 56Q8 60 0 65Q-8 60-5 55Z" fill="var(--caInk)" stroke="none"/>
  ${step>=2?'<path d="M-7 31Q-14 27-8 21T-7 12M5 30Q11 26 6 21" fill="none" stroke="white" stroke-width="4"/>':''}</g>`
 const content=kind==='tea'?cup(step===3?76:64,true)+cup(step===3?124:136,false):art[id]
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
  '<div class="caName"><strong></strong>'+labels[kind]+'<button type="button" data-done aria-label="활동 닫기">×</button></div>'+
  '<div class="caImage"></div><div class="caText" aria-live="polite"><h3 id="caHeading"></h3><p></p></div>'+
  '<div class="caChoices"></div></div>'
 const find=(selector:string)=>overlay.querySelector<HTMLElement>(selector)!
 function draw(){
  const state=activity.page()
  find('.caName strong').textContent=state.name
  find('.caImage').innerHTML=activityArt(id,kind,state.step,state.selected)
  find('h3').textContent=state.title
  find('p').textContent=state.words
  const choices=find('.caChoices')
  choices.replaceChildren()
  state.choices.forEach((text,i)=>{
   const b=document.createElement('button')
   b.type='button';b.dataset.choice=String(i);b.textContent=text
   choices.append(b)
  })
  if(!state.choices.length)choices.innerHTML='<button type="button" data-again>'+
   (kind==='host'?'다른 이야기':kind==='shelf'?'사진 보기':'한 번 더')+'</button><button type="button" data-finish>방으로 돌아가기</button>'
  if(overlay.isConnected)choices.querySelector('button')?.focus({preventScroll:true})
  find('.caPaper').scrollTop=0
 }
 overlay.onclick=e=>{
  e.stopPropagation()
  if(e.target===overlay)return done()
  const button=(e.target as HTMLElement).closest('button')
  if(!button)return
  if(button.matches('[data-done],[data-finish]'))return done()
  if(button.hasAttribute('data-again'))activity.restart()
  else if(!activity.choose(Number(button.dataset.choice)))return
  draw()
 }
 draw()
 return overlay
}
