import {attendanceStatus,stampAttendance,claimAttendance} from '../../world/quests/attendance.js'
import {boksulCardArt} from '../cards/art/boksul-card-art.ts'
import {islandCalendar,calendarDate,wishStatus,starlightAction} from '../../world/quests/life-calendar.js'
import {monthlyGuide} from '../../world/quests/seasonal-guide.ts'
import type {Settlement} from '../../world/land/settlement.ts'
type Options={home:()=>Settlement,now:()=>number,canWish:()=>boolean,locked:()=>boolean,save:()=>void,notice:(s:string)=>void}
const style=`
#lifeCalendar{width:min(470px,94vw);max-height:91dvh;box-sizing:border-box;border:3px solid #fff9e9;border-radius:26px;background:#fff5dd;color:#694730;padding:16px;box-shadow:0 5px #d1ac78,0 15px 45px #142c4b77;overflow:auto;word-break:keep-all}
#lifeCalendar::backdrop{background:#142b4879}
#lifeCalendar header{display:flex;align-items:center;justify-content:space-between;position:static;background:none;box-shadow:none;padding:0 0 10px}
#lifeCalendar h2{font-size:21px;color:#346759;margin:0}
#lifeCalendar header button{border:0;border-radius:50%;background:#f2dcb6;color:#6d4730;width:38px;height:38px;font-size:23px}
#lifeCalendar .skycard{position:relative;overflow:hidden;min-height:150px;border-radius:18px;padding:14px;background:linear-gradient(155deg,#233d75,#516aa1 58%,#baaedb);color:#fff5e4;border:2px solid #c6b4d9;box-shadow:0 3px #998bb5}
#lifeCalendar .skycard[data-night=false]{background:linear-gradient(155deg,#99cfd8,#cee5e5 65%,#fff0ba);color:#285c68;border-color:#fff5d9}
#lifeCalendar .skycard strong{display:block;font-size:26px}
#lifeCalendar .skycard > span{font-size:13px}
#lifeCalendar .skycard svg{position:absolute;bottom:0;right:0;width:58%;height:100%;opacity:.7;pointer-events:none}
#lifeCalendar .forecast,#lifeCalendar .stash{display:flex;justify-content:space-between;gap:8px;align-items:center;background:#f7e6bc;border-radius:12px;margin:10px 0;padding:10px 12px;font-size:14px}
#lifeCalendar .stash{background:#e9e9d5;color:#416651}
#lifeCalendar .status{line-height:1.55;font-size:14px;margin:9px 2px;color:#65503d}
#lifeCalendar .wish{display:block;width:100%;min-height:44px;border:0;border-radius:15px;background:#347c78;color:#fffce9;font-weight:800;font-size:16px;box-shadow:0 3px #285b61;padding:10px}
#lifeCalendar .wish:disabled{background:#dfd3b8;color:#746959;box-shadow:none;cursor:default}
#lifeCalendar small{display:block;color:#795f46;margin:8px 2px 0;font-size:12px}
#lifeCalendar .monthly-note{margin-top:12px;padding:11px 13px;border:1px solid #d7bc8b;border-radius:14px;background:#f9edca;line-height:1.45}
#lifeCalendar .monthly-note h3{font-size:15px;margin:0;color:#416651}
#lifeCalendar .monthly-note b{display:block;margin:5px 0 2px;font-size:14px;color:#734b2d}
#lifeCalendar .monthly-note p{font-size:13px;margin:4px 0;color:#65503d}
#lifeCalendar .attendance{margin-top:15px;padding:12px;border:1px solid #dfcfa7;background:#fff8e8;border-radius:17px}
#lifeCalendar .attendance h3{margin:0;color:#396c59;font-size:17px}
#lifeCalendar .attendance .attendance-count{font-size:13px;margin:4px 0 8px;color:#755937}
#lifeCalendar .attendance-stamp{width:100%;min-height:40px;border:0;border-radius:12px;background:#d989a6;color:white;box-shadow:0 3px #b96e8b;font-weight:800}
#lifeCalendar .attendance-stamp:disabled{color:#756957;background:#e8ddc7;box-shadow:none}
#lifeCalendar .attendance-gifts{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;margin-top:10px}
#lifeCalendar .attendance-gift{background:#f7e6c8;border:1px solid #d5bd93;border-radius:10px;padding:5px;display:flex;flex-direction:column;align-items:center;gap:3px;text-align:center;font-size:11px}
#lifeCalendar .attendance-gift svg{width:min(68px,100%);height:auto}
#lifeCalendar .attendance-gift[data-earned=false] svg{opacity:.6}
#lifeCalendar .attendance-gift b{font-size:11px;line-height:1.25}
#lifeCalendar .attendance-gift button{min-height:34px;border:0;border-radius:8px;background:#327f70;color:#fff9df;padding:4px 3px;font-size:11px;font-weight:800;width:100%}
#lifeCalendar .attendance-gift button:disabled{background:#ddcfb6;color:#6d5a43}
#lifeCalendar button:focus-visible{outline:3px solid #e6af53;outline-offset:2px}
`
const skyArt='<svg viewBox="0 0 180 150" aria-hidden="true"><path d="M180 85Q151 72 133 85T79 99T32 100L0 120V150H180Z" fill="#4c8d81"/><path d="M180 106Q140 92 108 116T43 121L0 139V150H180Z" fill="#326a6c"/><circle cx="127" cy="40" r="25" fill="#ffe7a8"/><path d="M69 22h40M89 2v40M33 64h20M43 54v20M158 75h12M164 69v12" stroke="#fff3bc" stroke-width="2" stroke-linecap="round"/><path d="M114 7 94 23" stroke="#fffbe8" stroke-width="3" stroke-linecap="round"/></svg>'
export function lifeCalendar(ctx:Options){
 const el=document.createElement('dialog')
 el.id='lifeCalendar';el.setAttribute('aria-labelledby','lifeCalTitle')
 el.innerHTML='<style>'+style+'</style><header><h2 id="lifeCalTitle">꾸익섬 생활 달력</h2><button aria-label="달력 닫기">×</button></header><div class="skycard">'+skyArt+'<strong></strong><span></span></div><div class="forecast"><b>별똥별 소식</b><span></span></div><div class="stash"><b>별빛 조각 보관함</b><span></span></div><p class="status" role="status"></p><button class="wish"></button><small>하루는 오전 5시에 바뀌어요. 소원을 놓쳐도 불이익은 없어요. 받은 조각은 이 달력에 보관됩니다.</small><section class="monthly-note" aria-labelledby="monthGuideTitle"><h3 id="monthGuideTitle"></h3><b></b><p></p><small>이달의 추천 활동이에요. 각 활동의 이용 조건은 그대로예요.</small></section><section class="attendance"><h3>복슬이 출석 수첩</h3><p class="attendance-count"></p><button class="attendance-stamp">오늘 도장 찍기</button><div class="attendance-gifts"></div><small>연속 출석이 아니어도 괜찮아요. 도장과 기념품은 계속 간직해요.</small></section>'
 document.body.append(el)
 const one=<E extends HTMLElement>(s:string)=>el.querySelector<E>(s)!
 const btn=one<HTMLButtonElement>('.wish')
 const status=one('.status')
 const stamp=one<HTMLButtonElement>('.attendance-stamp')
 const gifts=one('.attendance-gifts')
 let guideStamp=''
 let giftStamp=''
 let timer:ReturnType<typeof setInterval>|undefined
 function render(){
  const now=ctx.now(),v=islandCalendar(now),home=ctx.home(),state=wishStatus(home.starlight,now)
  if(!v)return
  one('.skycard').dataset.night=String(v.night)
  one('.skycard strong').textContent=v.month+'월 '+v.date+'일 · '+v.season
  one('.skycard span').textContent=(v.night?'별빛 밤':'포근한 낮')+' · '+String(Math.floor(v.hour)).padStart(2,'0')+':'+String(Math.floor(v.hour*60)%60).padStart(2,'0')+' (KST)'
  one('.forecast span').textContent=v.meteor?'오늘 밤 19시 ~ 새벽 5시':calendarDate(v.next)+' 밤'
  const guide=monthlyGuide(now)
  const signatureMonth=guide?guide.year+'/'+guide.month:''
  if(guide&&guideStamp!==signatureMonth){
   guideStamp=signatureMonth
   one('.monthly-note h3').textContent=guide.month+'월 · '+guide.title
   one('.monthly-note b').textContent=guide.place
   one('.monthly-note p').textContent=guide.activity
  }
  one('.stash span').textContent=(home.starlight?.shards??0)+'개'
  const prompts={wish:'별똥별이 떠오르는 밤이에요. 오늘의 소원을 남겨 봐요.',claim:'어젯밤 소원이 조각이 되어 도착했어요!',waiting:'소원을 빌었어요. 다음 섬의 하루가 되면 조각을 받을 수 있어요.',done:'오늘의 별빛 조각을 받았어요.',wait:'다음 별똥별 밤을 기다려요. 언제든 다시 열어 볼 수 있어요.',unavailable:'섬 시계를 확인해 주세요.'}
  const allowed=state==='wish'||state==='claim'
  btn.textContent=state==='wish'?'소원 빌기':state==='claim'?'별빛 조각 받기':state==='waiting'?'소원 기록 완료':'별빛 기다리기'
  btn.disabled=!allowed||ctx.locked()||!ctx.canWish()
  const attendance=attendanceStatus(home.attendance,now)
  one('.attendance-count').textContent='누적 '+attendance.count+'일'
  stamp.textContent=attendance.canStamp?'오늘 도장 찍기':'오늘 도장 완료'
  stamp.disabled=!attendance.canStamp||ctx.locked()
  const signature=JSON.stringify([attendance.count,attendance.gifts.map(g=>g.claimed),ctx.locked()])
  if(giftStamp!==signature){
   giftStamp=signature;gifts.replaceChildren()
   attendance.gifts.forEach((gift,i)=>{
    const card=document.createElement('article');card.className='attendance-gift';card.dataset.earned=String(gift.claimed)
    card.innerHTML=boksulCardArt({suit:'H',rank:[1,6,12][i]!})
    const title=document.createElement('b');title.textContent=gift.title
    const progress=document.createElement('span');progress.textContent=Math.min(attendance.count,gift.day)+'/'+gift.day+'일'
    const claim=document.createElement('button');claim.textContent=gift.claimed?'간직했어요':gift.ready?'받기':'기다려요';claim.disabled=!gift.ready||ctx.locked()
    claim.onclick=()=>{
     if(ctx.locked())return
     const earned=claimAttendance(ctx.home(),i)
     if(earned){ctx.save();ctx.notice(earned.title+'을 받았어요. '+earned.note)}
     render()
    }
    card.append(title,progress,claim);gifts.append(card)
   })
  }
  status.textContent=allowed&&ctx.locked()?'저장 상태를 확인해 주세요.':allowed&&!ctx.canWish()?'꾸익섬 야외에서 이용할 수 있어요.':prompts[state]
 }
 stamp.onclick=()=>{
  if(!ctx.locked()&&stampAttendance(ctx.home(),ctx.now())){ctx.save();ctx.notice('오늘도 복슬이랑 하나의 추억을 쌓았어요!')}
  render()
 }
 btn.onclick=()=>{
  if(ctx.locked()||!ctx.canWish())return
  const result=starlightAction(ctx.home(),ctx.now())
  if(result){ctx.save();ctx.notice(result==='wish'?'별빛에 소원을 남겼어요. ✦':'별빛 조각 한 개를 보관했어요.')}
  render()
 }
 one<HTMLButtonElement>('header button').onclick=()=>el.close()
 el.addEventListener('close',()=>{if(timer)clearInterval(timer);timer=undefined})
 function open(){
  if(el.open)return
  render();el.showModal();timer=setInterval(render,1000)
 }
 return {open,isOpen:()=>el.open}
}