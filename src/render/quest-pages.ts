import type {questProgress} from '../world/hourly-quests.ts'
import {residentName} from '../world/community.ts'
import {ids,names} from '../world/terrain.ts'
import {riseOnScroll} from './scroll-reveal.ts'
import {lifeEvaluationSheet,lifeMilestoneSheet,lifeEvaluationStyle,type LifeEvaluation} from './life-evaluation.ts'

type Entries=ReturnType<typeof questProgress>
type Entry=Entries[number]

const paper=`
#questPages{width:min(94vw,520px);max-width:none;max-height:88dvh;padding:0;border:4px solid #fffae8;border-radius:29px 24px 31px 19px;box-shadow:0 4px #edc081,0 9px #ad6343,0 17px 50px #402c2359;background:#fff9e8;color:#593f32;overflow:hidden;word-break:keep-all;letter-spacing:-.025em}
#questPages[open]{display:flex;flex-direction:column}
#questPages::backdrop{background:#4a2f1f7a}
#questPages .cover,#questPages .nextStop,#questPages .headline{display:flex;gap:10px;align-items:center}
#questPages .cover{background:repeating-linear-gradient(45deg,#ffffff10 0 4px,transparent 4px 10px),#26796a;color:#fffbea;border-bottom:2px dashed #fcf4caa6;box-shadow:0 4px #26796a;padding:12px 17px}
#questPages h2,#questPages h3,#questPages p{margin:0}
#questPages h2{font-size:22px;line-height:1.4;color:inherit}
#questPages .cover p{font-size:13px}
#questPages .cover svg{width:54px;flex:none;transform:rotate(-9deg)}
#questPages button{padding:10px 15px;flex:none;border:0;border-radius:13px 12px 17px 14px;font-weight:800;font-size:14px;cursor:pointer;line-height:1.45;color:white;background:#26796a;box-shadow:0 3px #16554e}
#questPages .cover button{margin-left:auto;color:#633a20;background:#ffce7a;box-shadow:0 3px #bd7043}
#questPages button:focus-visible{outline:3px solid #ed7258;outline-offset:3px}
#questPages button:hover{filter:brightness(1.07)}
#questPages .sheets{min-height:0;overflow:auto;overscroll-behavior:contain;touch-action:pan-y;scrollbar-width:thin;scrollbar-color:#d6b482 transparent;padding:20px 18px 16px 32px;background:radial-gradient(circle at 13px 15px,#a68861 2px,#edddba 3px 5px,transparent 5.5px) 0 0/24px 33px repeat-y,linear-gradient(90deg,transparent 22px,#e49a8759 22px 23px,transparent 23px),repeating-linear-gradient(transparent 0 25px,#e9e7d3 25px 26px)}
#questPages h3{display:table;position:relative;color:#fff9ee;background:#26796a;font-size:15px;font-weight:800;padding:4px 15px;transform:rotate(-1deg);clip-path:polygon(0 0,100% 0,96% 50%,100% 100%,1% 100%,4% 53%)}
#questPages .active h3{background:#b54c3a}
#questPages .done h3{color:#604125;background:#ffcf77}
#questPages .parts{display:flex;gap:6px;overflow-x:auto;scrollbar-width:none;padding:6px 14px 2px;flex:none}
#questPages .parts button{min-height:40px;padding:6px 13px;font-size:13.5px;white-space:nowrap}
#questPages .sheets>section{scroll-margin-top:6px}
#questPages section+section{margin-top:22px}
#questPages article{display:grid;grid-template-columns:53px 1fr;align-items:start;gap:11px;padding:15px 0 11px}
#questPages article+article{border-top:2px dashed #dabf98}
#questPages .stampArt{display:block;background:#fbe7b3;border:2px solid #fffaef;outline:1.5px dashed #bc8858;border-radius:5px;transform:rotate(-5deg);margin:5px 2px}
#questPages article:nth-child(odd) .stampArt{background:#d7ead7;transform:rotate(4deg)}
#questPages .headline{flex-wrap:wrap;gap:3px 8px;line-height:1.35}
#questPages .headline b{font-size:16px;color:#184f49}
#questPages .headline span{font-size:13px;color:#644428}
#questPages .headline strong{margin-left:auto;border-bottom:4px solid #ffd39a;line-height:1.1;font-size:14px;color:#884219}
#questPages article p{margin:4px 0;font-size:14px;line-height:1.55}
#questPages .step{color:#176355;font-weight:800}
#questPages .timing{color:#75533c;font-size:12px;line-height:1.6;font-variant-numeric:tabular-nums}
#questPages .done article{padding-block:10px}
#questPages .first{padding:3px 10px 14px;text-align:center;line-height:1.7;font-size:14px}
#questPages .first svg{width:160px;max-height:18dvh}
#questPages .first b{display:block;color:#206956;margin:0 0 5px;font-size:18px}
#questPages .nextStop{border-top:2px dashed #e1bd7f;padding:12px 17px;background:#fff0c9;font-size:13px;line-height:1.55;justify-content:space-between}
@media(max-width:410px),(max-height:460px){
 #questPages .cover{padding:8px;gap:6px}
 #questPages .cover svg{width:38px}
 #questPages .cover h2{font-size:18px}
 #questPages .cover p{font-size:12px}
 #questPages .sheets{padding:16px 10px 12px 29px}
 #questPages article{grid-template-columns:36px 1fr;gap:7px}
 #questPages .headline b{font-size:14px}
 #questPages .headline strong{font-size:12px}
 #questPages .nextStop{padding:7px 9px;gap:6px;font-size:12px}
 #questPages button{font-size:13px;padding:8px}
}
@media(max-height:440px){
 #questPages{max-height:91dvh}
 #questPages .first svg{display:none}
 #questPages .cover h2,#questPages .cover p{display:inline;margin-right:6px}
}
`

