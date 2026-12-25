import {fishingTargets,type FishReaction,type FishingChallenge} from '../../../world/fishing/encounter/fishing-challenge.ts'
import {fightLane} from './fishing-view.ts'
const reactions:Record<FishReaction,{name:string,warning:string,active:string}>={
 burst:{name:'질주',warning:'빠르게 달려갈 것 같아!',active:'질주! 타이밍이 빨라져'},
 reverse:{name:'방향 전환',warning:'몸을 돌리려고 해!',active:'방향을 바꿨어!'},
 stop:{name:'급정지',warning:'갑자기 멈출 것 같아!',active:'멈췄다! 기다려 보자'},
 dive:{name:'잠수',warning:'물 밑으로 숨으려 해!',active:'잠수! 지금은 당기면 안 돼'}
}
const heart='<svg viewBox="0 0 32 30" aria-hidden="true"><path d="M16 27C8 21 2.6 16 2.6 9.8 2.6 5.4 5.9 2.6 9.5 2.6c2.8 0 5 1.5 6.5 4 1.500-2.500 3.700-4 6.500-4 3.600 0 6.900 2.800 6.900 7.200C29.400 16 24 21 16 27Z" fill="var(--heart,#f0595c)" stroke="#fffbea" stroke-width="2.600" stroke-linejoin="round"/><path d="M7.600 9.800q.2-2.700 2.700-3.300" fill="none" stroke="#fff" stroke-width="2.200" stroke-linecap="round" opacity=".85"/></svg>'
// Our own round-bellied fish with a leaf tail, used on the badge and button.
const fishArt='<svg viewBox="0 0 64 46" aria-hidden="true"><path d="M20 23Q9 21 4 9q13-1 18 8M20 23Q9 26 5 38q12 0 17-9" fill="#ffd873" stroke="#1d5f63" stroke-width="2.600" stroke-linejoin="round"/><path d="M17 23C22 9 38 5 49 11q10 5 11 12-2 8-12 13C36 40 22 36 17 23Z" fill="#7fdccb" stroke="#1d5f63" stroke-width="2.600"/><path d="M23 29q15 9 31-1-7 10-18 9-8-1-13-8Z" fill="#f3ffe9"/><path d="M34 22q-7 0-9 6 8 1 11-3" fill="#ffd873" stroke="#1d5f63" stroke-width="2"/><circle cx="50" cy="19" r="2.900" fill="#1d4a50"/><path d="M53 26q3 1 4-1" fill="none" stroke="#1d5f63" stroke-width="2" stroke-linecap="round"/></svg>'
const css=`
/* The tug-of-war has the screen to itself. */
#game.fighting>:not(.fishing-rhythm,.fish-curtain,#view,canvas,style){opacity:0!important;pointer-events:none!important;transition:opacity .2s}
#game.fighting>:not(.fishing-rhythm) *{pointer-events:none!important}
.fishing-rhythm[hidden]{display:none!important}
.fishing-rhythm{--ink:#214f52;--cream:#fffbea;position:absolute;inset:0;z-index:20;overflow:hidden;pointer-events:none;color:var(--ink);font-size:14px;user-select:none;-webkit-user-select:none}
.fishing-rhythm button{pointer-events:auto;touch-action:manipulation;border:0;cursor:pointer}
.rhythm-top{position:absolute;top:max(16px,env(safe-area-inset-top));left:50%;translate:-50% 0;width:min(720px,calc(100% - 28px));display:grid;grid-template-columns:minmax(0,1fr) auto;column-gap:16px;row-gap:6px;align-items:center}
.rhythm-stats{display:grid;gap:7px;min-width:0}
/* The gauge is a glass tube; the fish rides at the end of what is left. */
.rhythm-meter{position:relative;height:26px;margin-right:26px;border-radius:16px;background:#1c4c55a6;border:4px solid var(--cream);box-shadow:0 3px 0 #1c4c5559,inset 0 3px 5px #0b2f3a66}
.rhythm-meter>i{display:block;height:100%;min-width:12px;border-radius:12px;background:linear-gradient(180deg,#ffffff8c 0 26%,transparent 44%),linear-gradient(90deg,#46c08e,#a5e06a);transition:width .22s cubic-bezier(.3,1.300,.6,1)}
.rhythm-meter[data-low="1"]>i{background:linear-gradient(180deg,#ffffff8c 0 26%,transparent 44%),linear-gradient(90deg,#f5a83a,#ffd95e)}
.rhythm-meter[data-low="2"]>i{background:linear-gradient(180deg,#ffffff8c 0 26%,transparent 44%),linear-gradient(90deg,#ea5b4c,#ff9c62)}
.rhythm-badge{position:absolute;top:50%;left:var(--hp,100%);translate:-50% -50%;width:60px;height:60px;border-radius:50%;background:radial-gradient(circle at 36% 28%,#fff,#d6f6ef 58%,#9fe0d8);border:4px solid var(--cream);box-sizing:border-box;box-shadow:0 4px 0 #1c4c554d;display:grid;place-items:center;transition:left .22s cubic-bezier(.3,1.300,.6,1)}
.rhythm-badge svg{width:42px;margin-top:-13px}
.rhythm-count{position:absolute;bottom:4px;left:0;right:0;text-align:center;font-weight:900;font-size:13px;line-height:1;font-variant-numeric:tabular-nums}
.rhythm-hearts{display:flex;flex-wrap:wrap;gap:5px;padding-left:6px;min-height:30px}
.rhythm-hearts [hidden]{display:none}
.rhythm-hearts span{width:31px;height:30px;filter:drop-shadow(0 2px 0 #1c4c5540)}
.rhythm-hearts span.lost{--heart:#1c4c5580;opacity:.75;scale:.86}
.rhythm-hearts span{transition:scale .2s,opacity .2s}
.rhythm-clock{--left:100%;width:66px;height:66px;border-radius:50%;display:grid;place-items:center;background:radial-gradient(circle at 36% 26%,#fff 0 9%,transparent 25%),radial-gradient(circle,#3aa7b8 0 58%,transparent 59%),conic-gradient(var(--cream) var(--left),#1c4c5599 0);box-shadow:0 4px 0 #1c4c554d;align-self:start}
.rhythm-time{color:#fff;font-weight:900;font-size:25px;line-height:1;text-shadow:0 2px 0 #1c4c5599;font-variant-numeric:tabular-nums}
.rhythm-clock.urgent{background:radial-gradient(circle at 36% 26%,#fff 0 9%,transparent 25%),radial-gradient(circle,#e8674f 0 58%,transparent 59%),conic-gradient(var(--cream) var(--left),#1c4c5599 0);animation:rhythmBeat 1s infinite}
@keyframes rhythmBeat{12%{scale:1.090}}
.rhythm-phase{grid-column:1/-1;justify-self:center;padding:6px 18px;border-radius:18px;background:var(--cream);font-weight:800;box-shadow:0 3px 0 #1c4c5533;transition:opacity .15s}
.rhythm-phase.cruise{opacity:0}
.rhythm-phase.warning{background:#ffe081;color:#7a4a12}
.rhythm-phase.dive{background:#255f7c;color:#f2ffff}
/* Timing spots float on the lane the camera reports. */
.rhythm-track{position:absolute;height:0}
.rhythm-target{position:absolute;top:0;translate:-50% -50%;width:var(--rhythm-window,14%);min-width:22px;aspect-ratio:2.300;scale:0;opacity:0;transition:scale .22s cubic-bezier(.3,1.6,.5,1),opacity .16s;border-radius:50%;box-sizing:border-box;background:radial-gradient(#ffffff8c 0 34%,#ffffff4d 36% 62%,#ffffff26);border:3px solid #ffffffd9;box-shadow:0 0 0 3px #ffffff2e,0 5px 7px #0d3f5240}
.rhythm-target.lit{scale:1;opacity:1}
.rhythm-target span{display:none;position:absolute;left:50%;bottom:calc(100% + 5px);translate:-50% 0;width:33px;animation:rhythmBob 1.100s ease-in-out infinite}
@keyframes rhythmBob{50%{transform:translateY(-6px)}}
.rhythm-target.gold{background:radial-gradient(#fff3a6e6 0 34%,#ffd74fb0 36% 62%,#ffcf4866);border-color:#fff0a0;box-shadow:0 0 0 5px #ffe06a52,0 5px 7px #0d3f5240}
.rhythm-target.gold span{display:block}
.rhythm-target.ready{background:radial-gradient(#fff 0 34%,#c9fff0d9 36%);border-color:#fff;box-shadow:0 0 0 7px #bfffe866,0 0 20px #d9fff2}
.rhythm-target.gold.ready{background:radial-gradient(#fff 0 34%,#ffe36bf2 36%);box-shadow:0 0 0 7px #ffe98a80,0 0 20px #fff0a0}
.rhythm-track.under .rhythm-target.lit{opacity:.32;filter:saturate(.3)}
.rhythm-fish{position:absolute;top:0;width:2px;height:2px;margin:-1px}
.rhythm-exclamation{display:none;position:absolute;left:-13px;bottom:74px;font-weight:900;font-size:46px;line-height:1;color:#ffd34d;-webkit-text-stroke:7px #7a4316;paint-order:stroke fill;animation:rhythmPop .25s cubic-bezier(.3,2,.5,1)}
.rhythm-fish[data-phase=warning] .rhythm-exclamation{display:block}
@keyframes rhythmPop{from{scale:.2}}
.rhythm-pop{position:absolute;bottom:62px;translate:-50% 0;white-space:nowrap;text-align:center;font-weight:900;font-size:25px;line-height:1.050;color:#fff;-webkit-text-stroke:6px #1f7d69;paint-order:stroke fill;pointer-events:none;animation:rhythmRise .85s ease-out both}
.rhythm-pop.critical{font-size:36px;-webkit-text-stroke-color:#d8482f;color:#fff0b0}
.rhythm-pop.gold{font-size:32px;-webkit-text-stroke-color:#b4700f;color:#fff4b8}
.rhythm-pop.bad{-webkit-text-stroke-color:#57606b}
@keyframes rhythmRise{0%{transform:translateY(16px) scale(.5);opacity:0}18%{transform:translateY(0) scale(1.150);opacity:1}30%{transform:scale(1)}75%{opacity:1}to{transform:translateY(-22px);opacity:0}}
/* Streaks at the rim for a perfect pull or a bolting fish. */
.rhythm-rush{position:absolute;inset:-12%;opacity:0;background:repeating-conic-gradient(#fff 0 .9deg,transparent 1.600deg 7deg,#fff 7.500deg 8deg,transparent 9deg 13deg);-webkit-mask:radial-gradient(ellipse,transparent 52%,#000 80%);mask:radial-gradient(ellipse,transparent 52%,#000 80%);transition:opacity .18s}
.rhythm-rush.on{opacity:.62}
.rhythm-actions{position:absolute;right:max(24px,env(safe-area-inset-right));bottom:max(26px,calc(env(safe-area-inset-bottom) + 16px));display:grid;justify-items:center;gap:12px}
.rhythm-hit{position:relative;width:146px;height:146px;border-radius:50%;color:#fff;display:grid;place-items:center;align-content:center;background:radial-gradient(circle at 34% 24%,#fff 0 6%,#ffffff80 8%,transparent 24%),radial-gradient(circle at 50% 42%,#5cc8cf,#21899c 72%);box-shadow:0 0 0 6px var(--cream),0 0 0 11px #ffffff3d,0 12px 20px #0d3f5259,inset 0 -9px 14px #0f5d7466}
.rhythm-hit svg{width:70px;margin-bottom:-6px}
.rhythm-hit strong{font-size:33px;line-height:1;font-weight:900;font-style:italic;-webkit-text-stroke:6px #17606e;paint-order:stroke fill}
.rhythm-hit small{font-size:11px;font-weight:800;opacity:.9;margin-top:3px}
.rhythm-hit.ready{background:radial-gradient(circle at 34% 24%,#fff 0 6%,#ffffff99 8%,transparent 24%),radial-gradient(circle at 50% 42%,#ffd45a,#ee8c35 74%)}
.rhythm-hit.ready strong{-webkit-text-stroke-color:#a34a16}
.rhythm-hit:focus-visible,.rhythm-cancel:focus-visible{outline:4px solid #ffd34d;outline-offset:8px}
.rhythm-cancel{padding:0 16px;min-height:44px;border-radius:13px;background:var(--cream);color:var(--ink);font-weight:800;font-size:13px;box-shadow:0 3px 0 #1c4c5540}
.rhythm-help{position:absolute;left:50%;translate:-50% 0;bottom:max(28px,calc(env(safe-area-inset-bottom) + 20px));padding:9px 20px;border-radius:13px;background:#17414be0;color:#f6ffee;font-weight:800;white-space:nowrap}
@media(max-width:700px){
 .rhythm-top{column-gap:10px}
 .rhythm-clock{width:56px;height:56px}.rhythm-time{font-size:21px}
 .rhythm-badge{width:52px;height:52px}.rhythm-badge svg{width:36px}.rhythm-count{font-size:12px;bottom:3px}
 .rhythm-hit{width:128px;height:128px}.rhythm-hit small{display:none}
 .rhythm-help{left:18px;translate:0;max-width:calc(100% - 200px);white-space:normal;word-break:keep-all;font-size:13px;bottom:max(44px,calc(env(safe-area-inset-bottom) + 34px))}
}
@media(max-height:500px){
 .rhythm-top{top:8px}.rhythm-hit{width:108px;height:108px}.rhythm-hit svg{width:52px}.rhythm-hit strong{font-size:26px}
 .rhythm-actions{bottom:12px;gap:9px}.rhythm-help{bottom:10px;padding:5px 14px;font-size:12px}.rhythm-hearts{height:23px}.rhythm-hearts span{width:24px;height:23px}
}
@media(prefers-reduced-motion:reduce){.fishing-rhythm *{animation-duration:.01s!important;animation-iteration-count:1!important}.rhythm-pop{animation:none!important}.rhythm-rush{display:none}}
`
export type ResultTone='good'|'critical'|'gold'|'bad'
export function challengeOverlay(host:HTMLElement,hit:()=>void,cancel:()=>void){
 const panel=document.createElement('section')
 panel.hidden=true;panel.className='fishing-rhythm';panel.setAttribute('aria-label','낚시 힘겨루기')
 panel.innerHTML='<div class="rhythm-rush" aria-hidden="true"></div>'+
  '<div class="rhythm-track">'+fishingTargets.map(x=>`<span class="rhythm-target" style="left:${x*100}%"><span>${heart}</span></span>`).join('')+
  '<span class="rhythm-fish" aria-hidden="true"><span class="rhythm-exclamation">!</span></span></div>'+
  '<div class="rhythm-top"><div class="rhythm-stats"><div class="rhythm-meter" role="progressbar" aria-label="물고기 체력" aria-valuemin="0" aria-valuemax="100"><i></i><span class="rhythm-badge">'+fishArt+'<span class="rhythm-count"></span></span></div>'+
  '<div class="rhythm-hearts" role="img">'+('<span>'+heart+'</span>').repeat(3)+'</div></div>'+
  '<div class="rhythm-clock" role="timer" aria-label="남은 시간"><span class="rhythm-time"></span></div><div class="rhythm-phase cruise" aria-live="polite"></div></div>'+
  '<div class="rhythm-help">물고기가 동그라미 한가운데 올 때 눌러!</div>'+
  '<div class="rhythm-actions"><button class="rhythm-cancel" type="button">놓아주기</button><button class="rhythm-hit" type="button">'+fishArt+'<strong>HIT!</strong><small>Space</small></button></div>'
 const style=document.createElement('style')
 style.textContent=css
 host.append(style,panel)
 const get=<E extends HTMLElement>(s:string)=>panel.querySelector<E>(s)!
 const fish=get('.rhythm-fish'),meter=get('.rhythm-meter'),bar=get('.rhythm-meter>i'),hearts=get('.rhythm-hearts'),count=get('.rhythm-count')
 const time=get('.rhythm-time'),clock=get('.rhythm-clock'),phase=get('.rhythm-phase'),track=get('.rhythm-track'),rush=get('.rhythm-rush'),help=get('.rhythm-help')
 const targets=[...panel.querySelectorAll('.rhythm-target')],button=get<HTMLButtonElement>('.rhythm-hit')
 // Act on the press itself: waiting for a click to finish costs the timing.
 let pressed=-Infinity
 button.onpointerdown=e=>{if(e.button)return;pressed=performance.now();hit()}
 button.onclick=()=>{if(performance.now()-pressed>700)hit();pressed=-Infinity}
 get<HTMLButtonElement>('.rhythm-cancel').onclick=cancel
 let rushUntil=0,place=.5
 const setText=(node:HTMLElement,text:string)=>{if(node.textContent!==text)node.textContent=text}
 const clear=()=>{for(const pop of panel.querySelectorAll('.rhythm-pop'))pop.remove()}
 return {
  show(){clear();rushUntil=0;help.hidden=false;panel.hidden=false;host.classList.add('fighting')},
  hide(){clear();panel.hidden=true;host.classList.remove('fighting')},
  // What a press did, said at the fish.
  pulled(r:string,pull:number,t:number){
   if(r==='gold')this.result('하트! -'+pull,t,'gold')
   else if(r==='critical')this.result('크리티컬! -'+pull,t,'critical')
   else if(r==='hit')this.result('좋아! -'+pull,t)
   else if(r==='miss')this.result('앗, 빗나갔어',t,'bad')
  },
  result(text:string,t:number,tone:ResultTone='good'){
   clear()
   const pop=document.createElement('b')
   pop.className='rhythm-pop '+tone;pop.setAttribute('role','status');pop.textContent=text
   pop.style.left=place*100+'%'
   track.append(pop)
   setTimeout(()=>pop.remove(),900)
   if(tone==='critical'||tone==='gold')rushUntil=t+.45
   help.hidden=true
  },
  update(c:FishingChallenge,t:number){
   const s=c.snapshot(t),lane=fightLane()
   place=s.position
   track.style.left=lane.left*100+'%';track.style.width=(lane.right-lane.left)*100+'%';track.style.top=lane.y*100+'%'
   track.style.setProperty('--rhythm-window',(s.tolerance*200)+'%')
   track.classList.toggle('under',s.submerged)
   fish.style.left=(s.position*100)+'%';fish.dataset.phase=s.phase;fish.dataset.pattern=s.pattern??'';fish.dataset.submerged=String(s.submerged)
   for(let i=0;i<targets.length;i++){targets[i]!.classList.toggle('lit',s.lit.includes(i));targets[i]!.classList.toggle('ready',s.target===i&&s.ready);targets[i]!.classList.toggle('gold',s.goldTargets.includes(i))}
   button.classList.toggle('ready',s.ready)
   rush.classList.toggle('on',t<rushUntil||s.pattern==='burst'&&s.phase==='react')
   const share=s.stamina/s.maxStamina,hp=Math.round(share*100)
   bar.style.width=hp+'%';meter.style.setProperty('--hp',hp+'%');meter.dataset.low=share>.5?'0':share>.25?'1':'2';meter.setAttribute('aria-valuenow',String(hp))
   while(hearts.children.length<s.hearts)hearts.insertAdjacentHTML('beforeend','<span>'+heart+'</span>')
   ;[...hearts.children].forEach((h,i)=>{h.classList.toggle('lost',i>=s.hearts);h.toggleAttribute('hidden',i>2&&i>=s.hearts)})
   hearts.setAttribute('aria-label','남은 기회 '+s.hearts+'번')
   setText(count,`${s.stamina}/${s.maxStamina}`);setText(time,String(Math.ceil(s.remaining)));clock.style.setProperty('--left',(100*s.remaining/c.duration)+'%');clock.classList.toggle('urgent',s.remaining<5)
   const reaction=s.pattern&&s.phase!=='recovery'?reactions[s.pattern]:undefined
   phase.className='rhythm-phase '+(reaction?s.phase:'cruise')+(s.submerged?' dive':'')
   if(reaction)setText(phase,s.phase==='warning'?reaction.warning:reaction.active)
  }
 }
}
