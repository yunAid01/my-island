import {fishingTargets,type FishReaction,type FishingChallenge} from '../../../world/fishing/encounter/fishing-challenge.ts'
import {fightLane} from './fishing-view.ts'
import {css} from './fishing-challenge-style.ts'
const reactions:Record<FishReaction,{name:string,warning:string,active:string}>={
 burst:{name:'질주',warning:'빠르게 달려갈 것 같아!',active:'질주! 타이밍이 빨라져'},
 reverse:{name:'방향 전환',warning:'몸을 돌리려고 해!',active:'방향을 바꿨어!'},
 stop:{name:'급정지',warning:'갑자기 멈출 것 같아!',active:'멈췄다! 기다려 보자'},
 dive:{name:'잠수',warning:'물 밑으로 숨으려 해!',active:'잠수! 지금은 당기면 안 돼'}
}
const heart='<svg viewBox="0 0 32 30" aria-hidden="true"><path d="M16 27C8 21 2.6 16 2.6 9.8 2.6 5.4 5.9 2.6 9.5 2.6c2.8 0 5 1.5 6.5 4 1.500-2.500 3.700-4 6.500-4 3.600 0 6.900 2.800 6.900 7.200C29.400 16 24 21 16 27Z" fill="var(--heart,#f0595c)" stroke="#fffbea" stroke-width="2.600" stroke-linejoin="round"/><path d="M7.600 9.800q.2-2.700 2.700-3.300" fill="none" stroke="#fff" stroke-width="2.200" stroke-linecap="round" opacity=".85"/></svg>'
// Our own round-bellied fish with a leaf tail, used on the badge and button.
const fishArt='<svg viewBox="0 0 64 46" aria-hidden="true"><path d="M20 23Q9 21 4 9q13-1 18 8M20 23Q9 26 5 38q12 0 17-9" fill="#ffd873" stroke="#1d5f63" stroke-width="2.600" stroke-linejoin="round"/><path d="M17 23C22 9 38 5 49 11q10 5 11 12-2 8-12 13C36 40 22 36 17 23Z" fill="#7fdccb" stroke="#1d5f63" stroke-width="2.600"/><path d="M23 29q15 9 31-1-7 10-18 9-8-1-13-8Z" fill="#f3ffe9"/><path d="M34 22q-7 0-9 6 8 1 11-3" fill="#ffd873" stroke="#1d5f63" stroke-width="2"/><circle cx="50" cy="19" r="2.900" fill="#1d4a50"/><path d="M53 26q3 1 4-1" fill="none" stroke="#1d5f63" stroke-width="2" stroke-linecap="round"/></svg>'
export type ResultTone='good'|'critical'|'gold'|'bad'
export function challengeOverlay(host:HTMLElement,hit:()=>void,cancel:()=>void){
 const panel=document.createElement('section')
 panel.hidden=true;panel.className='fishing-rhythm';panel.setAttribute('aria-label','낚시 힘겨루기')
 panel.innerHTML='<div class="rhythm-rush" aria-hidden="true"></div>'+
  '<div class="rhythm-track" aria-hidden="true">'+fishingTargets.map(x=>`<span class="rhythm-target" style="left:${x*100}%"><span>${heart}</span><i aria-hidden="true">×</i></span>`).join('')+
  '<span class="rhythm-fish" aria-hidden="true"><span class="rhythm-exclamation">!</span></span></div>'+
  '<div class="rhythm-top"><div class="rhythm-stats"><div class="rhythm-meter" role="progressbar" aria-label="물고기 체력" aria-valuemin="0" aria-valuemax="100"><i></i><span class="rhythm-badge">'+fishArt+'<span class="rhythm-count"></span></span></div>'+
  '<div class="rhythm-hearts" role="img">'+('<span>'+heart+'</span>').repeat(2)+'</div></div>'+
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
 button.onpointerdown=e=>{if(e.button||!e.isPrimary)return;hit()}
 // Native pointer clicks follow pointerdown, however long a finger stays down.
 // Keyboard / accessible programmatic activation has detail 0 and no pointer type.
 button.onclick=e=>{if(e.detail===0&&!('pointerType' in e&&e.pointerType))hit()}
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
   else if(r==='fake')this.result('페이크! 하트 -1',t,'bad')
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
   track.style.setProperty('--rhythm-window',(s.tolerance*200)+'%');track.style.setProperty('--rhythm-perfect',(s.perfectTolerance/s.tolerance*100)+'%')
   track.classList.toggle('under',s.submerged)
   fish.style.left=(s.position*100)+'%';fish.dataset.phase=s.phase;fish.dataset.pattern=s.pattern??'';fish.dataset.submerged=String(s.submerged)
   for(let i=0;i<targets.length;i++){targets[i]!.classList.toggle('lit',s.lit.includes(i));targets[i]!.classList.toggle('ready',s.target===i&&s.ready);targets[i]!.classList.toggle('gold',s.goldTargets.includes(i));targets[i]!.classList.toggle('fake',s.fakeTargets.includes(i))}
   button.classList.toggle('ready',s.ready);button.classList.toggle('feint',s.feint);setText(button.querySelector('strong')!,s.feint?'WAIT':'HIT!')
   rush.classList.toggle('on',t<rushUntil||s.pattern==='burst'&&s.phase==='react')
   const share=s.stamina/s.maxStamina,hp=Math.round(share*100)
   bar.style.width=hp+'%';meter.style.setProperty('--hp',hp+'%');meter.dataset.low=share>.5?'0':share>.25?'1':'2';meter.setAttribute('aria-valuenow',String(hp))
   while(hearts.children.length<s.hearts)hearts.insertAdjacentHTML('beforeend','<span>'+heart+'</span>')
   ;[...hearts.children].forEach((h,i)=>{h.classList.toggle('lost',i>=s.hearts);h.toggleAttribute('hidden',i>=c.maxHearts)})
   hearts.setAttribute('aria-label','남은 기회 '+s.hearts+'번')
   const rank=c.tier==='legend'?'전설':c.tier==='rare'?'희귀':'일반';setText(help,rank+' · 흰색·노랑 HIT! 빨강 ×는 피하기 · 최대 하트 2');meter.setAttribute('aria-label',rank+' 물고기 체력')
   setText(count,`${s.stamina}/${s.maxStamina}`);setText(time,String(Math.ceil(s.remaining)));clock.style.setProperty('--left',(100*s.remaining/c.duration)+'%');clock.classList.toggle('urgent',s.remaining<5)
   const reaction=s.pattern&&s.phase!=='recovery'?reactions[s.pattern]:undefined
   phase.className='rhythm-phase '+(reaction?s.phase:'cruise')+(s.submerged?' dive':'')
   if(reaction)setText(phase,s.phase==='warning'?reaction.warning:reaction.active)
  }
 }
}