function ink(paths:string,box='0 0 64 64'){
 return '<svg aria-hidden="true" viewBox="'+box+'" fill="#fff8df" stroke="#593f32" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round">'+paths+'</svg>'
}
const envelope='<path fill="#fffbea" d="M6 16L58 14L59 48L7 50Z"/><path fill="none" d="M7 49L29 30L58 48"/><path fill="#fed376" d="M6 16L58 14L33 35Z"/><path fill="#ed7258" d="M32 39C15 28 30 22 32 29C37 21 48 29 32 39Z"/>'
const stamps=[
 ink(envelope),
 ink('<path fill="#74cbb5" d="M16 30Q35 6 57 29Q46 53 17 38L7 47L8 23Z"/><path fill="#ec9155" d="M20 25L28 13Q37 14 42 20M35 33Q26 29 26 37L34 37Z"/><path d="M40 22Q34 37 45 41" fill="none"/><circle cx="47" cy="28" r="1.6"/><path d="M12 54Q18 49 25 54T39 54T52 54" fill="none"/>'),
 ink('<path fill="#79b566" d="M36 27Q28 6 38 6Q43 6 42 17Q50 2 54 10Q58 15 48 19Q64 17 58 25Q52 30 36 27Z"/><path fill="#f79950" d="M9 54Q15 21 32 19Q44 18 46 31Q46 45 10 57Z"/><path d="M20 31L25 35M31 41L35 45M18 44L21 47"/>'),
 ink('<path fill="#bc7045" d="M10 29L35 10Q57 11 57 32L31 54Z"/><path d="M25 24L40 14M32 33L51 18M32 45L54 28"/><path fill="#ffcd82" d="M8 31C15 18 39 38 30 53C23 64 1 45 8 31Z"/><path fill="none" d="M16 36Q24 32 26 46Q23 54 15 45Q11 34 21 41"/>')
 ,
 ink('<path fill="#79cbbd" d="M31 31Q6 7 5 27Q5 38 28 35Q6 38 14 52Q27 59 32 36Q38 59 50 52Q58 38 36 35Q59 38 59 27Q57 7 33 31Z"/><path fill="#ed9458" d="M28 27Q32 19 36 27L36 45Q32 51 28 45Z"/><path fill="none" d="M30 25L25 19M34 25L39 19"/>'),
 ink('<path fill="none" stroke="#3b855c" stroke-width="4" d="M32 32V58M32 49L18 43M32 43L46 38"/><path fill="#8ac987" d="M32 51Q8 50 12 40Q26 38 32 51ZM33 45Q47 27 54 39Q52 49 33 45Z"/><path fill="#f6a688" d="M32 16Q16 2 15 20Q2 29 19 34Q15 49 31 40Q47 48 46 33Q63 27 49 18Q47 2 32 16Z"/><circle cx="32" cy="27" r="8" fill="#ffcf69"/>'),
 ink('<path fill="#fff2c7" d="M26 29Q24 43 18 52Q31 59 45 52Q38 43 38 29Z"/><path fill="#d97956" d="M3 31Q8 5 32 6Q57 5 61 31Q32 42 3 31Z"/><circle cx="20" cy="19" r="5" fill="#fff5d4"/><circle cx="41" cy="14" r="4" fill="#fff5d4"/><circle cx="48" cy="28" r="3" fill="#fff5d4"/>')
]
const welcome=ink(
 '<path stroke-dasharray="3 6" fill="none" d="M7 65Q46 62 44 42Q41 30 33 39Q23 62 87 39"/>'+
 '<path fill="#ffc559" d="M25 10L28 19L36 22L28 24L25 33L22 24L14 21L22 19ZM149 32L152 39L160 42L152 44L149 52L146 44L139 42L146 39Z"/>'+
 '<path fill="#a6d6ac" d="M97 67Q110 6 125 9Q136 18 117 36Q143 23 138 36Q136 48 115 52Q139 49 129 59Q118 69 97 67Z"/>'+
 '<g transform="translate(52 21) rotate(-12 32 32) scale(1.17)">'+envelope+'</g>','0 0 168 93')

