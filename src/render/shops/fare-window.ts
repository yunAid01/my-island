import {guides} from '../../world/quests/island-guide.ts'
import {board,quote,partyFare,type Stop} from '../../world/travel/travel-fares.ts'
import {speakLine} from '../talk/talk-text.ts'
import {names,ids} from '../../world/land/terrain.ts'

type Host={state:()=>{miles:number},save:()=>void,locked:()=>boolean,reset:()=>void,notice:(text:string)=>void}
export type Fares={offer:(from:Stop,to:Stop,go:()=>void)=>void,collect:(from:Stop,to:Stop)=>void}
const place=(s:Stop)=>s==='city'?'미래도시':names[ids.indexOf(s)]!
const inks:Record<Stop,string>={home:'#1f7f77',lava:'#a8482f',sky:'#4379ad',ice:'#397fb2',amazon:'#2f7f58',deep:'#6d5299',desert:'#b2622f',squirrel:'#9a5230',moon:'#4d4483',city:'#3a5fa8'}
const css=`
#fareTalk .fare-ticket{--ink:#1f7f77;display:grid;grid-template-columns:1fr 96px;margin:2px auto 14px;max-width:430px;color:#4c352b;filter:drop-shadow(0 4px 5px #4a2f1f40);transform:rotate(-1.2deg)}
#fareTalk .fare-ticket>div{background:#fff7e0;padding:13px 16px;min-width:0}
#fareTalk .fare-body{border-radius:14px 0 0 14px;border-left:12px solid var(--ink);-webkit-mask:radial-gradient(circle 9px at 100% 0,#0000 98%,#000) top/100% 51% no-repeat,radial-gradient(circle 9px at 100% 100%,#0000 98%,#000) bottom/100% 51% no-repeat;mask:radial-gradient(circle 9px at 100% 0,#0000 98%,#000) top/100% 51% no-repeat,radial-gradient(circle 9px at 100% 100%,#0000 98%,#000) bottom/100% 51% no-repeat}
#fareTalk .fare-stub{display:flex;flex-direction:column;align-items:center;justify-content:center;border-radius:0 14px 14px 0;border-left:3px dashed #d8bf93;-webkit-mask:radial-gradient(circle 9px at 0 0,#0000 98%,#000) top/100% 51% no-repeat,radial-gradient(circle 9px at 0 100%,#0000 98%,#000) bottom/100% 51% no-repeat;mask:radial-gradient(circle 9px at 0 0,#0000 98%,#000) top/100% 51% no-repeat,radial-gradient(circle 9px at 0 100%,#0000 98%,#000) bottom/100% 51% no-repeat}
#fareTalk .fare-ticket small{display:block;font-size:12px;font-weight:800;color:var(--ink)}
#fareTalk .fare-route{display:flex;align-items:center;gap:8px;font-size:clamp(15px,4.1vw,22px);font-weight:900;margin:5px 0 3px;white-space:nowrap}
#fareTalk .fare-route svg{flex:none;width:26px;height:16px;color:var(--ink)}
#fareTalk .fare-stub b{font-size:25px;line-height:1.1;color:var(--ink)}
#fareTalk .fare-purse{font-size:12.5px;font-weight:700;color:#7d6250}
#fareTalk .fare-buttons{display:flex;flex-wrap:wrap;gap:8px}
#fareTalk .fare-buttons button{flex:1 1 140px;min-height:46px;padding:12px 14px;background:#ffdf93;color:#5b3a2b;font-weight:800}
#fareTalk .fare-buttons [data-fare-pay]{background:#167463;color:#fff}
#fareTalk .fare-buttons button:disabled{background:#e8dcc0;color:#8a7560}
`
export function fareWindow(host:Host):Fares&{open:()=>boolean,party:ReturnType<typeof partyFare>}{
 const dialog=document.createElement('dialog')
 dialog.id='fareTalk';dialog.setAttribute('aria-labelledby','fareName')
 dialog.style.cssText='margin:auto auto max(4dvh,env(safe-area-inset-bottom));max-width:95vw;max-height:92dvh'
 dialog.innerHTML='<style>'+css+'</style><div><b id="fareName"></b></div><p></p>'+
  '<div class="fare-ticket"><div class="fare-body"><small></small><div class="fare-route"><span></span><svg viewBox="0 0 26 16" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-label="에서"><path d="M2 8h20M16 2l6 6-6 6"/></svg><span></span></div><span class="fare-purse"></span></div>'+
  '<div class="fare-stub"><small>요금</small><b></b><small>마일</small></div></div><div class="fare-buttons"><button data-fare-pay></button><button data-fare-close>다음에 갈게요</button></div>'
 document.body.append(dialog)
 const q=<E extends HTMLElement>(s:string)=>dialog.querySelector<E>(s)!
 const pay=q<HTMLButtonElement>('[data-fare-pay]'),[start,end]=[...dialog.querySelectorAll('.fare-route span')]
 let go:(()=>void)|undefined
 const close=()=>{go=undefined;dialog.close();host.reset()}
 q('[data-fare-close]').onclick=close
 dialog.addEventListener('keydown',e=>e.stopPropagation())
 dialog.addEventListener('cancel',()=>{go=undefined;host.reset()})
 pay.onclick=()=>{const run=go;close();run?.()}
 return {
  open:()=>dialog.open,
  party:partyFare(host.state,host.locked,(to,paid)=>{host.save();host.notice(place(to)+'행 차표 값 '+paid+'마일리지를 냈어.')}),
  offer(from,to,run){
   if(dialog.open)return
   host.reset();go=run
   const {price,due,short,free}=quote(from,to,host.state(),host.locked()),rail=from==='city'||to==='city'
   q('#fareName').textContent=from==='city'?'미래도시역 역무원':rail?'언덕항구 매표원':'안내원 '+guides[from as keyof typeof guides].name
   const line=free==='locked'?'지금은 저장이 잠겨 있어서 표 값을 받지 않을게요. 조심히 다녀와요!':
    free==='kind'?'마일이 모자라도 괜찮아요. 집에 가는 길은 그냥 태워 드릴게요.':
    short?short+'마일이 모자라요. 나무를 하거나 물고기를 팔고 다시 들러 주세요.':
    to==='home'?'이제 돌아갈 시간이군요. '+(rail?'열차':'배')+'표 한 장 끊어 드릴까요?':place(to)+' 가는 표를 끊어 드릴까요? 값은 탈 때 받아요.'
   speakLine(q('p'),line)
   q('.fare-ticket').style.setProperty('--ink',inks[to==='home'?from:to])
   q('.fare-body small').textContent=rail?'꾸익철도 승차권':'꾸익 항해 승선권'
   start!.textContent=place(from);end!.textContent=place(to)
   q('.fare-purse').textContent=host.state().miles.toLocaleString('ko-KR')+'마일 있어요'
   q('.fare-stub b').textContent=String(free?0:price)
   pay.textContent=free?'무료로 타기':'표 사기 · '+due+'마일';pay.disabled=!!short
   dialog.showModal()
  },
  collect(from,to){
   const paid=board(from,to,host.state(),host.locked())
   if(!paid)return
   host.save();host.notice(place(to)+'행 표 · '+paid+'마일을 냈어.')
  }
 }
}
