import {fishingTargets,type FishingChallenge} from '../world/fishing-challenge.ts'
export function challengeOverlay(host:HTMLElement,hit:()=>void,cancel:()=>void){
 const panel=document.createElement('section')
 panel.hidden=true; panel.className='fishing-rhythm';panel.setAttribute('aria-label','물고기와 힘겨루기')
 panel.innerHTML=`<div class="rhythm-head"><strong>🐟 물고기와 힘겨루기!</strong><span class="rhythm-time"></span></div><div class="rhythm-stats"><span class="rhythm-hearts" aria-label="남은 기회"></span><span class="rhythm-meter" role="progressbar" aria-label="물고기 체력"><i></i></span><span class="rhythm-count"></span></div><div class="rhythm-water"><span class="rhythm-fish" aria-hidden="true">🐟</span>${fishingTargets.map(x=>`<span class="rhythm-target" style="left:${x*100}%"></span>`).join('')}</div><div class="rhythm-help" aria-live="polite">물고기가 동그라미 위에 올 때 눌러!</div><div class="rhythm-actions"><button class="rhythm-hit" type="button">HIT! · Space</button><button class="rhythm-cancel" type="button">놓아주기 · Esc</button></div>`
 const style=document.createElement('style')
 style.textContent=`.fishing-rhythm[hidden]{display:none!important}.fishing-rhythm{position:absolute;z-index:20;top:max(12px,env(safe-area-inset-top));left:50%;transform:translateX(-50%);width:min(460px,calc(100% - 24px));box-sizing:border-box;background:#fffae8;color:#184d4c;border:3px solid #88b6a2;border-radius:24px;box-shadow:0 8px 24px #173d3950;padding:14px 16px;display:grid;gap:10px;font-size:14px;pointer-events:auto}.rhythm-head,.rhythm-stats,.rhythm-actions{display:flex;align-items:center;gap:10px}.rhythm-head{justify-content:space-between}.rhythm-stats{font-variant-numeric:tabular-nums}.rhythm-hearts{color:#e56c6c;white-space:nowrap}.rhythm-meter{flex:1;height:13px;border-radius:10px;background:#d9e1ca;overflow:hidden;box-shadow:inset 0 1px 3px #183b3b25}.rhythm-meter i{display:block;height:100%;background:#58a875;border-radius:10px}.rhythm-water{position:relative;height:56px;border-radius:16px;background:linear-gradient(155deg,#b8e8e7,#67bcca);margin:0 14px}.rhythm-fish,.rhythm-target{position:absolute;top:50%;transform:translate(-50%,-50%)}.rhythm-fish{font-size:26px;z-index:2;pointer-events:none}.rhythm-target{box-sizing:border-box;width:35px;height:35px;border:3px dashed #fff;border-radius:50%}.rhythm-target.ready{background:#ffe5a1;border:3px solid #fff;box-shadow:0 0 0 3px #f4ac48}.rhythm-help{min-height:1.1em;text-align:center}.rhythm-actions button{min-height:44px;padding:9px 12px;border:0;border-radius:14px;font-weight:700;cursor:pointer;font-size:14px}.rhythm-hit{flex:1;background:#418d73;color:white}.rhythm-cancel{background:#e4e5d3;color:#184d4c}@media(max-height:500px){.fishing-rhythm{gap:5px;padding:9px 12px}.rhythm-water{height:46px}}`
 host.append(style,panel)
 const get=<T extends HTMLElement>(s:string)=>panel.querySelector<T>(s)!
 const fish=get('.rhythm-fish'),meter=get('.rhythm-meter'),bar=get('.rhythm-meter i'),hearts=get('.rhythm-hearts'),count=get('.rhythm-count'),time=get('.rhythm-time'),help=get('.rhythm-help'),targets=[...panel.querySelectorAll('.rhythm-target')]
 get<HTMLButtonElement>('.rhythm-hit').onclick=hit
 get<HTMLButtonElement>('.rhythm-cancel').onclick=cancel
 let feedback='',until=0
 return {
  show(){feedback='';until=0;panel.hidden=false},
  hide(){panel.hidden=true},
  result(text:string,t:number){feedback=text;until=t+.8},
  update(c:FishingChallenge,t:number){
   const s=c.snapshot(t);fish.style.left=(s.position*100)+'%'
   for(let i=0;i<targets.length;i++)targets[i]!.classList.toggle('ready',s.target===i&&s.ready)
   const hp=Math.round(s.stamina/s.maxStamina*100);bar.style.width=hp+'%';meter.setAttribute('aria-valuenow',String(hp))
   hearts.textContent='♥'.repeat(s.hearts)+'♡'.repeat(3-s.hearts);count.textContent=`${s.stamina}/${s.maxStamina}`;time.textContent=Math.ceil(s.remaining)+'초'
   const text=t<until?feedback:'물고기가 동그라미 위에 올 때 눌러!';if(help.textContent!==text)help.textContent=text
  }
 }
}