function clock(ms:number){
 const d=new Date(ms)
 return [(d.getUTCHours()+9)%24,d.getUTCMinutes(),d.getUTCSeconds()].map(v=>String(v).padStart(2,'0')).join(':')
}
function timing(q:Entry,now:number){
 const seconds=Math.ceil((q.next-now)/1000)
 const wait=seconds>0?clock(q.next)+'부터 · '+Math.floor(seconds/60)+'분 '+seconds%60+'초 남음':'완료하면 바로 가능'
 return clock(q.accepted)+' 수락 · 다음 부탁 '+wait
}
const goals=['편지 전달','물고기 낚기','작물 수확','나무 베기','곤충 잡기','들꽃 줍기','숲버섯 줍기']
function entry(q:Entry,now:number,hasLetter:boolean){
 const region=Math.floor(q.from/10),name=residentName(ids[region]!,q.from%10)
 const action=q.ready?(hasLetter?'편지가 있으면 먼저 전하고 ':'')+name+'에게 돌아가서 ‘보상 받기’':q.action
 return `<article data-request="${q.from}"><div class="stampArt">${stamps[q.kind]}</div><div>
 <div class="headline"><b>${name}</b><span>${names[region]}</span><strong>${q.done?'받음 ':''}+${q.reward}마일</strong></div>
 ${q.done?'':'<p>“'+q.description+'”</p>'}
 <p class="step">${q.current}/${q.goal} · ${q.done?goals[q.kind]+' 완료':action}</p>
 <div class="timing">${timing(q,now)}</div></div></article>`
}

