import {act,blackjackValue,canPlay,cardRank,cardText,newRound,pokerLabel,suitText,validMeld,type Card,type CardMode,type Command,type Round,type Suit} from '../world/standard-cards.ts'
import {boksulTarotRoom} from './boksul-tarot-room.ts'
const modes=[
 ['one','원카드','우리 룰: 같은 숫자/문양 또는 7·조커. 같은 숫자는 여러 장 한 번에 내기(첫 장이 맞아야 해요). 공격 2=2장/A=3장(♠A=5장)/조커=5·7장. 공격은 이어 받기. J·Q·K 한 번 더(2인), 7·조커 문양 변경. 두 장일 때 원카드 선언 후 한 장 내기(누락 시 1장 벌칙). 마지막 카드 내면 즉시 승리.'],
 ['hula','훌라 · 기본 등록','한 장 뽑고 같은 숫자 3장 이상 또는 같은 문양 연속 숫자 3장 이상을 등록. 마지막에 한 장 버려요. A는 낮은 숫자. 스톱·붙이기는 없는 간단판.'],
 ['doubt','다우트','A부터 K까지 순서대로 1~4장을 내며 숫자를 주장. 다음 사람이 받을지 다우트할지 결정. 거짓말한 사람이나 틀린 의심을 한 사람이 더미를 가져가요.'],
 ['poker','포커 · 5장 드로우','두 명이 카드 5장을 받고 각자 최대 3장 한 번 교환. 모든 카드를 공개해 족보 비교. 베팅 없음.'],
 ['blackjack','블랙잭 · 딜러 대전','딜러와 두 손이 각각 대결. 21을 넘지 않고 딜러보다 높으면 승리. A는 1/11, 그림 카드는 10, 딜러는 17 이상 멈춤.']
] as const
const colors:Record<Suit,string>={S:'#406d79',H:'#dc747d',D:'#da9a54',C:'#58937d',J:'#9176b8'}
// Original Boksul mascot artwork only; every card, including backs and
// numbered cards, keeps this face and changes accessory/expressions.
export function boksulCardArt(card?:Card){
 const rank=card?.rank??0,c=card?(card.suit==='J'?(card.rank===14?'#bc78b3':'#526574'):colors[card.suit]):'#569b8c',face=rank%4
 const eyes=face===1?'<path d="M27 42q5-7 10 0m12 0q5-7 10 0" fill="none" stroke="#654d46" stroke-width="3" stroke-linecap="round"/>':
  face===2?'<path d="M27 43l9-2m14 1q5-5 10 0" fill="none" stroke="#654d46" stroke-width="3" stroke-linecap="round"/>':
  '<ellipse cx="32" cy="42" rx="3.3" ry="4" fill="#654d46"/><ellipse cx="54" cy="42" rx="3.3" ry="4" fill="#654d46"/>'
 const mouth=face===3?'<path d="M36 55q7 12 14 0" fill="#db8a8c" stroke="#654d46" stroke-width="2"/>':'<path d="M43 51v3m0 0q-5 7-10 0m10 0q5 7 10 0" fill="none" stroke="#654d46" stroke-linecap="round" stroke-width="2"/>'
 const cap=card?.suit==='J'?'<path d="M24 25l-9-17 19 9L43 2l9 15 19-9-9 17z" fill="'+c+'" stroke="#715d70" stroke-width="2"/><circle cx="15" cy="8" r="3" fill="#fbd881"/><circle cx="71" cy="8" r="3" fill="#fbd881"/>':
  rank>=11&&rank<=13?'<path d="M26 24l-4-15 13 8 8-13 8 13 13-8-4 15z" fill="#f5c95e" stroke="#b3803e" stroke-width="2"/><circle cx="43" cy="15" r="3" fill="'+c+'"/>':
  '<path d="M43 26l-13-8v13zm0 0l13-8v13z" fill="'+c+'" stroke="#fff4dc" stroke-width="1.5"/><circle cx="43" cy="26" r="4" fill="#f5d58c"/>'
 return '<svg aria-hidden="true" viewBox="0 0 86 77" xmlns="http://www.w3.org/2000/svg"><ellipse cx="19" cy="40" rx="11" ry="23" fill="#cda982" transform="rotate(17 19 40)"/><ellipse cx="67" cy="40" rx="11" ry="23" fill="#cda982" transform="rotate(-17 67 40)"/><path d="M15 42Q12 33 21 28Q21 19 33 20Q43 12 54 20Q67 19 67 30Q76 34 72 45Q77 59 63 64Q55 73 43 68Q30 73 22 64Q9 60 15 42" fill="#fff2d5" stroke="#ccac86" stroke-width="2"/>'+cap+'<ellipse cx="24" cy="51" rx="6" ry="3" fill="#efacaa"/><ellipse cx="62" cy="51" rx="6" ry="3" fill="#efacaa"/>'+eyes+'<ellipse cx="43" cy="50" rx="5" ry="3.7" fill="#654d46"/>'+mouth+'</svg>'
}
function cardButton(c:Card,index:number,selected:boolean,click?:()=>void){
 const node=document.createElement(click?'button':'span')
 if(node instanceof HTMLButtonElement){node.type='button';node.onclick=()=>click?.();node.setAttribute('aria-pressed',String(selected))}
 node.className='bc-card'+(selected?' selected':'')
 node.dataset.index=String(index)
 node.style.setProperty('--ink',c.suit==='J'?(c.rank===14?'#bc78b3':'#526574'):colors[c.suit])
 node.setAttribute('aria-label',cardText(c))
 const top=document.createElement('b');top.textContent=cardRank(c)+' '+suitText(c.suit)
 const face=document.createElement('span');face.className='bc-face';face.innerHTML=boksulCardArt(c)
 const bottom=document.createElement('small');bottom.textContent=c.suit==='J'?(c.rank===14?'+7 JOKER':'+5 JOKER'):cardRank(c)+' '+suitText(c.suit)
 node.style.setProperty('--i',String(index))
 node.append(top,face,bottom)
 return node
}
function back(){
 const node=document.createElement('span');node.className='bc-card bc-back'
 node.setAttribute('aria-label','숨겨진 복슬이 카드');node.innerHTML=boksulCardArt()+'<small>복슬이</small>'
 return node
}
function block(name:string,content:Node|string){
 const row=document.createElement('section'),title=document.createElement('h3')
 title.textContent=name;row.append(title,content)
 return row
}
function cards(h:Card[],hidden=false){
 const row=document.createElement('div');row.className='bc-hand'
 h.forEach((c,i)=>row.append(hidden?back():cardButton(c,i,false)))
 return row
}
// A seated table above the controls: the other player (or the dealer) sits
// across the felt holding a fan of real-count card backs, the deck and the
// current card lie on the cloth, and the turn badge follows whoever plays.
const seatColors=['#e58ea3','#6fa8d8','#8fbf6f']
function seatArt(tone:string){
 return '<svg viewBox="0 0 96 104" aria-hidden="true"><path d="M14 104Q12 74 48 70Q84 74 82 104Z" fill="'+tone+'"/><path d="M30 76Q48 88 66 76" fill="none" stroke="#fff6dc" stroke-width="4" stroke-linecap="round"/>'+boksulCardArt().replace('<svg aria-hidden="true" viewBox="0 0 86 77" xmlns="http://www.w3.org/2000/svg">','<g transform="translate(5 0)">').replace('</svg>','</g>')+'</svg>'
}
function seat(name:string,count:number,active:boolean,tone:string,open?:Card){
 const wrap=document.createElement('div');wrap.className='bc-seat'+(active?' active':'')
 const n=Math.min(count,12),fan=document.createElement('div');fan.className='bc-fan'
 for(let i=0;i<n;i++){
  const c=document.createElement('i');c.style.setProperty('--k',String(i-(n-1)/2))
  if(open&&i===0){c.className='bc-open';c.style.setProperty('--ink',open.suit==='J'?'#526574':colors[open.suit]);c.textContent=cardRank(open)+suitText(open.suit)}
  fan.append(c)
 }
 const art=document.createElement('div');art.className='bc-avatar';art.innerHTML=seatArt(tone)
 const label=document.createElement('span');label.className='bc-name';label.textContent=name+' · '+count+'장'
 const badge=document.createElement('em');badge.textContent='차례'
 wrap.append(art,fan,label,badge)
 return wrap
}
function tableStage(r:Round,caption=''){
 const stage=document.createElement('div');stage.className='bc-stage';stage.setAttribute('aria-hidden','true')
 const other=1-r.turn,dealer=r.mode==='blackjack'
 const far=dealer?seat('딜러',r.dealer.length,false,seatColors[2]!,r.dealer[0]):seat((other+1)+'번 친구',r.hands[other]!.length,false,seatColors[other]!)
 far.classList.add('bc-far')
 const table=document.createElement('div');table.className='bc-table'
 const felt=document.createElement('div');felt.className='bc-felt'
 const deck=document.createElement('div');deck.className='bc-deck';deck.style.setProperty('--n',String(Math.min(8,Math.ceil(r.stock.length/6))))
 deck.innerHTML=boksulCardArt();felt.append(deck)
 const top=r.mode==='one'||r.mode==='hula'?r.discard[r.discard.length-1]:undefined
 if(top){const lay=cardButton(top,0,false);lay.classList.add('bc-lay');felt.append(lay)}
 else if(r.mode==='doubt'&&r.pile.length){const pile=document.createElement('div');pile.className='bc-deck bc-pile';pile.style.setProperty('--n',String(Math.min(8,Math.ceil(r.pile.length/3))));pile.innerHTML=boksulCardArt();felt.append(pile)}
 if(caption){const note=document.createElement('span');note.className='bc-caption';note.textContent=caption;felt.append(note)}
 table.append(felt)
 const near=document.createElement('div');near.className='bc-near';near.textContent=(r.turn+1)+'번 · 내 자리'
 stage.append(far,table,near)
 return stage
}
// Card-table finish: felt mat in a wooden rim, printed card stock with an
// inner frame and mirrored corner index, a fanned hand and a stacked pile.
const tableCss=`#standardCardRoom{background:linear-gradient(#fff7e4,#f6e3bf);box-shadow:0 6px #b08a5e,0 18px 40px #10282d66}
#standardCardRoom main>section{position:relative;margin:10px 0;padding:10px 12px 12px;border-radius:18px;background:radial-gradient(120% 140% at 50% 0,#3f9b84,#24705f 62%,#1b5a4d);border:5px solid #b9824f;box-shadow:inset 0 0 0 2px #e6b77c,inset 0 8px 18px #0e3b3355,0 3px #8a5d36}
#standardCardRoom main>section::after{content:"";position:absolute;inset:0;border-radius:13px;pointer-events:none;background:repeating-linear-gradient(45deg,#ffffff06 0 2px,#00000008 2px 4px)}
#standardCardRoom main>section>h3{color:#fff6dc;text-shadow:0 1px 2px #0d3a32;margin:0 0 8px;font-size:13px;letter-spacing:.02em}
#standardCardRoom .bc-hand{padding:30px 2px 8px;margin:0;gap:0}
#standardCardRoom .bc-hand>.bc-card{margin-right:-10px;transform:rotate(calc((var(--i,0) - 3) * 1.6deg)) translateY(calc(var(--lift,0) * 1px));transform-origin:50% 120%;transition:transform .16s ease,box-shadow .16s ease}
#standardCardRoom .bc-hand>.bc-card:last-child{margin-right:0}
#standardCardRoom .bc-hand>button.bc-card:hover,#standardCardRoom .bc-hand>button.bc-card:focus-visible{--lift:-7;z-index:2;box-shadow:0 10px 16px #0b2c2655,0 0 0 2px #fff6dc}
#standardCardRoom .bc-card{width:70px;height:98px;min-height:98px;padding:5px 5px 4px;border:1px solid #c9ae86;border-radius:10px;background:linear-gradient(160deg,#fffef8 0,#fff8e6 55%,#f6ead0);box-shadow:0 1px #fff inset,0 3px 0 #d8c09a,0 6px 10px #0b2c2644;font-variant-numeric:tabular-nums}
#standardCardRoom .bc-card::before{content:"";position:absolute;inset:4px;border:1.5px solid color-mix(in srgb,var(--ink,#466f73) 45%,transparent);border-radius:7px;pointer-events:none}
#standardCardRoom .bc-card b{position:relative;font-size:14px;font-weight:900;letter-spacing:-.02em;background:#fffdf4;padding:0 2px;border-radius:3px}
#standardCardRoom .bc-card small{position:relative;transform:rotate(180deg);font-size:11px;font-weight:900;background:#fffdf4;padding:0 2px;border-radius:3px}
#standardCardRoom .bc-card .bc-face{width:52px;height:47px;filter:drop-shadow(0 1px 0 #fff) drop-shadow(0 2px 1px #8a6a4a33)}
#standardCardRoom .bc-card.selected{--lift:-14;transform:rotate(0) translateY(-14px);outline:none;border-color:#2f7d6d;background:linear-gradient(160deg,#fbfff2,#e8f5d6);box-shadow:0 0 0 3px #ffe08a,0 14px 18px #0b2c2666;z-index:3}
#standardCardRoom .bc-back{border:1px solid #1f5a4f;background:radial-gradient(circle at 50% 46%,#fff3d6 0 15px,transparent 16px),repeating-linear-gradient(45deg,#2f8574 0 5px,#3d9a87 5px 10px),repeating-linear-gradient(-45deg,#0000 0 5px,#ffffff1c 5px 10px);background-blend-mode:normal,normal,screen;color:#fff6dc}
#standardCardRoom .bc-back::before{border:2px solid #f2cf8c;inset:5px;border-radius:7px;box-shadow:inset 0 0 0 2px #2f8574,inset 0 0 0 3px #f2cf8c88}
#standardCardRoom .bc-back svg{position:relative;max-height:54px;margin-top:10px}
#standardCardRoom .bc-back small{transform:none;background:#f2cf8c;color:#2a5b52;align-self:center}
#standardCardRoom main>section:has(h3+.bc-hand>.bc-card:only-child) .bc-card{box-shadow:-3px 3px 0 -1px #f3e6c9,-3px 3px 0 0 #c9ae86,-6px 6px 0 -1px #efdfbe,-6px 6px 0 0 #c3a67c,0 8px 12px #0b2c2655}
#standardCardRoom button,#standardCardRoom select{background:linear-gradient(#53917f,#3f7568);box-shadow:0 3px #2a564c,inset 0 1px #ffffff40;border-color:#6aa595;transition:transform .1s,box-shadow .1s}
#standardCardRoom button:not(:disabled):active{transform:translateY(2px);box-shadow:0 1px #2a564c}
#standardCardRoom .bc-hand>button.bc-card{background:linear-gradient(160deg,#fffef8 0,#fff8e6 55%,#f6ead0);border-color:#c9ae86;color:var(--ink,#466f73);box-shadow:0 1px #fff inset,0 3px 0 #d8c09a,0 6px 10px #0b2c2644}
#standardCardRoom .bc-hand>button.bc-card.selected{background:linear-gradient(160deg,#fbfff2,#e8f5d6);border-color:#2f7d6d;box-shadow:0 0 0 3px #ffe08a,0 14px 18px #0b2c2666}
#standardCardRoom .bc-pass{background:radial-gradient(120% 140% at 50% 0,#3f9b84,#24705f 62%,#1b5a4d);color:#fff6dc;border:5px solid #b9824f;border-radius:18px}
#standardCardRoom .bc-pass p{color:#fff6dc}
#standardCardRoom .bc-grid button{min-height:52px;font-size:14px}
@media(max-width:420px){#standardCardRoom .bc-card{width:50px;height:74px;min-height:74px;padding:3px}#standardCardRoom .bc-card .bc-face{width:38px;height:34px}#standardCardRoom .bc-card b{font-size:12px}#standardCardRoom .bc-card small{font-size:9px}#standardCardRoom .bc-hand>.bc-card{margin-right:-12px}#standardCardRoom main>section{padding:8px;border-width:4px}}
#standardCardRoom .bc-stage{position:relative;height:268px;margin:10px 0 4px;perspective:760px;perspective-origin:50% 0;border-radius:18px;background:radial-gradient(90% 70% at 50% 18%,#fff3dc,#f0d4a6 70%,#e2bd86);overflow:hidden}
#standardCardRoom .bc-table{position:absolute;left:4%;right:4%;bottom:-24px;height:236px;border-radius:50%;background:radial-gradient(#c58b55,#9a6236 70%,#7c4b28);transform:rotateX(46deg);transform-origin:50% 100%;box-shadow:0 26px 30px #5a3a1d66,inset 0 -6px 0 #6a3f20}
#standardCardRoom .bc-felt{position:absolute;inset:13px 15px;border-radius:50%;background:radial-gradient(80% 90% at 50% 40%,#46a68e,#257562 60%,#1b5a4c);box-shadow:inset 0 0 0 2px #e6b77c,inset 0 10px 24px #0d3a3266;display:flex;align-items:center;justify-content:center;gap:34px;transform-style:preserve-3d}
#standardCardRoom .bc-deck{position:relative;width:58px;height:82px;border-radius:7px;border:1px solid #1f5a4f;background:repeating-linear-gradient(45deg,#2f8574 0 5px,#3d9a87 5px 10px);box-shadow:calc(var(--n,4)*-1px) calc(var(--n,4)*1px) 0 -1px #f3e6c9,calc(var(--n,4)*-1px - 1px) calc(var(--n,4)*1px + 1px) 0 0 #1f5a4f,0 8px 10px #0b2c2666;display:grid;place-items:center}
#standardCardRoom .bc-deck svg{width:30px;height:28px;background:#fff3d6;border-radius:50%;padding:2px}
#standardCardRoom .bc-pile{transform:rotate(-9deg)}
#standardCardRoom .bc-felt .bc-lay{transform:rotate(7deg) translateZ(1px);width:62px;height:88px;min-height:88px;font-size:13px;box-shadow:0 8px 10px #0b2c2666}
#standardCardRoom .bc-felt .bc-lay .bc-face{width:44px;height:40px}#standardCardRoom .bc-felt .bc-lay b{font-size:13px}#standardCardRoom .bc-felt .bc-lay small{font-size:10px}
#standardCardRoom .bc-caption{position:absolute;bottom:16%;left:50%;transform:translateX(-50%);color:#fff6dc;font-weight:900;font-size:13px;background:#0e3b3388;padding:2px 10px;border-radius:10px;white-space:nowrap}
#standardCardRoom .bc-seat{position:absolute;left:50%;top:6px;transform:translateX(-50%);width:170px;height:150px;display:grid;justify-items:center;z-index:1}
#standardCardRoom .bc-avatar{width:84px;height:92px;transition:transform .3s;filter:drop-shadow(0 4px 3px #6a4a2a44)}
#standardCardRoom .bc-avatar svg{width:100%;height:100%}
#standardCardRoom .bc-fan{position:absolute;top:70px;left:50%;width:0;height:52px}
#standardCardRoom .bc-fan i{position:absolute;left:-16px;bottom:0;width:32px;height:46px;border-radius:5px;border:1px solid #1f5a4f;background:radial-gradient(circle,#fff3d6 0 5px,transparent 6px),repeating-linear-gradient(45deg,#2f8574 0 4px,#3d9a87 4px 8px);transform-origin:50% 230%;transform:rotate(calc(var(--k)*7.5deg));box-shadow:0 2px 3px #0b2c2655}
#standardCardRoom .bc-fan i.bc-open{background:#fffaf0;color:var(--ink);font:900 11px/42px system-ui;text-align:center;font-style:normal}
#standardCardRoom .bc-name{position:absolute;top:122px;background:#fff8e6;border:1px solid #d9b57a;border-radius:12px;padding:2px 9px;font-size:12px;font-weight:800;white-space:nowrap;box-shadow:0 2px #c99c5c}
#standardCardRoom .bc-seat em{display:none}
#standardCardRoom .bc-seat.active em{display:block;position:absolute;top:-2px;right:6px;font-style:normal;background:#ffd45e;color:#6a4a16;border-radius:10px;padding:1px 7px;font-size:11px;font-weight:900;animation:bc-bob 1.2s ease-in-out infinite}
#standardCardRoom .bc-seat.active .bc-avatar{transform:translateY(-3px)}
#standardCardRoom .bc-seat.active .bc-name{border-color:#2f7d6d;box-shadow:0 0 0 3px #ffe08a}
#standardCardRoom .bc-near{position:absolute;left:12px;bottom:10px;background:#2f7d6d;color:#fff6dc;border-radius:12px;padding:3px 12px;font-size:12px;font-weight:800;box-shadow:0 0 0 3px #ffe08a,0 3px #1f5a4f;z-index:1}
@keyframes bc-bob{50%{transform:translateY(-4px)}}
#standardCardRoom .bc-hand{perspective:700px}
#standardCardRoom .bc-hand>button.bc-card:hover,#standardCardRoom .bc-hand>button.bc-card:focus-visible{transform:rotate(calc((var(--i,0) - 3) * 1.6deg)) translateY(-9px) rotateX(-14deg) scale(1.05)}
#standardCardRoom .bc-hand>.bc-card.selected{transform:translateY(-16px) rotateX(-18deg) scale(1.07)}
#standardCardRoom .bc-hand[data-deal]>.bc-card{animation:bc-deal .5s cubic-bezier(.2,.8,.3,1.2) backwards;animation-delay:calc(var(--i,0) * 55ms)}
@keyframes bc-deal{from{opacity:0;transform:translateY(-90px) rotateY(180deg) rotateZ(-14deg) scale(.7)}}
@media(max-width:420px){#standardCardRoom .bc-stage{height:236px}#standardCardRoom .bc-table{height:200px;left:1%;right:1%}#standardCardRoom .bc-avatar{width:70px;height:78px}#standardCardRoom .bc-fan{top:58px}#standardCardRoom .bc-name{top:104px}#standardCardRoom .bc-felt{gap:18px}#standardCardRoom .bc-felt .bc-lay{width:52px;height:74px;min-height:74px}#standardCardRoom .bc-felt .bc-lay .bc-face{width:36px;height:32px}#standardCardRoom .bc-deck{width:48px;height:68px}}
#standardCardRoom .bc-guide{display:flex;align-items:flex-start;gap:12px;margin:10px 0;padding:12px;background:linear-gradient(135deg,#eef4dc,#e2edd2);border:2px solid #fff8e6;border-radius:18px;box-shadow:0 3px #c9d3ac}
#standardCardRoom .bc-guide-face{flex:0 0 72px;display:grid;justify-items:center;gap:4px;text-align:center}
#standardCardRoom .bc-guide-face svg{width:60px!important;height:60px;flex:none!important;filter:drop-shadow(0 3px 0 #b9c89a)}
#standardCardRoom .bc-guide-face span{font-size:10px;font-weight:800;color:#5c7a5f;line-height:1.2;word-break:keep-all}
#standardCardRoom .bc-bubble{position:relative;flex:1;background:#fffdf4;border-radius:14px;padding:10px 12px 8px;box-shadow:0 2px #d8cfa9}
#standardCardRoom .bc-bubble::before{content:"";position:absolute;left:-9px;top:18px;border:9px solid transparent;border-left:0;border-right-color:#fffdf4}
#standardCardRoom .bc-bubble strong{display:inline-block;background:#2f7d6d;color:#fff6dc;border-radius:999px;padding:3px 12px;font-size:13px;margin-bottom:6px;box-shadow:0 2px #1f5a4f}
#standardCardRoom .bc-bubble ul{margin:0;padding:0;list-style:none;display:grid;gap:4px}
#standardCardRoom .bc-bubble li{position:relative;padding-left:18px;font-size:12.5px;line-height:1.45;word-break:keep-all}
#standardCardRoom .bc-bubble li::before{content:"♣";position:absolute;left:0;top:0;color:#58937d;font-size:12px}
#standardCardRoom .bc-bubble li:nth-child(4n+2)::before{content:"♥";color:#dc747d}
#standardCardRoom .bc-bubble li:nth-child(4n+3)::before{content:"♦";color:#da9a54}
#standardCardRoom .bc-bubble li:nth-child(4n)::before{content:"♠";color:#406d79}
@media(max-width:420px){#standardCardRoom .bc-guide{flex-direction:column;align-items:stretch}#standardCardRoom .bc-guide-face{flex:none;grid-auto-flow:column;justify-content:start;align-items:center}#standardCardRoom .bc-guide-face svg{width:40px!important;height:40px}#standardCardRoom .bc-bubble::before{left:22px;top:-9px;border:9px solid transparent;border-top:0;border-bottom-color:#fffdf4}}
#standardCardRoom .bc-hand>.bc-card.selected{transform:translateY(-22px) rotateX(-14deg) scale(1.2);z-index:4;margin:0 4px}
#standardCardRoom .bc-hand>.bc-card.selected+.bc-card.selected{margin-left:-2px}
#standardCardRoom .bc-hand>.bc-card[data-order]::after{content:attr(data-order);position:absolute;top:-9px;right:-9px;width:22px;height:22px;border-radius:50%;background:#ffd45e;color:#6a4a16;font:900 12px/22px system-ui;text-align:center;box-shadow:0 2px #c99c5c;transform:none}
@media(prefers-reduced-motion:reduce){#standardCardRoom .bc-hand>.bc-card{transition:none;animation:none!important}#standardCardRoom .bc-seat.active em{animation:none}}`
export function standardCardRoom(){
 const dialog=document.createElement('dialog')
 dialog.id='standardCardRoom'
 dialog.setAttribute('aria-labelledby','bc-title')
 dialog.innerHTML='<style>#standardCardRoom{border:2px solid #fff8e9;border-radius:24px;background:#fff4db;color:#594a3d;padding:12px;max-height:90dvh;width:min(740px,94vw);overflow:auto;box-shadow:0 6px #c5a67f;font-family:inherit}#standardCardRoom::backdrop{background:#213d41aa}#standardCardRoom header{position:static;background:none;box-shadow:none;padding:0;display:flex;justify-content:space-between;gap:8px;align-items:center}#standardCardRoom h2{font-size:20px;margin:5px 0}#standardCardRoom h3{font-size:14px;margin:8px 0 5px}#standardCardRoom p{margin:8px 0;line-height:1.42;font-size:13px;word-break:keep-all}#standardCardRoom .bc-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(126px,1fr));gap:7px;margin:10px 0}#standardCardRoom button,#standardCardRoom select{border:1px solid #fff0cc;background:#477c72;color:white;border-radius:12px;padding:9px;font-weight:700;box-shadow:none;min-height:36px;font-family:inherit}#standardCardRoom button:disabled{opacity:.58}#standardCardRoom .bc-rules{position:static;flex-direction:row;max-width:100%;background:#e9ebd1;padding:9px;border-radius:12px}#standardCardRoom .bc-hand{display:flex;gap:6px;flex-wrap:wrap;margin:4px 0 8px}#standardCardRoom .bc-card{position:relative;box-sizing:border-box;display:inline-flex;flex-direction:column;align-items:center;justify-content:space-between;width:64px;height:88px;min-height:88px;padding:4px;border:2px solid #dbc6a4;border-radius:9px;background:#fffcf0;color:var(--ink,#466f73);box-shadow:0 2px #d6ba8e;vertical-align:middle;font-size:17px}#standardCardRoom .bc-card.backs{background:#8fbab2}#standardCardRoom .bc-card b{align-self:flex-start;font-size:14px;line-height:1}#standardCardRoom .bc-card small{font-size:10px;align-self:flex-end;line-height:1}#standardCardRoom .bc-card .bc-face{width:47px;height:43px;display:block}#standardCardRoom .bc-card svg{width:100%;height:100%}#standardCardRoom .bc-card.selected{border-color:#497b70;transform:translateY(-3px);outline:2px solid #80b3a2;background:#f1f6d7}#standardCardRoom .bc-back{background:#52978b;color:white;border-color:#356e63}#standardCardRoom .bc-back svg{max-height:60px}#standardCardRoom .bc-actions{display:flex;flex-wrap:wrap;gap:7px;margin:8px 0}#standardCardRoom .bc-action{padding:9px 11px}#standardCardRoom .bc-message{background:#f1dbac;border-radius:12px;padding:8px;font-weight:700}#standardCardRoom .bc-pass{padding:20px;text-align:center;background:#e2eedc;border-radius:14px}#standardCardRoom .bc-pass button{width:100%;margin-top:10px}#standardCardRoom .bc-melds{font-size:12px;display:flex;gap:6px;flex-wrap:wrap}#standardCardRoom .bc-melds span{background:#e4e9cf;border-radius:8px;padding:5px} @media(max-width:420px){#standardCardRoom .bc-card{width:49px;height:72px;min-height:72px;border-radius:7px;padding:3px}#standardCardRoom .bc-card .bc-face{width:35px;height:32px}#standardCardRoom .bc-card b{font-size:12px}#standardCardRoom .bc-hand{gap:4px}#standardCardRoom .bc-actions button{flex:1}}</style><style>'+tableCss+'</style><header><h2 id="bc-title">복슬이 카드 놀이방</h2><button type="button" data-bc-close>닫기</button></header><main></main>'
 document.body.append(dialog)
 const main=dialog.querySelector('main')!
 let dealt='',round:Round|undefined,revealed=false,selected=new Set<number>(),suit:Suit='S',tarot:ReturnType<typeof boksulTarotRoom>|undefined
 dialog.querySelector<HTMLButtonElement>('[data-bc-close]')!.onclick=()=>dialog.close()
 function button(parent:Element,label:string,click:()=>void,id?:string,disabled=false){
  const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=click;b.disabled=disabled
  if(id)b.dataset.bc=id
  parent.append(b);return b
 }
 function paragraph(text:string,className=''){
  const p=document.createElement('p');p.textContent=text;p.className=className;return p
 }
 // The rule guide: her portrait, a speech bubble with the game's name, and
 // the rules split into short points instead of one long paragraph.
 function guide(text:string,title=''){
  const panel=document.createElement('aside');panel.className='bc-rules bc-guide'
  const face=document.createElement('div');face.className='bc-guide-face';face.innerHTML='<svg style="flex:0 0 44px" width="44" height="44" viewBox="0 0 56 56" aria-hidden="true"><circle cx="28" cy="28" r="27" fill="#aad6c8"/><circle cx="28" cy="29" r="18" fill="#ffdfbf"/><path d="M9 26Q7 7 28 7L29 24Z" fill="#e79cbc"/><path d="M29 7Q51 7 47 26L29 19Z" fill="#679acf"/><rect x="15" y="24" width="11" height="8" rx="2" fill="none" stroke="#54464a" stroke-width="2"/><rect x="30" y="24" width="11" height="8" rx="2" fill="none" stroke="#54464a" stroke-width="2"/><path d="M26 28h4m-8 10q6 6 12 0" fill="none" stroke="#54464a" stroke-width="2" stroke-linecap="round"/></svg>'
  const who=document.createElement('span');who.textContent='조다현 · 규칙 안내원';face.append(who)
  const bubble=document.createElement('div');bubble.className='bc-bubble'
  const head=document.createElement('strong');head.textContent=title||'어서 와요!'
  const points=text.replace(/^우리 룰:\s*/,'').split(/(?<=[.!])\s+/).filter(Boolean)
  const list=document.createElement('ul')
  for(const point of points){const li=document.createElement('li');li.textContent=point;list.append(li)}
  bubble.append(head,list);panel.append(face,bubble);return panel
 }
 function showLobby(){
  round=undefined;selected.clear();revealed=false;render()
 }
 function begin(mode:CardMode){round=newRound(mode);selected.clear();revealed=false;suit='S';render()}
 function run(command:Command){
  const r=round!,old=r.turn
  if(!act(r,command,[...selected],suit))return
  selected.clear()
  if(r.turn!==old)revealed=false
  render()
 }
 function render(){
  main.replaceChildren()
  if(!round){
   main.append(guide('안녕! 한 기기로 두 사람이 번갈아 플레이하는 게임이에요. 종목을 고르면 규칙을 알려줄게요. 실제 돈·마일리지 내기 없이 승패만 즐겨요.'))
   const grid=document.createElement('div');grid.className='bc-grid'
   for(const [mode,name] of modes)button(grid,name,()=>begin(mode),mode)
   button(grid,'복슬이 타로 · 오늘의 카드',()=>{dialog.close();(tarot??=boksulTarotRoom()).open()},'tarot')
   main.append(grid,block('복슬이 카드',cards([{rank:2,suit:'H'},{rank:11,suit:'C'},{rank:12,suit:'D'},{rank:13,suit:'S'},{rank:0,suit:'J'}])))
   return
  }
  const r=round,[,name,rules]=modes.find(m=>m[0]===r.mode)!
  const navigation=document.createElement('div');navigation.className='bc-actions'
  button(navigation,'종목 선택',showLobby,'lobby')
  button(navigation,'새 판',()=>begin(r.mode),'restart')
  main.append(navigation,guide(rules,name),paragraph(r.note,'bc-message'))
  if(r.finished){
   main.append(paragraph(r.mode==='blackjack'?r.results?.map((v,i)=>(i+1)+'번 '+v).join(' · ')??'결산':r.winner===null?'무승부':(r.winner+1)+'번 플레이어 승리!','bc-message'))
   for(const i of [0,1]){
    const suffix=r.mode==='poker'?' · '+pokerLabel(r.hands[i]!):r.mode==='blackjack'?' · '+blackjackValue(r.hands[i]!)+'점':''
    main.append(block((i+1)+'번'+suffix,cards(r.hands[i]!)))
   }
   if(r.mode==='blackjack')main.append(block('딜러 · '+blackjackValue(r.dealer)+'점',cards(r.dealer)))
   return
  }
  // The current card lies on the table itself; its suit and attack notes
  // become the felt caption instead of a second copy of the card.
  const caption=r.mode==='one'?'문양 '+suitText(r.suit)+(r.penalty?' · 공격 '+r.penalty+'장':''):r.mode==='hula'?'버린 카드':''
  main.append(tableStage(r,caption),paragraph('1번 '+r.hands[0].length+'장 · 2번 '+r.hands[1].length+'장 · 덱 '+r.stock.length+'장'))
  if(r.mode==='one'||r.mode==='hula'){
   if(r.mode==='hula'){
    const melds=document.createElement('div');melds.className='bc-melds'
    r.melds.forEach((sets,i)=>sets.forEach(set=>{const b=document.createElement('span');b.textContent=(i+1)+'번: '+set.map(cardText).join(' ');melds.append(b)}))
    main.append(block('공개 등록 카드',melds))
   }
  }else if(r.mode==='doubt')main.append(paragraph('숨겨진 더미 '+r.pile.length+'장 · 다음 숫자 '+cardRank({rank:r.claim,suit:'S'})+(r.last?' · 상대 주장 '+cardRank({rank:r.last.claim,suit:'S'})+' '+r.last.cards.length+'장':'')))
  else if(r.mode==='blackjack'){
   const dealer=document.createElement('div');dealer.className='bc-hand'
   if(r.dealer[0])dealer.append(cardButton(r.dealer[0],0,false));dealer.append(back())
   main.append(block('딜러 · 한 장만 공개',dealer))
  }
  if(!revealed){
   const pass=document.createElement('div');pass.className='bc-pass';pass.append(back(),paragraph((r.turn+1)+'번 플레이어만 화면을 보세요. 다른 사람은 잠깐 돌아서 주세요.'))
   button(pass,'내 카드 펼치기',()=>{revealed=true;render()},'reveal')
   main.append(pass);return
  }
  const hand=document.createElement('div');hand.className='bc-hand'
  // Play the deal-in flip once per newly revealed hand, not on every click.
  const deal=r.mode+':'+r.turn+':'+r.stock.length+':'+r.hands[r.turn]!.length
  if(deal!==dealt){dealt=deal;hand.dataset.deal=''}
  const order=[...selected]
  r.hands[r.turn]!.forEach((c,i)=>hand.append(cardButton(c,i,selected.has(i),()=>{
   if(r.mode==='blackjack'){selected.clear();selected.add(i)}
   else if(selected.has(i))selected.delete(i)
   else selected.add(i)
   render()
  })))
  // Number the picks in play order; several picked cards stand out together.
  hand.querySelectorAll<HTMLElement>('.bc-card').forEach((n,i)=>{const k=order.indexOf(i);if(k>=0&&order.length>1)n.dataset.order=String(k+1)})
  main.append(block((r.turn+1)+'번 내 카드'+(r.mode==='blackjack'?' · '+blackjackValue(r.hands[r.turn]!)+'점':r.mode==='poker'?' · '+pokerLabel(r.hands[r.turn]!):''),hand))
  const actions=document.createElement('div');actions.className='bc-actions'
  const picks=[...selected].map(i=>r.hands[r.turn]![i]!)
  const command=(label:string,value:Command,disabled=false)=>button(actions,label,()=>run(value),value,disabled)
  if(r.mode==='one'){
   const choose=document.createElement('select');choose.setAttribute('aria-label','7 또는 조커 문양 정하기')
   for(const key of ['S','H','D','C'] as const){const o=document.createElement('option');o.value=key;o.textContent=suitText(key);choose.append(o)}
   choose.value=suit;choose.onchange=()=>{suit=choose.value as Suit};actions.append(choose)
   command(r.declared?'원카드 선언 완료':'원카드!','declare',r.declared||r.hands[r.turn]!.length!==2)
   const together=picks.every(k=>k.suit!=='J'&&k.rank===picks[0]!.rank)
   command(picks.length>1?picks.length+'장 함께 내기':'카드 내기','play',!picks.length||picks.length>1&&!together||!canPlay(r,picks[0]!));command(r.penalty?r.penalty+'장 뽑기':'한 장 뽑기','draw')
  }else if(r.mode==='hula'){
   command('한 장 뽑기','draw',r.drawn);command('선택 등록','meld',!r.drawn||!validMeld(picks));command('한 장 버리기','discard',!r.drawn||picks.length!==1)
  }else if(r.mode==='doubt'){
   if(r.last){command('믿고 받기','accept');command('다우트!','challenge')}
   else command('선택한 카드 내기','play',picks.length<1||picks.length>4)
  }else if(r.mode==='poker')command(picks.length?'선택 교환 ('+picks.length+')':'교환 없이 확정','swap',picks.length>3)
  else {command('한 장 더 · Hit','hit');command('그만 · Stand','stand')}
  main.append(actions)
 }
 return {open(){showLobby();if(!dialog.open)dialog.showModal()},close(){dialog.close()},opened:()=>dialog.open}
}
