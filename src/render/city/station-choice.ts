import {everyText} from '../../world/cruise/timetable.ts'
import {callText,shipClock} from '../../world/cruise/ports.ts'
import {hillPort} from '../../world/shops/port-names.ts'
import {stationLines,parkLine,lapLine,playLines,lineOpen,type IsleId,type LapId,type LineId} from '../../world/travel/station-lines.ts'

// The departure board at 언덕항구: a postcard for every open line, one tap to leave.
const boat='<path d="M44 78h78l-8 12H54z" fill="#33475c"/><path d="M43 76h81v4H43z" fill="#fff8e6"/><path d="M56 68h50v8H56zm6-7h36v7H62z" fill="#fffdf4"/><path d="M68 52h7v9h-7zm14 0h7v9h-7z" fill="#c75244"/><path d="M61 70h4v3h-4zm9 0h4v3h-4zm9 0h4v3h-4zm9 0h4v3h-4zm9 0h4v3h-4z" fill="#4a8fb0"/><path d="M36 91q8-4 16 0t16 0 16 0 16 0 16 0 14 0" fill="none" stroke="#fff" stroke-width="3"/>'
const art:Record<IsleId|'park'|LapId,string>={
 park:'<path d="M0 66Q50 50 160 62V96H0Z" fill="#97c455"/><path d="M40 64 58 32 76 64" stroke="#8a6a9c" stroke-width="4" fill="none"/><circle cx="58" cy="32" r="22" fill="none" stroke="#fff8e6" stroke-width="5"/><path d="M58 10v44M36 32h44" stroke="#fff8e6" stroke-width="2"/><g fill="#e0704e"><circle cx="58" cy="10" r="5"/><circle cx="58" cy="54" r="5"/></g><g fill="#ffc93c"><circle cx="36" cy="32" r="5"/><circle cx="80" cy="32" r="5"/></g><path d="M98 46 116 28l18 18z" fill="#e0704e"/><path d="M101 46h30v18h-30z" fill="#fff8e6"/><path d="M110 64V53h12v11z" fill="#6c4584"/><path d="M116 28V18l9 4-9 4" fill="#ffc93c"/><path d="M0 74h160v22H0z" fill="#4ab3c6"/>'+boat+'',
 lap:'<path d="M22 60q14-26 40-24t34 6 44 18z" fill="#97c455"/><path d="M12 62q70-10 138 0v6H12z" fill="#f0dcb4"/><path d="M62 36V20h10v16z" fill="#bf654b"/><path d="M60 20l7-8 7 8z" fill="#2f8f86"/><circle cx="96" cy="40" r="8" fill="#5aa043"/><circle cx="110" cy="46" r="7" fill="#7dbb48"/><path d="M10 66q70 30 140 0" fill="none" stroke="#fff8e6" stroke-width="3" stroke-dasharray="6 6"/>'+boat+'',
 dankook:'<path d="M0 62Q38 22 78 40T160 48V96H0Z" fill="#97c455"/><path d="M36 38h88v26H36z" fill="#fff8e6"/><path d="M62 38V26l18-14 18 14v12z" fill="#fff8e6"/><path d="M58 27 80 9l22 18z" fill="#5a5460"/><circle cx="80" cy="33" r="5" fill="#fff" stroke="#5a5460" stroke-width="2"/><path d="M43 46h9v8h-9zm15 0h9v8h-9zm35 0h9v8h-9zm15 0h9v8h-9z" fill="#62a5b5"/><path d="M73 48h14v16H73z" fill="#cf9a62"/><circle cx="22" cy="52" r="11" fill="#5aa043"/><circle cx="140" cy="53" r="12" fill="#7dbb48"/>',
 'kkuber-land':'<path d="M0 66Q50 50 160 62V96H0Z" fill="#97c455"/><path d="M52 62 66 34 80 62" stroke="#a88470" stroke-width="4" fill="none"/><circle cx="66" cy="34" r="22" fill="none" stroke="#fff8e6" stroke-width="5"/><path d="M66 12v44M44 34h44" stroke="#fff8e6" stroke-width="2"/><g fill="#e0704e"><circle cx="66" cy="12" r="5"/><circle cx="66" cy="56" r="5"/></g><g fill="#ffc93c"><circle cx="44" cy="34" r="5"/><circle cx="88" cy="34" r="5"/></g><path d="M102 64q8-42 20-20t24 16" stroke="#e0704e" stroke-width="4" fill="none"/><path d="M106 64V48m16 16V46m16 18v-8" stroke="#fff8e6" stroke-width="3"/>',
 'future-city':'<path d="M0 62Q60 52 160 60V96H0Z" fill="#97c455"/><rect x="28" y="26" width="22" height="38" rx="5" fill="#fff8e6"/><rect x="56" y="12" width="24" height="52" rx="9" fill="#9fd8e0"/><rect x="86" y="30" width="20" height="34" rx="5" fill="#f0dcb4"/><rect x="112" y="20" width="22" height="44" rx="9" fill="#fff8e6"/><path d="M33 34h12M33 42h12M33 50h12M91 38h10M91 46h10M117 32h12M117 42h12" stroke="#62a5b5" stroke-width="4"/><path d="M0 60h160" stroke="#7d8fa8" stroke-width="4"/><rect x="50" y="52" width="58" height="10" rx="5" fill="#e0704e"/>'
}
const css=`
#stationChoice{border:0;padding:20px 18px 16px;width:min(680px,94vw);max-height:92dvh;box-sizing:border-box;overflow:auto;border-radius:30px;background:#fffaea;color:#5f4636;box-shadow:0 8px 0 #d8c096,0 22px 40px #12302e55}
#stationChoice::backdrop{background:#12302e55}
#stationChoice h2{margin:0;font-size:22px;letter-spacing:-.02em}
#stationChoice p{margin:3px 0 14px;font-size:15px;font-weight:700;color:#7d6250}
#stationChoice .lines{display:grid;grid-template-columns:repeat(3,1fr);gap:12px}
#stationChoice .lines button{display:grid;gap:4px;padding:8px 8px 12px;border:0;border-radius:14px;background:#fff;color:inherit;font:inherit;text-align:center;cursor:pointer;box-shadow:0 5px 0 var(--ink);transition:transform .16s,box-shadow .16s}
#stationChoice .lines button:is(:hover,:focus-visible){transform:translateY(-3px);box-shadow:0 8px 0 var(--ink)}
#stationChoice .lines button:active{transform:translateY(3px);box-shadow:0 2px 0 var(--ink)}
#stationChoice button:focus-visible{outline:3px solid #f0a23a;outline-offset:3px}
#stationChoice svg{width:100%;border-radius:10px;background:linear-gradient(#a9e4f2,#dff6ee 62%,#4ab3c6 62%)}
#stationChoice b{font-size:19px;color:var(--ink);filter:brightness(.8)}
#stationChoice small{font-size:13px;font-weight:700}
#stationChoice em{justify-self:center;margin-top:3px;padding:4px 11px;border-radius:99px;background:#ffdf93;color:#5b3a2b;font-size:13px;font-weight:800;font-style:normal}
#stationChoice.single{width:min(430px,92vw);text-align:center}
#stationChoice.single .lines{grid-template-columns:1fr}
#stationChoice.pair{width:min(520px,94vw)}#stationChoice.pair .lines{grid-template-columns:1fr 1fr}
#stationChoice .lines button[hidden],#stationChoice .play:empty{display:none}
#stationChoice .play{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:18px}
#stationChoice .play button{display:flex;justify-content:space-between;align-items:center;gap:10px;min-height:48px;padding:6px 14px;border:0;border-radius:14px;background:#f3ead0;box-shadow:0 3px 0 #d8c9a8;color:inherit;font:inherit;font-size:15px;font-weight:800;text-align:left;cursor:pointer}
#stationChoice .play small{flex:none}
#stationChoice .later{display:block;margin:18px auto 0;min-height:44px;padding:0 24px;border:0;border-radius:14px;background:#f3ead0;box-shadow:0 3px 0 #d8c9a8;color:inherit;font:inherit;font-weight:800;cursor:pointer}
@media(max-width:560px){#stationChoice :is(.lines,.play){grid-template-columns:1fr}#stationChoice:not(.single) .lines button{grid-template-columns:112px 1fr;column-gap:12px;text-align:left;padding:8px}#stationChoice:not(.single) svg{grid-row:1/4}#stationChoice:not(.single) em{justify-self:start}}
@media(prefers-reduced-motion:reduce){#stationChoice .lines button{transition:none}}
`
export function stationChoice(reset:()=>void){
 const dialog=document.createElement('dialog')
 dialog.id='stationChoice';dialog.setAttribute('aria-labelledby','stationChoiceName')
 const isles=stationLines.filter(l=>lineOpen(l.id)),cards=isles.length?isles:[parkLine,lapLine],plays=isles.length?playLines.filter(l=>lineOpen(l.id)):[]
 dialog.classList.toggle('single',cards.length===1);dialog.classList.toggle('pair',cards.length===2)
 dialog.innerHTML='<style>'+css+'</style><h2 id="stationChoiceName">'+hillPort+'</h2><p>'+(cards.length===1?cards[0]!.name+'행 유람선이 기다리고 있어요.':isles.length?'어느 섬으로 떠날까요?':'어느 유람선을 탈까요?')+'</p><div class="lines">'+
  cards.map(l=>`<button data-line="${l.id}" style="--ink:${l.ink}"><svg viewBox="0 0 160 96" aria-hidden="true">${art[l.id]}</svg><b>${l.name}</b><small>${l.line}${l.id==='lap'?'<br>'+everyText:''}</small><em>${l.id==='park'?'지금 출발 · 무료':l.id==='lap'?'무료':'둘러보기'}</em></button>`).join('')+
  '</div><div class="play">'+plays.map(l=>`<button data-line="${l.id}">${l.name}<small>${l.way}</small></button>`).join('')+
  '</div><button class="later">다음에 갈게요</button>'
 document.body.append(dialog)
 let depart:((id:LineId|LapId)=>void)|undefined,ticker=0
 // The lap card tells when its next ship leaves.
 const lap=dialog.querySelector<HTMLButtonElement>('[data-line=lap]'),times=()=>{const t=shipClock();if(!lap)return;lap.hidden=t===undefined;dialog.classList.toggle('single',lap.hidden);dialog.classList.toggle('pair',!lap.hidden);if(t!==undefined)lap.querySelector('em')!.textContent=callText('hill',t)}
 dialog.addEventListener('close',()=>clearInterval(ticker))
 const close=()=>{depart=undefined;dialog.close();reset()}
 dialog.querySelector<HTMLButtonElement>('.later')!.onclick=close
 dialog.addEventListener('keydown',e=>e.stopPropagation())
 dialog.addEventListener('cancel',()=>{depart=undefined;reset()})
 dialog.querySelectorAll<HTMLButtonElement>('[data-line]').forEach(b=>{b.onclick=()=>{
  const id=b.dataset.line as LineId|LapId,go=depart
  if(id!=='lap'&&!lineOpen(id))return
  close();go?.(id)
 }})
 return {open:()=>dialog.open,offer(go:(id:LineId|LapId)=>void){if(!dialog.open){reset();depart=go;times();clearInterval(ticker);ticker=window.setInterval(times,500);dialog.showModal()}}}
}
