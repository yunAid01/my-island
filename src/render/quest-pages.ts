import type {questProgress} from '../world/hourly-quests.ts'
import {residentName} from '../world/community.ts'
import {ids,names} from '../world/terrain.ts'
import {lifeEvaluationSheet,lifeMilestoneSheet,lifeEvaluationStyle,type LifeEvaluation} from './life-evaluation.ts'

type Entries=ReturnType<typeof questProgress>
type Entry=Entries[number]

import {paper} from './quest-paper.ts'
import {chapterIndex,chapterStyle,questChapters} from './quest-chapters.ts'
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
 style.textContent=paper+lifeEvaluationStyle+chapterStyle
 const panel=document.createElement('dialog')
 panel.id='questPages'
 panel.setAttribute('aria-labelledby','questHeading')
 panel.innerHTML=`<div class="cover">${stamps[0]}<div><h2 id="questHeading">부탁 수첩</h2><p></p></div><button type="button">닫기</button></div>
 <nav class="questIndex" aria-label="수첩 차례" hidden></nav>
 <div class="sheets" tabindex="0" role="region" aria-label="주민별 부탁 내역"></div>
 <div class="nextStop"><span>주민마다 한 시간에 한 번씩 받을 수 있어. 받은 부탁은 사라지지 않아. 시간은 한국 기준이야.</span><button type="button">주민 만나기</button></div>`
 document.head.append(style)
 document.body.append(panel)
 const summary=panel.querySelector('p')!
 const sheets=panel.querySelector<HTMLElement>('.sheets')!
 const index=chapterIndex(panel.querySelector<HTMLElement>('.questIndex')!,sheets)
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
 let timer:number|undefined
 panel.onclose=()=>{if(!panel.open)window.clearInterval(timer)}
 function show(read:(now:number)=>Entries|undefined,evaluation?:LifeEvaluation){
  if(panel.open)return
  const residents=document.getElementById('residents')
  visit.hidden=!residents||!residents.getClientRects().length||getComputedStyle(residents).visibility!=='visible'
  let last='',ordered:Entries=[]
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
    return '<section class="'+css+'"><h3>'+title+' · '+rows.length+'</h3>'+
     rows.map(q=>entry(q,now,pendingLetters.some(p=>p.from!==q.from&&(p.recipient===undefined||p.recipient===q.from)))).join('')+'</section>'
   }
   const first=active.length||ready.length?'':`<div class="first">${welcome}
    <b>${done.length?'부탁을 모두 마쳤어!':'누구의 부탁을 들어줄까?'}</b>
    꾸익 섬의 주민 메뉴에서 친구에게 인사하고 ‘부탁 받기’를 눌러 봐. 다른 섬에서도 마을 주민과 이야기하면 부탁을 받을 수 있어.</div>`
   const wasOpen=sheets.querySelector<HTMLDetailsElement>('.life-evaluation')?.open??false
   const journeyOpen=sheets.querySelector<HTMLDetailsElement>('.life-journey')?.open??false
   sheets.innerHTML=first+group('ready','보상 받으러 가기',ready)+group('active','지금 할 일',active)+group('done','다시 만날 시간',done)+(evaluation?lifeEvaluationSheet(evaluation)+lifeMilestoneSheet(evaluation):'')
   index(questChapters(ready.length,active.length,done.length,!!evaluation))
   const rating=sheets.querySelector<HTMLDetailsElement>('.life-evaluation')
   if(rating)rating.open=wasOpen
   const journey=sheets.querySelector<HTMLDetailsElement>('.life-journey')
   if(journey)journey.open=journeyOpen
  }
  paint()
  panel.showModal()
  sheets.scrollTop=0
  window.clearInterval(timer)
  timer=window.setInterval(paint,1000)
 }
 return {show,open:()=>panel.open}
}
