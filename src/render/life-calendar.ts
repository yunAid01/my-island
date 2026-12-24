import {islandCalendar,calendarDate,wishStatus,starlightAction} from '../world/life-calendar.js'
import type {Settlement} from '../world/settlement.ts'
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
#lifeCalendar button:focus-visible{outline:3px solid #e6af53;outline-offset:2px}
`
const skyArt='<svg viewBox="0 0 180 150" aria-hidden="true"><path d="M180 85Q151 72 133 85T79 99T32 100L0 120V150H180Z" fill="#4c8d81"/><path d="M180 106Q140 92 108 116T43 121L0 139V150H180Z" fill="#326a6c"/><circle cx="127" cy="40" r="25" fill="#ffe7a8"/><path d="M69 22h40M89 2v40M33 64h20M43 54v20M158 75h12M164 69v12" stroke="#fff3bc" stroke-width="2" stroke-linecap="round"/><path d="M114 7 94 23" stroke="#fffbe8" stroke-width="3" stroke-linecap="round"/></svg>'
export function lifeCalendar(ctx:Options){
 const el=document.createElement('dialog')
 el.id='lifeCalendar';el.setAttribute('aria-labelledby','lifeCalTitle')
 el.innerHTML='<style>'+style+'</style><header><h2 id="lifeCalTitle">꾸익섬 생활 달력</h2><button aria-label="달력 닫기">×</button></header><div class="skycard">'+skyArt+'<strong></strong><span></span></div><div class="forecast"><b>별똥별 소식</b><span></span></div><div class="stash"><b>별빛 조각 보관함</b><span></span></div><p class="status" role="status"></p><button class="wish"></button><small>하루는 오전 5시에 바뀌어요. 소원을 놓쳐도 불이익은 없어요. 받은 조각은 이 달력에 보관됩니다.</small>'
 document.body.append(el)
 const one=<E extends HTMLElement>(s:string)=>el.querySelector<E>(s)!
 const btn=one<HTMLButtonElement>('.wish')
 const status=one('.status')
 let timer:ReturnType<typeof setInterval>|undefined
 function render(){
  const now=ctx.now(),v=islandCalendar(now),home=ctx.home(),state=wishStatus(home.starlight,now)
  if(!v)return
  one('.skycard').dataset.night=String(v.night)
  one('.skycard strong').textContent=v.month+'월 '+v.date+'일 · '+v.season
  one('.skycard span').textContent=(v.night?'별빛 밤':'포근한 낮')+' · '+String(Math.floor(v.hour)).padStart(2,'0')+':'+String(Math.floor(v.hour*60)%60).padStart(2,'0')+' (KST)'
  one('.forecast span').textContent=v.meteor?'오늘 밤 19시 ~ 새벽 5시':calendarDate(v.next)+' 밤'
  one('.stash span').textContent=(home.starlight?.shards??0)+'개'
  const prompts={wish:'별똥별이 떠오르는 밤이에요. 오늘의 소원을 남겨 봐요.',claim:'어젯밤 소원이 조각이 되어 도착했어요!',waiting:'소원을 빌었어요. 다음 섬의 하루가 되면 조각을 받을 수 있어요.',done:'오늘의 별빛 조각을 받았어요.',wait:'다음 별똥별 밤을 기다려요. 언제든 다시 열어 볼 수 있어요.',unavailable:'섬 시계를 확인해 주세요.'}
  const allowed=state==='wish'||state==='claim'
  btn.textContent=state==='wish'?'소원 빌기':state==='claim'?'별빛 조각 받기':state==='waiting'?'소원 기록 완료':'별빛 기다리기'
  btn.disabled=!allowed||ctx.locked()||!ctx.canWish()
  status.textContent=allowed&&ctx.locked()?'저장 상태를 확인해 주세요.':allowed&&!ctx.canWish()?'꾸익섬 야외에서 이용할 수 있어요.':prompts[state]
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