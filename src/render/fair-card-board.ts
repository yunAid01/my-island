import type {TableView} from '../world/fair-table.ts'
import {gemNames,gemGoal,gemCard,gemCost,gemLegal,cardLabel} from '../world/fair-cards.ts'
import {mailNames} from '../world/mailbox.ts'
const gems=['☀','💧','🍃','✦'],colors=['#ffc35d','#79d6f0','#94c982','#c6a8ef']
const names=(v:TableView,i:number)=>v.mode!=='local'?mailNames[i]:v.bot!==null?(i===v.bot?'복슬봇':'나'):(i+1)+'번 친구'
const stone=(i:number,n:number)=>'<span class="card-gem" style="--gem:'+colors[i]+'">'+gems[i]+' '+n+'</span>'
const stones=(a:number[])=>a.map((n,i)=>stone(i,n)).join('')
const puppy='<svg viewBox="0 0 50 50" aria-hidden="true"><path d="M12 25Q1 7 14 7L23 16H27L36 7Q49 7 38 25L40 34Q39 46 25 46Q11 46 10 34Z" fill="#f4d4b1" stroke="#6c5044" stroke-width="2"/><ellipse cx="25" cy="35" rx="11" ry="8" fill="#fff4df"/><circle cx="18" cy="26" r="2.5" fill="#533b39"/><circle cx="32" cy="26" r="2.5" fill="#533b39"/><ellipse cx="25" cy="32" rx="3" ry="2" fill="#60423b"/><path d="M25 34v3m0 0q-4 4-7 0m7 0q4 4 7 0" fill="none" stroke="#60423b" stroke-width="1.5"/><ellipse cx="13" cy="32" rx="4" ry="2" fill="#f7a6a6"/><ellipse cx="37" cy="32" rx="4" ry="2" fill="#f7a6a6"/></svg>'
const face=(n:number)=>{const r=n===52?13:n%13,accent=['#f3a1b0','#7bcbb7','#ffca68','#ae93da'][r%4]!
 const decoration=r===13?'<path d="M9 14L7 1 18 8 25 0 32 8 43 1 41 14Z" fill="#d68cc8" stroke="#6c5044" stroke-width="1.5"/>':r>=10?'<path d="M13 13L10 5 20 9 25 2 30 9 40 5 37 13Z" fill="#ffcb65" stroke="#8b6040" stroke-width="1.5"/>':r%3===0?'<path d="M9 12Q5 1 18 6L24 11 19 17Z" fill="'+accent+'"/>' :'<path d="M20 43L12 39V48L20 45 25 48 30 45 38 48V39L30 43Z" fill="'+accent+'"/>'
 return puppy.replace('</svg>',decoration+'</svg>').replace('cx="18" cy="26" r="2.5"',r%3===1?'cx="18" cy="26" r="1"':'cx="18" cy="26" r="2.5"').replace('M25 34v3m0 0q-4 4-7 0m7 0q4 4 7 0',r%3===2?'M18 36q7 8 14 0':'M25 34v3m0 0q-4 4-7 0m7 0q4 4 7 0')}
