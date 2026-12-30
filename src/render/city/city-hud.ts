import {rideSpec} from '../../world/city/city-rides.ts'
import {jobText} from '../../world/city/city-jobs.ts'
import type {CityPlay} from '../../world/city/city-play.ts'
import type {CityFlight} from '../../world/city/city-flight.ts'

// One small card says what is going on; the buttons at the right thumb are only
// the ones that do something here and now.
const css=`body.city-playing #game>:not(canvas,.speech){visibility:hidden!important}body.city-playing #game .speech{z-index:21}
#futureCity{position:fixed;inset:0;z-index:20;pointer-events:none;font-family:system-ui,sans-serif;color:#405267}#futureCity[hidden],#futureCity [hidden]{display:none!important}
#futureCity .citybar{position:absolute;top:max(12px,env(safe-area-inset-top));left:12px;right:12px;display:flex;justify-content:space-between;align-items:start;gap:6px}#futureCity .citybar div{display:flex;gap:5px;flex-wrap:wrap;justify-content:end}
#futureCity output{border-radius:18px;background:#fff7df;padding:9px 13px;font-weight:800;max-width:54vw}#futureCity output small{display:block;font-weight:700;font-size:.8em;color:#5a7182;margin-top:2px}
#futureCity button{pointer-events:auto;background:#327a80;color:white;border:2px solid #fff2dc;border-radius:14px;font:bold 14px system-ui,sans-serif;padding:9px 13px;min-height:44px;touch-action:manipulation}#futureCity button:focus-visible{outline:3px solid #203e55}
#futureCity .citypad{position:absolute;bottom:22px;left:18px;width:108px;height:108px;border-radius:50%;border:3px solid white;background:#fff5d9a5;pointer-events:auto;touch-action:none;display:grid;place-items:center}#futureCity i{display:block;width:46px;height:46px;border-radius:50%;background:#327a80;border:3px solid white}
#futureCity .cityhint{position:absolute;bottom:24px;left:146px;background:#203e55c8;color:white;border-radius:12px;padding:6px 11px;font-size:13px}
#futureCity .citytalk{position:absolute;left:50%;bottom:150px;transform:translateX(-50%);width:min(540px,calc(100vw - 36px));box-sizing:border-box;margin:0;background:#fffaf0;border:3px solid #f1d9a8;border-radius:22px;padding:12px 16px;box-shadow:0 6px 0 #d9b98055;line-height:1.5;color:#3c4f5e}#futureCity .citytalk b{display:inline-block;background:#327a80;color:#fff;border-radius:12px;padding:2px 10px;margin-bottom:4px;font-size:.9em}#futureCity .citytalk span{display:block}
#futureCity .city-actions{position:absolute;right:12px;bottom:max(20px,env(safe-area-inset-bottom));display:flex;flex-direction:column;align-items:end;gap:6px}#futureCity [data-city-talk]{background:#f6b94a;color:#4a3420}#futureCity [data-city-job]{background:#e0785c}#futureCity [data-city-bonk]{background:#c47883}#futureCity [data-city-siren]{background:#4d74bd}#futureCity [data-city-siren][aria-pressed=true]{background:#d3483f}#futureCity [data-city-heli]{background:#548e83}#futureCity [data-city-skip]{position:absolute;right:15px;bottom:24px;background:#203e55dd}
#futureCity .city-play-tools{position:absolute;left:12px;top:78px;width:min(250px,60vw);box-sizing:border-box;padding:8px 12px;border:2px solid #f5e3b7;border-radius:16px;background:#fff8e9ee}#futureCity .city-medals{display:flex;justify-content:space-between;align-items:center;font-size:13px;font-weight:800;color:#3b7780}#futureCity .city-stars{letter-spacing:1px;color:#b97a1f}#futureCity .city-play-note{display:block;font-size:13px;line-height:1.35;margin-top:3px;word-break:keep-all}
#futureCity .city-job{margin-top:5px;font-size:13px;font-weight:800;color:#a34a33}#futureCity .city-job b{float:right}#futureCity .city-job div{clear:both;height:6px;border-radius:3px;background:#ecdcc0;margin-top:4px;overflow:hidden}#futureCity .city-job div span{display:block;height:100%;background:#e0785c;border-radius:3px}
@media(max-width:600px){#futureCity .citytalk{bottom:140px}#futureCity:has([data-city-job]:not([hidden])) .citytalk{bottom:228px}#futureCity .cityhint{display:none}#futureCity output{font-size:14px}#futureCity .city-play-tools{top:104px}#futureCity .citybar button{padding:8px 10px;font-size:13px}}
@media(max-height:480px){#futureCity .citytalk{bottom:20px;width:min(420px,46vw)}#futureCity .city-actions{flex-flow:row-reverse wrap;max-width:46vw}}`
export function cityHud(){
 const root=document.createElement('section');root.id='futureCity';root.hidden=true
 root.innerHTML='<style>'+css+`</style><div class="citybar"><output></output><div><button type="button" data-city-chat>대화 · C</button><button type="button" data-city-return>꾸익역 행 열차</button></div></div><div class="citypad"><i></i></div><span class="cityhint">방향키 / WASD로 움직여요</span><p class="citytalk" hidden><b></b><span></span></p>
<div class="city-play-tools" hidden><div class="city-medals"><span data-medals></span><span class="city-stars"></span></div><div class="city-job" hidden><span></span><b></b><div><span></span></div></div><span class="city-play-note" aria-live="polite"></span></div>
<div class="city-actions"><button type="button" data-city-talk hidden></button><button type="button" data-city-heli hidden></button><button type="button" data-city-siren hidden>사이렌 · R</button><button type="button" data-city-bonk hidden></button><button type="button" data-city-job hidden></button><button type="button" data-city-car hidden></button></div><button type="button" data-city-skip hidden>빨리 가기 ▸</button>`
 document.body.append(root)
 const q=<E extends HTMLElement=HTMLElement>(s:string)=>root.querySelector<E>(s)!,b=(s:string)=>q<HTMLButtonElement>('[data-city-'+s+']')
 const text=(e:HTMLElement,t:string)=>{if(e.textContent!==t)e.textContent=t}
 const put=(e:HTMLButtonElement,t:string|undefined)=>{e.hidden=!t;if(t)text(e,t)}
 const card=q('.city-play-tools'),stars=q('.city-stars'),job=q('.city-job'),note=q('.city-play-note'),bar=q('.city-job div span')
 const buttons={talk:b('talk'),heli:b('heli'),siren:b('siren'),bonk:b('bonk'),job:b('job'),car:b('car')}
 return {root,card,buttons,title:q('output'),pad:q('.citypad'),knob:q('i'),chat:b('chat'),back:b('return'),skip:b('skip'),hint:q('.cityhint'),talkBox:q('.citytalk'),who:q('.citytalk b'),line:q('.citytalk>span'),
  show(play:CityPlay,flight:CityFlight,at:{x:number,z:number},talk:string|undefined){
   const {jobs,riding}=play,up=flight.active,near=up||riding?undefined:play.nearCar(at),spec=riding&&rideSpec(riding),target=jobs.job&&jobs.target(play.car()??at)
   put(buttons.car,up?undefined:riding?'내리기 · F':near?rideSpec(near.id).name+' 타기 · F':undefined)
   put(buttons.job,up?undefined:jobs.job?'그만하기 · J':spec?jobText[spec.job].name+' · J':undefined)
   put(buttons.bonk,up?undefined:riding==='fire'&&jobs.job==='fire'?'물 뿌리기 · H':play.canBonk(at)?'뿅망치 · H':undefined)
   put(buttons.siren,!up&&spec&&spec.siren?'사이렌 · R':undefined);buttons.siren.setAttribute('aria-pressed',String(!!riding&&play.sirens.has(riding)))
   put(buttons.heli,up?flight.phase==='tour'?'헬기장 착륙 · L':undefined:flight.canBoard(at,play.stars,!!riding)?'관광 헬기 타기 · L':undefined)
   put(buttons.talk,talk)
   text(q('[data-medals]'),'오늘의 메달 '+jobs.score()+'/15')
   text(stars,play.stars?'장난 '+'★'.repeat(play.stars):'');stars.setAttribute('aria-label','장난 별 '+play.stars+'/5')
   job.hidden=!jobs.job
   if(jobs.job){
    const left=Math.max(0,jobs.limit-jobs.time),here=play.car()??at
    text(job.firstElementChild as HTMLElement,target?target.name+' '+Math.round(Math.hypot(target.x-here.x,target.z-here.z))+'m':jobText[jobs.job].name)
    text(q('.city-job b'),Math.ceil(left)+'초');bar.style.width=left/jobs.limit*100+'%'
   }
   text(note,play.message+(play.quiet>0?' · 쉬어가기 '+Math.ceil(7-play.quiet)+'초':''))
   Object.assign(card.dataset,{stars:play.stars,riding:riding??'',flight:flight.phase,job:jobs.job??'',result:jobs.result})
  }}
}
