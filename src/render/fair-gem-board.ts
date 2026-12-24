import type {TableView} from '../world/fair-table.ts'
import {gemNames,gemGoal,gemCard,gemCost,gemLegal} from '../world/fair-cards.ts'
import {gemStyle} from './fair-gem-style.ts'
import {boksulCardArt} from './boksul-card-art.ts'
import type {Suit} from '../world/standard-cards.ts'
const colors=[['#ffe69b','#e7a33f','#9a5a28'],['#b6f3f0','#449dc7','#256c91'],['#ddecad','#7dbb7a','#3e7952'],['#e7d0fa','#a789cf','#6c4a98']] as const
const forms=[
 ['M9 15L18 5H40L49 15 29 51Z','M9 15H49L29 51 20 15 29 5 38 15 29 51','M18 5L20 15H9Z','M38 15L49 15 29 51Z'],
 ['M29 3L50 18 44 43 29 53 14 43 8 18Z','M29 3L29 29 8 18M29 29L50 18M29 29L44 43 29 53 14 43Z','M29 3L8 18 29 29Z','M29 29L44 43 29 53Z'],
 ['M15 7H43L51 15V43L43 51H15L7 43V15Z','M18 18H40V40H18ZM15 7L18 18 7 15M43 7L40 18 51 15M43 51L40 40 51 43M15 51L18 40 7 43','M15 7H43L40 18H18Z','M40 18L51 15V43L40 40Z'],
 ['M29 2L53 29 29 55 5 29Z','M29 2L38 29 29 55 20 29ZM5 29H53','M29 2L5 29H20Z','M38 29H53L29 55Z']
] as const
export function gemJewel(i:number){
 const [light,mid,dark]=colors[i]!,[outer,lines,top,side]=forms[i]!
 return '<svg viewBox="0 0 58 58" aria-hidden="true" focusable="false"><path d="'+outer+'" fill="'+mid+'" stroke="'+dark+'" stroke-width="2.4" stroke-linejoin="round"/><path d="'+top+'" fill="'+light+'"/><path d="'+side+'" fill="'+dark+'" opacity=".69"/><path d="'+lines+'" fill="none" stroke="'+dark+'" stroke-width="1.3" stroke-linejoin="round"/><path d="M14 11L15.5 6 17 11 22 12.5 17 14 15.5 19 14 14 9 12.5Z" fill="#fffdf2"/></svg>'
}
const tone=(i:number)=>'--jewel:'+colors[i]![0]+';--jewel-dark:'+colors[i]![2]
const chip=(i:number,n:number,extra='')=>'<span class="gem-chip" style="'+tone(i)+'" '+extra+' aria-label="'+gemNames[i]+' '+n+'개">'+gemJewel(i)+'<b>'+n+'</b></span>'
const chips=(a:number[])=>a.map((n,i)=>chip(i,n)).join('')
const sum=(a:number[])=>a.reduce((total,n)=>total+n,0)
const crafts=['금세공','조개세공','정원세공','별빛세공'] as const
const jobs=['수습','장인','명장'] as const
const suits:Suit[]=['D','S','C','H']
const scenes=[
 '<path d="M0 62 14 47 27 51 49 32 64 45 86 27 100 46V100H0Z" fill="#bb814f"/><path d="M0 75Q48 53 100 72V100H0Z" fill="#f4c982"/>',
 '<path d="M0 51Q25 36 50 51T100 51V100H0Z" fill="#81bdc5"/><path d="M0 72Q25 59 50 72T100 72V100H0Z" fill="#e0f3eb"/>',
 '<path d="M0 58Q14 17 29 53Q49 12 62 53Q86 19 100 54V100H0Z" fill="#78a66d"/><path d="M0 75Q48 52 100 75V100H0Z" fill="#d7e6a6"/>',
 '<path d="M0 61 30 39 54 57 79 34 100 59V100H0Z" fill="#9b84be"/><path d="M0 80Q50 53 100 80V100H0Z" fill="#e1c8e3"/>'
]
function cardTitle(id:number){const c=gemCard(id);return '복슬이 '+crafts[c.color]+' '+jobs[c.points-1]}
function cardPicture(id:number){
 const c=gemCard(id),rank=[1,6,11][c.points-1]!+(Math.floor(id/12)%3)
 const prefix='gem-card-'+id
 const defs='<defs><radialGradient id="'+prefix+'-fur" cx="34%" cy="25%" r="78%"><stop stop-color="#fffdf3"/><stop offset=".58" stop-color="#ffeecf"/><stop offset="1" stop-color="#dbb991"/></radialGradient><linearGradient id="'+prefix+'-ear" x2=".72" y2="1"><stop stop-color="#ebc89f"/><stop offset="1" stop-color="#916947"/></linearGradient><radialGradient id="'+prefix+'-blush"><stop stop-color="#f4a39f"/><stop offset="1" stop-color="#f9cbb4" stop-opacity=".25"/></radialGradient></defs>'
 const face=boksulCardArt({suit:suits[c.color]!,rank}).replace('><ellipse','>'+defs+'<ellipse').replaceAll('fill="#fff2d5"','fill="url(#'+prefix+'-fur)"').replaceAll('fill="#cda982"','fill="url(#'+prefix+'-ear)"').replaceAll('fill="#efacaa"','fill="url(#'+prefix+'-blush)"')
 return '<span class="gem-illustration"><svg class="gem-landscape" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><circle cx="73" cy="22" r="16" fill="#fff3c3" opacity=".91"/>'+scenes[c.color]+'<path d="M13 12l2 6 6 2-6 2-2 6-2-6-6-2 6-2ZM84 51l2 5 5 2-5 2-2 5-2-5-5-2 5-2Z" fill="#fffdf2"/></svg><span class="gem-boksul">'+face+'</span><span class="gem-card-jewel">'+gemJewel(c.color)+'</span></span>'
}
function collected(id:number){
 const c=gemCard(id)
 return '<article class="gem-owned-card" tabindex="0" style="'+tone(c.color)+'" data-gem-owned="'+id+'" aria-label="'+cardTitle(id)+', '+c.points+'점, 상시 할인 1"><span class="gem-card-top"><b>+'+c.points+'점</b><small>No. '+String(id+1).padStart(2,'0')+'</small></span>'+cardPicture(id)+'<strong>'+cardTitle(id)+'</strong><small>상시 할인 +1</small></article>'
}

