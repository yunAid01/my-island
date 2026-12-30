import {islandNow} from '../../island-time.ts'
import {menuPhoto} from '../icons/menu-photo.ts'
import type {questProgress} from '../../world/quests/hourly-quests.ts'
import {residentName} from '../../world/talk/community.ts'
import {ids,names} from '../../world/land/terrain.ts'
import {lifeEvaluationSheet,lifeMilestoneSheet,lifeEvaluationStyle,type LifeEvaluation} from './life-evaluation.ts'
export {readLifeEvaluation} from './life-evaluation.ts'

type Entries=ReturnType<typeof questProgress>
type Entry=Entries[number]

import {paper} from './quest-paper.ts'
import {chapterIndex,chapterStyle,questChapters} from './quest-chapters.ts'
// One photograph for each kind of request, in world/hourly-quests.ts order.
const stamps=(['openPost','fish','carrot','logs','bug0','flower','mushroom'] as const).map(menuPhoto)
const welcome=stamps[0]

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
 <progress aria-label="${name} · ${goals[q.kind]}" value="${q.current}" max="${q.goal}"></progress>
 <div class="timing">${timing(q,now)}</div></div></article>`
}

export function questPages(){
 const style=document.createElement('style')
 style.textContent=lifeEvaluationStyle+paper+chapterStyle
 const panel=document.createElement('dialog')
 panel.id='questPages'
 panel.setAttribute('aria-labelledby','questHeading')
 panel.innerHTML=`<div class="cover">${stamps[0]}<div><h2 id="questHeading">퀘스트 수첩</h2><p></p></div><button type="button" aria-label="수첩 닫기">×</button></div>
 <nav class="questIndex" aria-label="수첩 차례" hidden></nav>
 <div class="sheets" tabindex="0" role="region" aria-label="주민별 부탁 내역"></div>
 <div class="nextStop"><span>주민별 시간당 한 번 · 한국 시간<br>받은 부탁은 사라지지 않아.</span><button type="button">주민 만나기</button></div>`
 document.head.append(style)
 document.body.append(panel)
 const summary=panel.querySelector('p')!
 const sheets=panel.querySelector<HTMLElement>('.sheets')!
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
  const index=chapterIndex(panel.querySelector<HTMLElement>('.questIndex')!,sheets)
  const residents=document.getElementById('residents')
  visit.hidden=!residents||!residents.getClientRects().length||getComputedStyle(residents).visibility!=='visible'
  let last='',ordered:Entries=[]
  function paint(){
   const now=islandNow(),list=read(now)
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
   sheets.innerHTML=first+group('ready','보상 받으러 가기',ready)+group('active','지금 할 일',active)+group('done','다시 만날 시간',done)+(evaluation?lifeEvaluationSheet(evaluation)+lifeMilestoneSheet(evaluation):'')
   const parts=questChapters(ready.length,active.length,done.length,!!evaluation)
   if(first)parts.unshift({key:'first',label:'주민 부탁'})
   index(parts)
  }
  paint()
  panel.showModal()
  sheets.scrollTop=0
  window.clearInterval(timer)
  timer=window.setInterval(paint,1000)
 }
 return {show,open:()=>panel.open}
}
