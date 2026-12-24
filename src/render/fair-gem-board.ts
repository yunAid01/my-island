import type {TableView} from '../world/fair-table.ts'
import {gemNames,gemGoal,gemCard,gemCost,gemLegal} from '../world/fair-cards.ts'
import {gemStyle} from './fair-gem-style.ts'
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
function workshopArt(color:number,level:number){
 const props=[
 '<path d="M3 42H49V25L40 10 30 25 21 14 3 29Z" fill="#cb8654"/><path d="M4 40V27L21 15 37 27V43Z" fill="#f2cd83"/><path d="M12 43V31Q20 20 28 31V43M37 16V4H44V21" fill="#a66a42"/><path d="M3 43H48" stroke="#946944" stroke-width="2"/>',
 '<path d="M3 41H50L46 34H9Z" fill="#80bac0"/><path d="M17 34V14L27 6 37 14V34" fill="#d6f5ec" stroke="#5b9fa8" stroke-width="1.5"/><path d="M16 21Q8 13 4 29M38 21Q46 13 50 29" fill="none" stroke="#edf7d9" stroke-width="2"/><path d="M9 35Q27 42 46 35" stroke="#317d9a" fill="none" stroke-width="2"/>',
 '<path d="M4 40V24Q4 7 26 7T49 24V40Z" fill="#c9e3a4" stroke="#649972" stroke-width="2"/><path d="M6 24H47M14 12V40M26 7V40M39 12V40" fill="none" stroke="#7f9b6d" stroke-width="1.5"/><path d="M5 32Q17 21 24 38Q31 18 47 32V42H5Z" fill="#78a46e"/>',
 '<path d="M7 42V31L18 23V14Q20 5 28 5T38 14V29L49 35V42Z" fill="#b2a0cb" stroke="#6b5686" stroke-width="1.5"/><path d="M18 15H38M27 5V1M20 42V29H34V42" fill="#5d5284" stroke="#f5e5ed" stroke-width="1.4"/><path d="M42 7V17M37 12H47" stroke="#fef0cf" stroke-width="2"/>'
 ][color]!
 return '<svg class="gem-vignette" viewBox="0 0 64 46" aria-hidden="true" focusable="false"><path d="M0 38Q32 26 64 38V46H0Z" fill="#fffbe4" opacity=".85"/><g opacity=".92">'+props+'</g>'+(level>1?'<path d="M53 5L55 10 60 12 55 14 53 19 51 14 46 12 51 10Z" fill="#fffdf0" stroke="#a48653" stroke-width=".6"/>':'')+(level>2?'<circle cx="7" cy="8" r="3" fill="#fffdf0"/>':'')+'</svg>'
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
  return '<button class="gem-stall" style="'+tone(c.color)+'" data-card-move="'+(i+4)+'" data-affordable="'+affordable+'"'+lock(i+4)+' aria-label="'+gemNames[c.color]+' 공방, '+c.points+'점, 상시 할인 1, 필요한 보석 '+(cost.map((n,k)=>n?gemNames[k]+' '+n+'개':'').filter(Boolean).join(' ')||'없음')+'"><span class="gem-stall-points">+'+c.points+'점</span><div class="gem-stall-art">'+workshopArt(c.color,c.points)+gemJewel(c.color)+'</div><strong>'+gemNames[c.color]+' 공방</strong><small class="gem-stall-benefit">상시 할인 +1</small><span class="gem-stall-cost" data-gem-cost>'+ (costChips||'<small>무료</small>')+'</span><span class="gem-stall-action">'+(affordable?'구매 가능':'보석 필요')+'</span></button>'
 }).join('')
 const give=g.wallets[r]!.map((_,i)=>'<button class="gem-return" style="'+tone(i)+'" data-card-move="'+(i+9)+'"'+lock(i+9)+' aria-label="'+gemNames[i]+' 보석 1개 반납">'+gemJewel(i)+'<span>'+gemNames[i]+'</span><small>−1</small></button>').join('')
 return '<style>'+gemStyle+'</style><div class="gem-board"><header class="gem-banner"><div class="gem-emblem">'+gemJewel(0)+'</div><div><h3>보석 공방</h3><p>작은 보석으로 나만의 공방을 열어요</p></div><b>목표 '+gemGoal+'점</b></header><div class="gem-seats">'+seats+'</div><div class="gem-turn" role="status"><strong>'+(done?b.wins.map(name).join(' · ')+' 승리!':name(r)+' 차례')+'</strong><small>'+guidance+'</small></div><div class="gem-felt"><div class="gem-section-title"><h3>보석 창고</h3><small>한 색 최대 2개</small></div><div class="gem-bank">'+bank+'</div><div class="gem-section-title"><h3>오늘의 공방 시장</h3><small>할인 적용 비용 · 부족한 보석은 빨간 테두리</small></div><div class="gem-market">'+market+'</div></div><div class="gem-return-title"><h3>보석 돌려놓기</h3><small>한 번에 1개</small></div><div class="gem-return-row">'+give+'</div>'+(done?'<button class="fa-primary gem-again" data-again>한 판 더</button>':'')+'</div>'
}