export function gemBoard(v:TableView,name:(i:number)=>string){
 const b=v.board!,g=b.gem!,r=b.turn,done=!!b.wins.length,active=v.mine&&!done
 const lock=(i:number)=>!active||!gemLegal(g,r,i)?' disabled':''
 const seats=v.players.map(i=>{
  const points=b.scores[i]!,wallet=g.wallets[i]!,discount=g.workshops[i]!
  return '<section class="gem-seat" data-current="'+(i===r)+'"><div class="gem-seat-head"><b>'+name(i)+'</b><span>'+points+'/'+gemGoal+'점</span></div><div class="gem-progress" role="progressbar" aria-valuenow="'+points+'" aria-valuemin="0" aria-valuemax="'+gemGoal+'" aria-label="'+name(i)+' 점수"><span style="width:'+Math.min(100,points/gemGoal*100)+'%"></span></div><div class="gem-inventory"><small>보석 '+sum(wallet)+'/10</small><div>'+chips(wallet)+'</div></div><div class="gem-inventory" data-gem-discount><small>상시 할인</small><div>'+chips(discount)+'</div></div></section>'
 }).join('')
 const guidance=done?'공방을 모두 닫았어요.':!active?'친구 차례를 기다리는 중':sum(g.wallets[r]!)===10?'주머니가 꽉 찼어요. 공방을 사거나 보석을 돌려놓으세요.':'보석 모으기 또는 공방 사기 중 하나를 골라요.'
 const bank=g.bank.map((n,i)=>'<button class="gem-take" style="'+tone(i)+'" data-card-move="'+i+'"'+lock(i)+' aria-label="'+gemNames[i]+' 보석 모으기, 창고 '+n+'개">'+gemJewel(i)+'<span>'+gemNames[i]+'</span><b>'+n+'개</b><small>+'+Math.min(2,n,10-sum(g.wallets[r]!))+' 모으기</small></button>').join('')
 const market=g.market.map((id,i)=>{
  if(id<0)return '<button class="gem-stall gem-sold" data-card-move="'+(i+4)+'" disabled>매진</button>'
  const c=gemCard(id),cost=gemCost(g,r,id),affordable=gemLegal(g,r,i+4)
  const costChips=cost.map((n,k)=>n?chip(k,n,'data-missing="'+(n>g.wallets[r]![k]!)+'"'):'').join('')
  return '<button class="gem-stall" style="'+tone(c.color)+'" data-card-move="'+(i+4)+'" data-gem-market-card="'+id+'" data-affordable="'+affordable+'"'+lock(i+4)+' aria-label="'+gemNames[c.color]+' 공방, '+c.points+'점, 상시 할인 1, 필요한 보석 '+(cost.map((n,k)=>n?gemNames[k]+' '+n+'개':'').filter(Boolean).join(' ')||'없음')+'"><span class="gem-card-top"><b>+'+c.points+'점</b><small>No. '+String(id+1).padStart(2,'0')+'</small></span>'+cardPicture(id)+'<strong>'+cardTitle(id)+'</strong><small class="gem-stall-benefit">상시 할인 +1</small><span class="gem-stall-cost" data-gem-cost>'+ (costChips||'<small>무료</small>')+'</span><span class="gem-stall-action">'+(affordable?'구매 가능':'보석 필요')+'</span></button>'
 }).join('')
 const collection='<section class="gem-collection"><div class="gem-section-title"><h3>복슬이 카드 진열대</h3><small>이번 판에 구매한 카드 · 공개 정보</small></div>'+v.players.map(i=>{
  const ids=g.owned[i]!
  return '<section class="gem-collector" data-gem-collector="'+i+'"><header><b>'+name(i)+'의 카드</b><span data-gem-owned-count="'+ids.length+'">'+ids.length+'장</span></header>'+(ids.length?'<div class="gem-owned-row" tabindex="0" aria-label="'+name(i)+'의 수집 카드">'+ids.map(collected).join('')+'</div>':'<p class="gem-empty">공방을 구매하면 여기에 카드가 꽂혀요.</p>')+'</section>'
 }).join('')+'</section>'

 const give=g.wallets[r]!.map((_,i)=>'<button class="gem-return" style="'+tone(i)+'" data-card-move="'+(i+9)+'"'+lock(i+9)+' aria-label="'+gemNames[i]+' 보석 1개 반납">'+gemJewel(i)+'<span>'+gemNames[i]+'</span><small>−1</small></button>').join('')
 return '<style>'+gemStyle+'</style><div class="gem-board"><header class="gem-banner"><div class="gem-emblem">'+gemJewel(0)+'</div><div><h3>보석 공방</h3><p>작은 보석으로 나만의 공방을 열어요</p></div><b>목표 '+gemGoal+'점</b></header><div class="gem-seats">'+seats+'</div><div class="gem-turn" role="status"><strong>'+(done?b.wins.map(name).join(' · ')+' 승리!':name(r)+' 차례')+'</strong><small>'+guidance+'</small></div><div class="gem-felt"><div class="gem-section-title"><h3>보석 창고</h3><small>한 색 최대 2개</small></div><div class="gem-bank">'+bank+'</div><div class="gem-section-title"><h3>오늘의 공방 시장</h3><small>할인 적용 비용 · 부족한 보석은 빨간 테두리</small></div><div class="gem-market">'+market+'</div></div>'+collection+'<div class="gem-return-title"><h3>보석 돌려놓기</h3><small>한 번에 1개</small></div><div class="gem-return-row">'+give+'</div>'+(done?'<button class="fa-primary gem-again" data-again>한 판 더</button>':'')+'</div>'
}
