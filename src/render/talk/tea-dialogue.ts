import {teaFlavors,teaPage,type TeaTalk} from '../../world/homes/room-activities.ts'

const css=`
#game.tea-time #roomAdvice{display:none}
#teaTalk{position:absolute;bottom:max(5vh,calc(env(safe-area-inset-bottom) + 10px));left:50%;transform:translateX(-50%);
 background:#fff5d9;color:#523422;z-index:4;box-shadow:0 5px #975633,0 10px 22px #5328184d,inset 0 0 0 3px #fffdf4;
 border-radius:33px 38px 29px 36px;width:min(455px,calc(100vw - 406px));box-sizing:border-box;
 font-size:16px;padding:19px 20px 15px;pointer-events:auto;text-shadow:none}
#teaTalk strong{position:absolute;top:-14px;left:24px;transform:rotate(-3deg);background:#30675a;color:#fffbe4;
 font-size:14px;font-weight:800;padding:5px 14px;border-radius:19px;box-shadow:0 3px #194e43}
#teaTalk p{font-weight:700;line-height:1.5;margin:3px 19px 10px 48px;word-break:keep-all;min-height:38px;display:flex;align-items:center}
#teaTalk svg{position:absolute;top:17px;left:12px;width:50px;height:50px;overflow:visible}
#teaTalk .steam{animation:teawisp 2.1s ease-in-out infinite;transform-origin:center}
@keyframes teawisp{0%,100%{transform:translateY(2px);opacity:.7}50%{transform:translateY(-2px);opacity:1}}
@media(prefers-reduced-motion:reduce){#teaTalk .steam{animation:none}}
#teaTalk div{display:flex;justify-content:center;gap:7px}
#teaTalk button{font:inherit;line-height:1.2;font-size:14px;font-weight:800;white-space:nowrap;
 background:#f4deae;color:#604128;padding:10px 12px;border:0;border-radius:13px;box-shadow:0 3px #d2ab74;margin:0;min-height:38px;flex:1}
#teaTalk div button:first-child{background:#367769;color:#fffde6;box-shadow:0 3px #235145}
#teaTalk div button:is(:hover,:focus-visible){background:#ffc754;color:#573315;box-shadow:0 3px #d78347}
#teaTalk button[data-close]{position:absolute;right:6px;top:6px;box-shadow:none;background:transparent;font-size:23px;padding:2px;width:36px}
@media(max-width:845px){
 #teaTalk{bottom:calc(6vh + 119px + env(safe-area-inset-bottom));width:min(420px,93vw);font-size:15px;padding:15px 13px 13px}
 #teaTalk div{gap:6px}#teaTalk button{font-size:13px;padding:9px 6px}
 #teaTalk p{margin-left:48px;margin-bottom:6px}
 #teaTalk svg{left:8px;width:46px;height:46px}
}
@media(max-width:360px),(max-height:550px){
 #teaTalk{padding:11px 10px 10px;font-size:13px}
 #teaTalk strong{font-size:12px;padding:4px 12px;top:-12px}
 #teaTalk p{margin:2px 23px 5px 33px;min-height:30px}
 #teaTalk svg{left:6px;width:35px;height:35px;top:12px}
 #teaTalk div{gap:5px}#teaTalk button{padding:7px 5px;font-size:12px;min-height:34px}
}
@media(max-height:550px) and (min-width:565px){
 #teaTalk{bottom:max(4vh,env(safe-area-inset-bottom));width:min(394px,calc(100vw - 318px));left:46%}
}
@media(max-height:550px) and (max-width:564px){
 #teaTalk{bottom:calc(6vh + 86px)}
}
`

// Inline under the room controls, so walking, the door and the editor stay available.
export function teaDialogue(hud:HTMLElement,choose:(i:number)=>void,close:()=>void){
 const panel=document.createElement('section')
 panel.id='teaTalk'
 panel.className='roomPlay'
 panel.setAttribute('aria-label','차 마시기')
 panel.hidden=true
 panel.innerHTML=`<style>${css}</style>
  <strong></strong>
  <svg viewBox="0 0 60 60" aria-hidden="true" stroke="#7a452d" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round">
   <path class="steam" d="M20 16C26 10 14 9 21 3M31 15Q36 11 31 7" stroke="#c58150" fill="none"/>
   <path d="M7 45Q29 38 50 44C60 55 12 59 7 45Z" fill="#ffedbb"/>
   <path d="M40 25C58 15 59 42 40 39" fill="none" stroke-width="6"/>
   <path d="M40 25C58 15 59 42 40 39" fill="none" stroke="#ffdf8a" stroke-width="2"/>
   <path d="M9 22L13 40C17 51 37 51 41 39L44 22Z" fill="currentColor"/>
   <path d="M9 22C9 15 46 15 44 22C43 28 11 29 9 22" fill="#af5826" stroke="#fff4da"/>
   <path d="M27 41Q14 31 23 30L27 33Q33 26 35 32Q36 35 27 41Z" fill="#fffce8" stroke="none"/>
  </svg>
  <p aria-live="polite"></p><div></div><button type="button" data-close aria-label="찻자리 끝내기">×</button>`
 hud.append(panel)
 const heading=panel.querySelector('strong')!,line=panel.querySelector('p')!,row=panel.querySelector('div')!
 panel.querySelector('button')!.onclick=close
 panel.onkeydown=e=>{if(e.code==='Space')e.stopPropagation()}
 function paint(t:TeaTalk){
  panel.hidden=false
  panel.dataset.stage=t.stage
  hud.classList.add('tea-time')
  const page=teaPage(t)
  heading.textContent=page.title
  line.textContent=page.line
  panel.querySelector('svg')!.style.color='#'+teaFlavors[t.flavor]!.cup.toString(16).padStart(6,'0')
  const focused=row.contains(document.activeElement)
  const buttons=page.options.map((label,i)=>{
   const b=document.createElement('button')
   b.type='button'
   b.textContent=label
   b.onclick=()=>choose(i)
   return b
  })
  row.replaceChildren(...buttons)
  if(focused)buttons[0]!.focus({preventScroll:true})
 }
 function hide(){
  hud.classList.remove('tea-time')
  panel.hidden=true
 }
 return {paint,hide}
}
