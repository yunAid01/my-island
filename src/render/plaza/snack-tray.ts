const cup=`<svg aria-hidden="true" viewBox="0 0 72 60" stroke="#73462e" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round">
 <ellipse cx="33" cy="48" rx="29" ry="7" fill="#ffe6a5"/>
 <path fill="none" stroke="#ba7541" d="M28 14q6-5 0-11m10 12q-6-5 0-11"/>
 <path fill="#81c7ad" d="M50 27c18-9 24 17-2 17v-5c15 0 16-14 2-6Z"/>
 <path fill="#47aa95" d="M11 25Q12 51 32 49T53 25Z"/>
 <ellipse fill="#fff3cc" cx="32" cy="25" rx="21" ry="7"/>
 <ellipse cx="32" cy="27" rx="15" ry="4" stroke="none" fill="#bc652e"/>
 <path fill="none" stroke="#fff2ba" d="M18 34q2 5 7 7"/>
</svg>`
const cookie=`<svg aria-hidden="true" viewBox="0 0 72 60" stroke="#814223" stroke-width="2.5" stroke-linejoin="round">
 <path fill="#d48138" d="M31 9Q37 1 42 12L48 20 62 22Q72 24 64 34L54 42 55 51Q55 59 47 56L35 51 22 57Q14 58 15 48L16 41 6 32Q0 24 10 22L25 19Z"/>
 <path fill="#ffcd6a" d="M31 6Q37-2 42 9L48 17 62 19Q72 21 64 29L53 37 55 47Q55 55 47 51L35 46 22 52Q14 54 15 44L16 36 6 27Q0 20 10 18L25 16Z"/>
 <path fill="none" stroke="#ffedb1" stroke-linecap="round" d="M14 23L28 21 36 10"/>
 <g fill="#82442a"><circle cx="34" cy="23" r="2"/><circle cx="43" cy="36" r="2"/><circle cx="24" cy="34" r="2"/><circle cx="52" cy="26" r="1.5"/></g>
</svg>`
const style=`
#roomSnack{position:absolute;right:4vw;top:max(calc(4vh + 62px),calc(env(safe-area-inset-top) + 62px));color:#6c3d23;background:#ffe6a0;padding:9px 16px}
#roomSnack svg{width:26px;vertical-align:middle;margin-right:5px;transform:rotate(-9deg)}
#snackTray{background:#fff7e4;color:#69442b;border:4px solid #fffdf2;border-radius:34px;width:min(360px,93vw);padding:20px 17px;text-align:center;box-shadow:0 5px #d89e62,0 24px 42px #32181559}
#snackTray::backdrop{background:#35211f75}
#snackTray h2{font-size:20px;margin:0 0 16px}
#snackTray section{display:flex;gap:12px;margin-bottom:17px}
#snackTray [data-snack]{flex:1;color:#66391c;background:#ffe2a5;box-shadow:0 4px #eab26d;padding:14px 4px;font-size:14px}
#snackTray [data-snack=tea]{background:#c2edd7;box-shadow:0 4px #88c2aa;color:#1c5a50}
#snackTray svg{width:56px;display:block;margin:0 auto 10px}
#snackTray [data-close]{background:#744928;color:#fff6dc;padding:10px 20px;font-size:14px}
#snackTray button:focus-visible{outline:3px solid #276856;outline-offset:3px}
@media(max-width:720px){#roomSnack{top:max(4vh,env(safe-area-inset-top));right:calc(4vw + 113px);font-size:13px;padding:8px 13px}}
@media(max-height:500px) and (min-width:540px){#roomSnack{top:calc(4vh + 52px);right:4vw}}
`

export function snackTray(hud:HTMLElement,choose:(kind:'cookie'|'tea')=>void,reset:()=>void){
 const button=document.createElement('button'),panel=document.createElement('dialog')
 button.id='roomSnack';button.className='roomPlay';button.innerHTML=cookie+'간식'
 button.setAttribute('aria-haspopup','dialog')
 panel.id='snackTray'
 panel.setAttribute('aria-labelledby','snackTitle')
 panel.innerHTML=`<style>${style}</style><h2 id="snackTitle">무슨 간식을 먹을까?</h2>
 <section><button data-snack="cookie">${cookie}별 쿠키 먹기</button>
 <button data-snack="tea">${cup}따뜻한 차 마시기</button></section>
 <button data-close>다음에 먹기</button>`
 hud.append(button,panel)
 button.onclick=()=>{reset();panel.showModal()}
 const close=()=>{if(panel.open)panel.close()}
 for(const kind of ['cookie','tea'] as const){
  panel.querySelector<HTMLButtonElement>('[data-snack='+kind+']')!.onclick=()=>{
   close();choose(kind)
  }
 }
 panel.querySelector<HTMLButtonElement>('[data-close]')!.onclick=close
 panel.onkeydown=e=>{
  e.stopPropagation()
  if(e.repeat&&(e.code==='Space'||e.code==='Enter'||e.code==='Escape'))e.preventDefault()
 }
 return {button,close,opened:()=>panel.open}
}