const card=(n:number)=>'<span class="card-face" data-red="'+(n>=13&&n<26||n>=39&&n<52)+'"><b>'+cardLabel(n)+'</b>'+face(n)+'</span>'
const css=`#fairTable .card-room{text-align:left;padding:6px var(--pad) 20px}
#fairTable .card-room h3{font-size:13px;margin:12px 0 6px;color:#795038}
#fairTable .card-room p{margin:5px 0;font-size:13px}
#fairTable .card-room button:disabled{opacity:.47;cursor:default}
#fairTable .card-room .card-row{display:flex;gap:5px;flex-wrap:wrap;align-items:center}
#fairTable .card-room .card-gem{display:inline-block;padding:4px 7px;background:var(--gem);border:1px solid #a18773;border-radius:12px;font-size:12px;font-weight:800;white-space:nowrap}
#fairTable .card-room .card-score{display:grid;grid-template-columns:repeat(auto-fit,minmax(134px,1fr));gap:5px}
#fairTable .card-room .card-seat{background:#fffdf1;padding:7px;border:2px solid #e8cf9c;border-radius:14px}
#fairTable .card-room .card-seat.active{border-color:#158171;background:#dff6e7}
#fairTable .card-room .card-market{display:grid;grid-template-columns:repeat(auto-fit,minmax(115px,1fr));gap:8px}
#fairTable .card-room .card-market button{display:grid;justify-items:center;gap:5px;padding:10px 5px;background:#ffedc3;border-radius:14px;min-height:100px}
#fairTable .card-room button.card-take{padding:6px;flex:1;min-width:62px;background:var(--gem)}
#fairTable .card-room .card-face,#fairTable .card-room .card-back{display:inline-flex;align-items:center;justify-content:center;width:54px;height:72px;border:2px solid #a47b60;background:#fff9e7;border-radius:9px;font-size:19px;font-weight:900;color:#39414a}
#fairTable .card-room .card-face{flex-direction:column;gap:1px}#fairTable .card-room .card-face svg,#fairTable .card-room .card-back svg{width:30px;height:30px}#fairTable .card-room .card-face[data-red=true]{color:#bc3649}#fairTable .card-room .card-back{background:repeating-linear-gradient(135deg,#5eaa9d 0 8px,#8bc9b7 8px 16px);color:#fff}
#fairTable .card-room .card-result{margin-top:12px;padding:10px 12px;border-radius:12px;background:#deefe0;color:#185c52;text-align:center}
#fairTable .card-room .card-result button{width:100%;margin-top:8px}
#fairTable .card-room .card-face,#fairTable .card-room .card-back{position:relative;width:60px;height:84px;border:1px solid #c9ae86;border-radius:10px;box-shadow:0 1px #fff inset,0 3px 0 #d8c09a,0 6px 10px #3b2a1a33}
#fairTable .card-room .card-face{background:linear-gradient(160deg,#fffef8,#fff8e6 55%,#f6ead0);justify-content:space-between;padding:5px 0 6px}
#fairTable .card-room .card-face::before,#fairTable .card-room .card-back::before{content:"";position:absolute;inset:4px;border:1.5px solid #d9bf96;border-radius:7px;pointer-events:none}
#fairTable .card-room .card-face[data-red=true]::before{border-color:#e7a3ad}
#fairTable .card-room .card-face b{position:relative;align-self:flex-start;margin-left:7px;font-size:15px;line-height:1}
#fairTable .card-room .card-back{background:radial-gradient(circle at 50% 50%,#fff3d6 0 17px,transparent 18px),repeating-linear-gradient(45deg,#2f8574 0 5px,#3d9a87 5px 10px);border-color:#1f5a4f;transition:transform .14s ease,box-shadow .14s ease}
#fairTable .card-room .card-back::before{border:2px solid #f2cf8c;box-shadow:inset 0 0 0 2px #2f8574}
#fairTable .card-room button.card-back:not(:disabled):hover,#fairTable .card-room button.card-back:focus-visible{transform:translateY(-6px) rotate(-2deg);box-shadow:0 10px 14px #0b2c2655,0 0 0 2px #ffe08a}
#fairTable .card-room .card-row:has(.card-face,.card-back){gap:0;padding:12px 10px 10px;border-radius:16px;background:radial-gradient(120% 140% at 50% 0,#3f9b84,#24705f 62%,#1b5a4d);border:4px solid #b9824f;box-shadow:inset 0 0 0 2px #e6b77c,inset 0 8px 18px #0e3b3355}
#fairTable .card-room .card-row:has(.card-face,.card-back)>*{margin-right:-8px}
#fairTable .card-room .card-market button{background:linear-gradient(160deg,#fff6dc,#ffe6ae);border:1px solid #d9b57a;box-shadow:0 3px #c99c5c,inset 0 1px #fff}
#fairTable .card-room .card-gem{box-shadow:inset 0 -2px #0000001f,inset 0 1px #ffffff80}`
export function cardTable(host:HTMLElement,game:'gems'|'joker',role:number|null){
 let revealed=false,seq=-1
 function draw(v:TableView){
  const b=v.board!,done=!!b.wins.length
  if(seq!==b.seq){revealed=false;seq=b.seq}
  const heading=done?'<strong>'+b.wins.map(i=>names(v,i)).join(' · ')+' 승리!</strong>':'<strong>'+names(v,b.turn)+' 차례</strong>'
  const score='<div class="card-score">'+v.players.map(i=>'<div class="card-seat '+(i===b.turn?'active':'')+'"><b>'+names(v,i)+'</b> · '+b.scores[i]+(game==='gems'?'점':'쌍')+(game==='gems'?'<p>보석 '+stones(b.gem!.wallets[i]!)+'</p><p>공방 '+stones(b.gem!.workshops[i]!)+'</p>':' · 카드 '+b.joker!.hands[i]!.length+'장')+'</div>').join('')+'</div>'
  let html=''
  if(game==='gems'){
   const g=b.gem!,r=b.turn
   html='<h3>보석 창고 · 목표 '+gemGoal+'점</h3><div class="card-row">'+g.bank.map((n,i)=>'<button class="card-take" style="--gem:'+colors[i]+'" data-card-move="'+i+'" '+(!v.mine||!gemLegal(g,r,i)?'disabled':'')+'>'+gems[i]+' '+gemNames[i]+'<br>'+n+'개 · 모으기</button>').join('')+'</div><h3>공방 시장 · 구매 시 할인 영구 적용</h3><div class="card-market">'+g.market.map((id,i)=>{
    if(id<0)return '<button disabled>매진</button>'
    const c=gemCard(id),cost=gemCost(g,r,id)
    return '<button data-card-move="'+(i+4)+'" '+(!v.mine||!gemLegal(g,r,i+4)?'disabled':'')+'><b>'+gems[c.color]+' '+gemNames[c.color]+' 공방</b><span>+'+c.points+'점 · 할인 1</span><span>'+cost.map((n,k)=>n?stone(k,n):'').join('')+'</span></button>'
   }).join('')+'</div><h3>보석 10개 제한 · 원하면 돌려놓기</h3><div class="card-row">'+g.wallets[r]!.map((n,i)=>'<button data-card-move="'+(i+9)+'" '+(!v.mine||!n?'disabled':'')+'>'+gems[i]+' 1개 반납</button>').join('')+'</div>'
  }else{
   const j=b.joker!,own=v.bot!==null?0:b.turn,other=1-own,maySee=v.bot!==null||revealed||done
   html='<p>같은 숫자 2장씩 자동 제거 · 상대에게서 카드를 뽑으세요.</p>'+(j.last>=0?'<p>방금 뽑은 카드: '+cardLabel(j.last)+'</p>':'')
   if(!maySee)html+='<div class="card-result">화면을 '+names(v,b.turn)+'에게 넘겨주세요.<p>내 차례를 시작할 때만 내 카드가 보여요.</p><button data-card-reveal>내 카드 보기</button></div>'
   else html+='<h3>내 카드</h3><div class="card-row">'+j.hands[own]!.map(card).join('')+'</div><h3>상대 뒷면 카드 · 한 장 뽑기</h3><div class="card-row">'+j.hands[other]!.map((_,i)=>'<button class="card-back" data-card-move="'+i+'" aria-label="'+(i+1)+'번 카드 뽑기" '+(!v.mine||done?'disabled':'')+'>'+puppy+'</button>').join('')+'</div>'
  }
  host.innerHTML='<style>'+css+'</style><div class="card-room">'+score+'<div class="card-result" aria-live="polite">'+heading+'</div>'+html+(done?'<div class="card-result"><button data-again>한 판 더</button></div>':'')+'</div>'
  host.querySelector<HTMLButtonElement>('[data-card-reveal]')?.addEventListener('click',()=>{revealed=true;draw(v)})
 }
 return draw
}
