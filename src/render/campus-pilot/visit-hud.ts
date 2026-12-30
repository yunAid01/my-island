import {cityStick} from '../city/city-stick.ts'
const css=`body.campus-playing #game>:not(canvas){visibility:hidden!important}
#campusVisit{position:fixed;inset:0;z-index:20;pointer-events:none;color:#344e54;font:700 15px system-ui,sans-serif}
#campusVisit[hidden]{display:none}#campusVisit header{position:absolute;top:max(12px,env(safe-area-inset-top));left:12px;right:12px;display:flex;gap:8px;justify-content:space-between;align-items:flex-start}
#campusVisit output{border:3px solid #e9ceaa;border-radius:19px;background:#fff9ea;padding:9px 12px;max-width:55vw}
#campusVisit output small{display:block;margin-top:3px;font-size:12px;color:#678775}
#campusVisit button{pointer-events:auto;background:#307877;color:white;border:3px solid #fff4da;box-shadow:0 3px #aa9d75;border-radius:14px;min-height:44px;padding:8px 12px;font:700 14px system-ui;touch-action:manipulation}
#campusVisit .pad{position:absolute;bottom:22px;left:18px;width:108px;height:108px;border-radius:50%;border:3px solid white;background:#fff5d9a5;pointer-events:auto;touch-action:none;display:grid;place-items:center}
#campusVisit i{display:block;width:46px;height:46px;border-radius:50%;background:#327a80;border:3px solid white}
#campusVisit .caption{position:absolute;bottom:26px;left:146px;border-radius:13px;background:#fff8e9e8;padding:8px 12px}
@media(max-width:600px){#campusVisit .caption{display:none}#campusVisit button{font-size:13px}}`
export function campusVisitHud(active:()=>boolean,leave:()=>void){
 const root=document.createElement('section');root.id='campusVisit';root.hidden=true
 root.innerHTML='<style>'+css+'</style><header><output>단국대학교 산책<small>평화로운 학원길 · 무료 체험</small></output><button type="button" data-campus-return>꾸익역 돌아가기</button></header><div class="pad" aria-label="이동 조이스틱"><i></i></div><span class="caption">방향키 / WASD · Esc 돌아가기</span>'
 document.body.append(root)
 const pad=root.querySelector<HTMLElement>('.pad')!,knob=root.querySelector<HTMLElement>('i')!
 root.querySelector<HTMLButtonElement>('button')!.onclick=leave
 const stick=cityStick({pad,knob},active,(code,again)=>{if(code==='Escape'){if(!again)leave();return true}return false})
 return {root,stick}
}