export function questPages(){
 const style=document.createElement('style')
 style.textContent=paper+lifeEvaluationStyle
 const panel=document.createElement('dialog')
 panel.id='questPages'
 panel.setAttribute('aria-labelledby','questHeading')
 panel.innerHTML=`<div class="cover">${stamps[0]}<div><h2 id="questHeading">부탁 수첩</h2><p></p></div><button type="button">닫기</button></div>
 <nav class="parts" aria-label="분류별로 보기"></nav>
 <div class="sheets" tabindex="0" role="region" aria-label="부탁과 생활 기록"></div>
 <div class="nextStop"><span>주민마다 한 시간에 한 번씩 받을 수 있어. 받은 부탁은 사라지지 않아. 시간은 한국 기준이야.</span><button type="button">주민 만나기</button></div>`
 document.head.append(style)
 document.body.append(panel)
 const summary=panel.querySelector('p')!
 const sheets=panel.querySelector<HTMLElement>('.sheets')!
 const parts=panel.querySelector<HTMLElement>('.parts')!
 const visit=panel.querySelector<HTMLButtonElement>('.nextStop button')!
 panel.querySelector('button')!.onclick=()=>panel.close()
 visit.onclick=()=>{
  panel.close()
  document.getElementById('residents')?.click()
 }
 panel.onpointerdown=e=>{
  if(e.target!==panel)return
  const r=panel.getBoundingClientRect()
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)panel.close()
 }
 let timer:number|undefined,stopRise=()=>{},jump=0
 // The tabs only point: everything stays on one page to scroll through.
 const sections=()=>Array.from(sheets.querySelectorAll<HTMLElement>('[data-part]'))
 const mark=(part?:string)=>{for(const b of parts.querySelectorAll('button')){const on=b.dataset.to===part;if(on&&b.getAttribute('aria-current')!=='true'&&parts.scrollWidth>parts.clientWidth)parts.scrollTo({left:b.offsetLeft-parts.offsetLeft-60});b.setAttribute('aria-current',String(on))}}
 function follow(){
  if(Date.now()<jump)return
  const all=sections(),top=sheets.getBoundingClientRect().top+70,end=sheets.scrollTop+sheets.clientHeight>=sheets.scrollHeight-4
  mark((end&&sheets.scrollTop>4?all.at(-1):all.filter(e=>e.getBoundingClientRect().top<=top).at(-1)??all[0])?.dataset.part)
 }
 sheets.onscroll=follow
 parts.onclick=e=>{
  const to=(e.target as HTMLElement).closest('button')?.dataset.to,goal=sections().find(s=>s.dataset.part===to)
  if(!goal)return
  jump=Date.now()+650;mark(to)
  sheets.scrollTo({top:goal.getBoundingClientRect().top-sheets.getBoundingClientRect().top+sheets.scrollTop-10,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})
 }
 panel.onclose=()=>{if(!panel.open){window.clearInterval(timer);stopRise()}}
 function show(read:(now:number)=>Entries|undefined,evaluation?:LifeEvaluation){
  if(panel.open)return
  const residents=document.getElementById('residents')
  visit.hidden=!residents||!residents.getClientRects().length||getComputedStyle(residents).visibility!=='visible'
  let last='',ordered:Entries=[],fresh=true
  function paint(){
   const now=Date.now(),list=read(now)
   if(!list){panel.close();return}
   const key=JSON.stringify(list)
   if(key===last){
    // Keep scroll, focus and text selection intact while the countdown ticks.
    sheets.querySelectorAll('.timing').forEach((row,i)=>{row.textContent=timing(ordered[i]!,now)})
    return
   }
   last=key
   const ready=list.filter(q=>q.ready),active=list.filter(q=>!q.done&&!q.ready),done=list.filter(q=>q.done)
   ordered=[...ready,...active,...done]
   const pendingLetters=active.filter(q=>q.kind===0)
   summary.textContent='진행 중 '+active.length+'건 · 보상 대기 '+ready.length+'건'
   function group(css:string,title:string,rows:Entries){
    if(!rows.length)return ''
    return '<section class="'+css+'" data-part="'+css+'"><h3>'+title+' · '+rows.length+'</h3>'+
     rows.map(q=>entry(q,now,pendingLetters.some(p=>p.from!==q.from&&(p.recipient===undefined||p.recipient===q.from)))).join('')+'</section>'
   }
   const first=active.length||ready.length?'':`<div class="first">${welcome}
    <b>${done.length?'부탁을 모두 마쳤어!':'누구의 부탁을 들어줄까?'}</b>
    꾸익 섬의 주민 메뉴에서 친구에게 인사하고 ‘부탁 받기’를 눌러 봐. 다른 섬에서도 마을 주민과 이야기하면 부탁을 받을 수 있어.</div>`
   const kept=sheets.scrollTop
   sheets.innerHTML=first+group('ready','보상 받으러 가기',ready)+group('active','지금 할 일',active)+group('done','다시 만날 시간',done)+(evaluation?lifeEvaluationSheet(evaluation)+lifeMilestoneSheet(evaluation):'')
   const names:Record<string,string>={ready:'보상 '+ready.length,active:'할 일 '+active.length,done:'기다리기 '+done.length,rating:'섬·집 평가',journey:'생활 도장'}
   parts.innerHTML=sections().map(s=>'<button type="button" data-to="'+s.dataset.part+'">'+names[s.dataset.part!]+'</button>').join('')
   stopRise()
   if(fresh)stopRise=riseOnScroll(sheets,sheets.querySelectorAll('article,.life-sheet>ul>li,.life-track-entry,.life-stars'))
   fresh=false;sheets.scrollTop=kept;follow()
  }
  paint()
  panel.showModal()
  sheets.scrollTop=0;follow()
  window.clearInterval(timer)
  timer=window.setInterval(paint,1000)
 }
 return {show,open:()=>panel.open}
}
