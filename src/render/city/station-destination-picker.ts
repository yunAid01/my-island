// This dialog selects a destination only. Fares, travel, saves and arrival
// are still owned by the verified route handler.
type Options={city:()=>void,campus?:()=>void,ready:()=>boolean,reset:()=>void}
const styles=`
#stationDestinations{box-sizing:border-box;width:min(450px,calc(100vw - 26px));max-height:calc(100dvh - 28px);padding:20px;border:2px solid #466b61;border-radius:21px;color:#394b42;background:#fff7df;box-shadow:0 8px 0 #47655444,0 18px 55px #183d3b55;font:600 15px system-ui,sans-serif;overflow:auto}
#stationDestinations::backdrop{background:#142c34a6}
#stationDestinations h2{margin:0;font-size:22px;line-height:1.2}
#stationDestinations p{margin:8px 0 17px;font-size:14px;color:#53635b}
#stationDestinations button{box-sizing:border-box;min-height:48px;padding:12px;border:0;border-radius:12px;color:inherit;background:#f2e5c6;font:inherit;cursor:pointer;touch-action:manipulation}
#stationDestinations .station-choice{display:grid;width:100%;grid-template-columns:52px 1fr auto;gap:12px;align-items:center;text-align:left;margin:0 0 11px;background:#d9ece5;border:1px solid #b8d2c7;box-shadow:0 3px #a9c1b0}
#stationDestinations .campus{background:#f5e4bf;border-color:#e4cf9b;box-shadow:0 3px #d9c79c}
#stationDestinations .station-choice:disabled{cursor:not-allowed;color:#6f705c;background:#eae5d8;border-color:#d1c9b7;box-shadow:none}
#stationDestinations svg{width:52px;height:52px;border-radius:11px;background:#fff9e7}
#stationDestinations strong,#stationDestinations small{display:block}
#stationDestinations strong{font-size:17px}
#stationDestinations small{font-size:12px;line-height:1.4;margin-top:4px}
#stationDestinations .station-flag{font-size:12px;white-space:nowrap}
#stationDestinations .station-cancel{width:100%;margin-top:4px}
#stationDestinations button:focus-visible{outline:3px solid #c3702d;outline-offset:2px}
`
const cityIcon='<svg viewBox="0 0 52 52" aria-hidden="true"><path fill="#9bbdc6" d="M4 43V23h10v20zm16 0V8h13v35zm17 0V17h10v26z"/><path fill="#377e85" d="M19 43V15h12v28zm15 0V8h10v35z"/><path stroke="#fff3c1" stroke-width="2" d="M24 21h3m-3 7h3m12-14h3m-3 7h3m-3 7h3"/><path stroke="#527c74" stroke-width="3" d="M4 44h44"/></svg>'
const campusIcon='<svg viewBox="0 0 52 52" aria-hidden="true"><path fill="#87a66f" d="M8 43a7 7 0 0 1 0-14 8 8 0 0 1 4-11 9 9 0 0 1 5 14v11zM38 43V29a8 8 0 0 1 12 10v4z"/><path fill="#d8b07b" d="M13 25h27v18H13z"/><path fill="#a15e49" d="M9 25 26 12l18 13z"/><path fill="#fff0cd" d="M24 32h6v11h-6zM17 29h4v6h-4zm17 0h4v6h-4z"/><path stroke="#6d875f" stroke-width="3" d="M5 44h42"/></svg>'
export function stationDestinationPicker(options:Options){
 const dialog=document.createElement('dialog')
 dialog.id='stationDestinations';dialog.setAttribute('aria-labelledby','stationDestinationTitle');dialog.setAttribute('aria-describedby','stationDestinationPrompt')
 dialog.innerHTML='<style>'+styles+'</style><h2 id="stationDestinationTitle">꾸익역 · 행선지</h2><p id="stationDestinationPrompt">어디로 떠날까요? 행선지를 고르면 승차 안내를 받을 수 있어요.</p>'+
  '<button type="button" class="station-choice" data-station-city>'+cityIcon+'<span><strong>미래도시</strong><small>높은 빌딩과 신나는 도시 탐험</small></span><span class="station-flag" aria-hidden="true">›</span></button>'+
  '<button type="button" class="station-choice campus" data-station-campus>'+campusIcon+'<span><strong>단국대학교 죽전캠퍼스</strong><small>정원과 벤치가 있는 평화로운 산책</small></span><span class="station-flag"></span></button>'+
  '<button type="button" class="station-cancel" data-station-close>다음에 갈게요</button>'
 document.body.append(dialog)
 const city=dialog.querySelector<HTMLButtonElement>('[data-station-city]')!,campus=dialog.querySelector<HTMLButtonElement>('[data-station-campus]')!
 const cancel=dialog.querySelector<HTMLButtonElement>('[data-station-close]')!
 let armed=false
 const close=()=>{if(!dialog.open)return;armed=false;dialog.close();options.reset()}
 const pick=(run:()=>void)=>{
  if(!armed||!dialog.open)return
  close()
  if(options.ready())run()
 }
 city.onclick=()=>pick(options.city)
 campus.onclick=()=>{if(options.campus)pick(options.campus)}
 cancel.onclick=close
 dialog.addEventListener('cancel',e=>{e.preventDefault();close()})
 dialog.addEventListener('close',()=>{if(!dialog.open)armed=false})
 dialog.addEventListener('keydown',e=>e.stopPropagation())
 return {
  opened:()=>dialog.open,
  close,
  open(next:Options=options){
   if(dialog.open||!next.ready()||document.querySelector('dialog[open]'))return false
   options=next;options.reset();campus.disabled=!options.campus
   campus.querySelector('.station-flag')!.textContent=options.campus?'무료 체험':'준비 중'
   armed=true;dialog.showModal();city.focus();return true
  }
 }
}
