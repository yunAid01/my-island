import {menuPhoto} from './menu-photo.ts'
import type {questProgress} from '../world/hourly-quests.ts'
import {residentName} from '../world/community.ts'
import {ids,names} from '../world/terrain.ts'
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
#questPages section+section{margin-top:18px}
#questPages .questIndex{display:flex;gap:7px;padding:6px 18px 4px;overflow-x:auto;scrollbar-width:none;flex:none}
#questPages#questPages .questIndex button{min-height:44px;padding:6px 14px;border-radius:13px;background:#f3ead0;color:#6d5138;box-shadow:0 2px 0 #dcc69a;white-space:nowrap}
#questPages .questIndex b{margin-left:3px;color:#c2543c}
#questPages .sheets>section>h3{position:sticky;top:0;z-index:2}
#questPages .sheets>.life-evaluation>h3{background:#f3ead0;border-radius:26px}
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
#questPages .first svg{width:104px}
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
 <div class="timing">${timing(q,now)}</div></div></article>`
}

export function questPages(){
 const style=document.createElement('style')
 style.textContent=paper+lifeEvaluationStyle
 const panel=document.createElement('dialog')
 panel.id='questPages'
 panel.setAttribute('aria-labelledby','questHeading')
 panel.innerHTML=`<div class="cover">${stamps[0]}<div><h2 id="questHeading">부탁 수첩</h2><p></p></div><button type="button">닫기</button></div>
 <nav class="questIndex" aria-label="수첩 차례"></nav>
 <div class="sheets" tabindex="0" role="region" aria-label="주민별 부탁 내역"></div>
 <div class="nextStop"><span>주민마다 한 시간에 한 번씩 받을 수 있어. 받은 부탁은 사라지지 않아. 시간은 한국 기준이야.</span><button type="button">주민 만나기</button></div>`
 document.head.append(style)
 document.body.append(panel)
 const summary=panel.querySelector('p')!
 const sheets=panel.querySelector<HTMLElement>('.sheets')!
 // Titles first: every chapter of the notebook is named here, and a tap glides
 // down to it. Nothing is folded away.
 const index=panel.querySelector<HTMLElement>('.questIndex')!
 index.onclick=e=>{
  const at=(e.target as HTMLElement).closest('button')?.dataset.part
  if(at)sheets.querySelector('.'+at)?.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})
 }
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
   sheets.innerHTML=first+group('ready','보상 받으러 가기',ready)+group('active','지금 할 일',active)+group('done','다시 만날 시간',done)+
    (evaluation?lifeEvaluationSheet(evaluation)+lifeMilestoneSheet(evaluation):'')
   const parts:[string,string,number|undefined][]=[['ready','보상',ready.length],['active','지금 할 일',active.length],['done','다시 만날 시간',done.length],
    ['life-evaluation','섬과 집 평가',evaluation?undefined:0],['life-journey','생활기록',evaluation?undefined:0]]
   index.innerHTML=parts.filter(p=>p[2]!==0).map(([part,title,n])=>'<button type="button" data-part="'+part+'">'+title+(n?' <b>'+n+'</b>':'')+'</button>').join('')
  }
  paint()
  panel.showModal()
  sheets.scrollTop=0
  window.clearInterval(timer)
  timer=window.setInterval(paint,1000)
 }
 return {show,open:()=>panel.open}
}
