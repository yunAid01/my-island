import {roomFor} from '../table/card-layout.ts'
import {cardTable3d,type CardTable3d,type TableSeat} from '../table/card-table.ts'
import {rankSuit,standardScene,suitRank} from '../table/card-scenes.ts'
import {faceId} from '../art/card-atlas.ts'
import {tableFrame,tableRoomCss,type RoomFrame} from './card-room-style.ts'
import {act,blackjackValue,canPlay,cardRank,cardText,newRound,pokerLabel,suitText,validMeld,type Card,type CardMode,type Command,type Round,type Suit} from '../../../world/cards/rules/standard-cards.ts'
import {boksulTarotRoom} from './boksul-tarot-room.ts'
const modes=[
 ['one','원카드','우리 룰: 같은 숫자/문양 또는 7·조커. 같은 숫자는 여러 장 한 번에 내기(첫 장이 맞아야 해요). 공격 2=2장/A=3장(♠A=5장)/조커=5·7장. 공격은 이어 받기. J·Q·K 한 번 더(2인), 7·조커 문양 변경. 두 장일 때 원카드 선언 후 한 장 내기(누락 시 1장 벌칙). 마지막 카드 내면 즉시 승리.'],
 ['hula','훌라 · 기본 등록','한 장 뽑고 같은 숫자 3장 이상 또는 같은 문양 연속 숫자 3장 이상을 등록. 마지막에 한 장 버려요. A는 낮은 숫자. 스톱·붙이기는 없는 간단판.'],
 ['doubt','다우트','A부터 K까지 순서대로 1~4장을 내며 숫자를 주장. 다음 사람이 받을지 다우트할지 결정. 거짓말한 사람이나 틀린 의심을 한 사람이 더미를 가져가요.'],
 ['poker','포커 · 5장 드로우','두 명이 카드 5장을 받고 각자 최대 3장 한 번 교환. 모든 카드를 공개해 족보 비교. 베팅 없음.'],
 ['blackjack','블랙잭 · 딜러 대전','딜러와 두 손이 각각 대결. 21을 넘지 않고 딜러보다 높으면 승리. A는 1/11, 그림 카드는 10, 딜러는 17 이상 멈춤.']
] as const
import {boksulCardArt,colors} from '../art/boksul-card-art.ts'
function cardFace(c:Card,index:number){
 const node=document.createElement('span')
 node.className='bc-card'
 node.style.setProperty('--ink',c.suit==='J'?(c.rank===14?'#bc78b3':'#526574'):colors[c.suit])
 node.setAttribute('aria-label',cardText(c))
 const top=document.createElement('b');top.textContent=cardRank(c)+' '+suitText(c.suit)
 const face=document.createElement('span');face.className='bc-face';face.innerHTML=boksulCardArt(c)
 const bottom=document.createElement('small');bottom.textContent=c.suit==='J'?(c.rank===14?'+7 JOKER':'+5 JOKER'):cardRank(c)+' '+suitText(c.suit)
 node.style.setProperty('--i',String(index))
 node.append(top,face,bottom)
 return node
}
function block(name:string,content:Node|string){
 const row=document.createElement('section'),title=document.createElement('h3')
 title.textContent=name;row.append(title,content)
 return row
}
function cards(h:Card[]){
 const row=document.createElement('div');row.className='bc-hand'
 h.forEach((c,i)=>row.append(cardFace(c,i)))
 return row
}
// Card-table finish: felt mat in a wooden rim, printed card stock with an
// inner frame and mirrored corner index, a fanned hand and a stacked pile.
const tableCss=`#standardCardRoom{background:linear-gradient(#fff7e4,#f6e3bf);box-shadow:0 6px #b08a5e,0 18px 40px #10282d66}
#standardCardRoom .bc-hand{padding:30px 2px 8px;margin:0;gap:0}
#standardCardRoom .bc-hand>.bc-card{margin-right:-10px;transform:rotate(calc((var(--i,0) - 3) * 1.6deg)) translateY(calc(var(--lift,0) * 1px));transform-origin:50% 120%;transition:transform .16s ease,box-shadow .16s ease}
#standardCardRoom .bc-hand>.bc-card:last-child{margin-right:0}
#standardCardRoom .bc-card{width:70px;height:98px;min-height:98px;padding:5px 5px 4px;border:1px solid #c9ae86;border-radius:10px;background:linear-gradient(160deg,#fffef8 0,#fff8e6 55%,#f6ead0);box-shadow:0 1px #fff inset,0 3px 0 #d8c09a,0 6px 10px #0b2c2644;font-variant-numeric:tabular-nums}
#standardCardRoom .bc-card::before{content:"";position:absolute;inset:4px;border:1.5px solid color-mix(in srgb,var(--ink,#466f73) 45%,transparent);border-radius:7px;pointer-events:none}
#standardCardRoom .bc-card b{position:relative;font-size:14px;font-weight:900;letter-spacing:-.02em;background:#fffdf4;padding:0 2px;border-radius:3px}
#standardCardRoom .bc-card small{position:relative;transform:rotate(180deg);font-size:11px;font-weight:900;background:#fffdf4;padding:0 2px;border-radius:3px}
#standardCardRoom .bc-card .bc-face{width:52px;height:47px;filter:drop-shadow(0 1px 0 #fff) drop-shadow(0 2px 1px #8a6a4a33)}
#standardCardRoom .bc-back{border:1px solid #1f5a4f;background:radial-gradient(circle at 50% 46%,#fff3d6 0 15px,transparent 16px),repeating-linear-gradient(45deg,#2f8574 0 5px,#3d9a87 5px 10px),repeating-linear-gradient(-45deg,#0000 0 5px,#ffffff1c 5px 10px);background-blend-mode:normal,normal,screen;color:#fff6dc}
#standardCardRoom .bc-back::before{border:2px solid #f2cf8c;inset:5px;border-radius:7px;box-shadow:inset 0 0 0 2px #2f8574,inset 0 0 0 3px #f2cf8c88}
#standardCardRoom .bc-back svg{position:relative;max-height:54px;margin-top:10px}
#standardCardRoom .bc-back small{transform:none;background:#f2cf8c;color:#2a5b52;align-self:center}
#standardCardRoom button,#standardCardRoom select{background:linear-gradient(#53917f,#3f7568);box-shadow:0 3px #2a564c,inset 0 1px #ffffff40;border-color:#6aa595;transition:transform .1s,box-shadow .1s}
#standardCardRoom button:not(:disabled):active{transform:translateY(2px);box-shadow:0 1px #2a564c}
#standardCardRoom .bc-grid button{min-height:52px;font-size:14px}
@media(max-width:420px){#standardCardRoom .bc-card{width:50px;height:74px;min-height:74px;padding:3px}#standardCardRoom .bc-card .bc-face{width:38px;height:34px}#standardCardRoom .bc-card b{font-size:12px}#standardCardRoom .bc-card small{font-size:9px}#standardCardRoom .bc-hand>.bc-card{margin-right:-12px}}
#standardCardRoom .bc-guide{display:flex;align-items:flex-start;gap:12px;margin:10px 0;padding:12px;background:linear-gradient(135deg,#eef4dc,#e2edd2);border:2px solid #fff8e6;border-radius:18px;box-shadow:0 3px #c9d3ac}
#standardCardRoom .bc-guide-face{flex:0 0 72px;display:grid;justify-items:center;gap:4px;text-align:center}
#standardCardRoom .bc-guide-face svg{width:60px!important;height:60px;flex:none!important;filter:drop-shadow(0 3px 0 #b9c89a)}
#standardCardRoom .bc-guide-face span{font-size:10px;font-weight:800;color:#5c7a5f;line-height:1.2;word-break:keep-all}
#standardCardRoom .bc-bubble{position:relative;flex:1;background:#fffdf4;border-radius:14px;padding:10px 12px 8px;box-shadow:0 2px #d8cfa9}
#standardCardRoom .bc-bubble::before{content:"";position:absolute;left:-9px;top:18px;border:9px solid transparent;border-left:0;border-right-color:#fffdf4}
#standardCardRoom .bc-bubble strong{display:inline-block;background:#2f7d6d;color:#fff6dc;border-radius:8px;padding:3px 12px;font-size:13px;margin-bottom:6px;box-shadow:0 2px #1f5a4f}
#standardCardRoom .bc-bubble ul{margin:0;padding:0;list-style:none;display:grid;gap:4px}
#standardCardRoom .bc-bubble li{position:relative;padding-left:18px;font-size:12.5px;line-height:1.45;word-break:keep-all}
#standardCardRoom .bc-bubble li::before{content:"♣";position:absolute;left:0;top:0;color:#58937d;font-size:12px}
#standardCardRoom .bc-bubble li:nth-child(4n+2)::before{content:"♥";color:#dc747d}
#standardCardRoom .bc-bubble li:nth-child(4n+3)::before{content:"♦";color:#da9a54}
#standardCardRoom .bc-bubble li:nth-child(4n)::before{content:"♠";color:#406d79}
@media(max-width:420px){#standardCardRoom .bc-guide{flex-direction:column;align-items:stretch}#standardCardRoom .bc-guide-face{flex:none;grid-auto-flow:column;justify-content:start;align-items:center}#standardCardRoom .bc-guide-face svg{width:40px!important;height:40px}#standardCardRoom .bc-bubble::before{left:22px;top:-9px;border:9px solid transparent;border-top:0;border-bottom-color:#fffdf4}}`
export function standardCardRoom(openOnline?:()=>void){
 const dialog=document.createElement('dialog')
 dialog.id='standardCardRoom'
 dialog.setAttribute('aria-labelledby','bc-title')
 dialog.innerHTML='<style>#standardCardRoom{border:2px solid #fff8e9;border-radius:24px;background:#fff4db;color:#594a3d;padding:12px;max-height:90dvh;width:min(740px,94vw);overflow:auto;box-shadow:0 6px #c5a67f;font-family:inherit}#standardCardRoom::backdrop{background:#213d41aa}#standardCardRoom header{position:static;background:none;box-shadow:none;padding:0;display:flex;justify-content:space-between;gap:8px;align-items:center}#standardCardRoom h2{font-size:20px;margin:5px 0}#standardCardRoom h3{font-size:14px;margin:8px 0 5px}#standardCardRoom p{margin:8px 0;line-height:1.42;font-size:13px;word-break:keep-all}#standardCardRoom .bc-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(126px,1fr));gap:7px;margin:10px 0}#standardCardRoom button,#standardCardRoom select{border:1px solid #fff0cc;background:#477c72;color:white;border-radius:12px;padding:9px;font-weight:700;box-shadow:none;min-height:36px;font-family:inherit}#standardCardRoom button:disabled{opacity:.58}#standardCardRoom .bc-rules{position:static;flex-direction:row;max-width:100%;background:#e9ebd1;padding:9px;border-radius:12px}#standardCardRoom .bc-hand{display:flex;gap:6px;flex-wrap:wrap;margin:4px 0 8px}#standardCardRoom .bc-card{position:relative;box-sizing:border-box;display:inline-flex;flex-direction:column;align-items:center;justify-content:space-between;width:64px;height:88px;min-height:88px;padding:4px;border:2px solid #dbc6a4;border-radius:9px;background:#fffcf0;color:var(--ink,#466f73);box-shadow:0 2px #d6ba8e;vertical-align:middle;font-size:17px}#standardCardRoom .bc-card.backs{background:#8fbab2}#standardCardRoom .bc-card b{align-self:flex-start;font-size:14px;line-height:1}#standardCardRoom .bc-card small{font-size:10px;align-self:flex-end;line-height:1}#standardCardRoom .bc-card .bc-face{width:47px;height:43px;display:block}#standardCardRoom .bc-card svg{width:100%;height:100%}#standardCardRoom .bc-card.selected{border-color:#497b70;transform:translateY(-3px);outline:2px solid #80b3a2;background:#f1f6d7}#standardCardRoom .bc-back{background:#52978b;color:white;border-color:#356e63}#standardCardRoom .bc-back svg{max-height:60px}#standardCardRoom .bc-actions{display:flex;flex-wrap:wrap;gap:7px;margin:8px 0}#standardCardRoom .bc-action{padding:9px 11px}#standardCardRoom .bc-message{background:#f1dbac;border-radius:12px;padding:8px;font-weight:700}#standardCardRoom .bc-pass{padding:20px;text-align:center;background:#e2eedc;border-radius:14px}#standardCardRoom .bc-pass button{width:100%;margin-top:10px}#standardCardRoom .bc-melds{font-size:12px;display:flex;gap:6px;flex-wrap:wrap}#standardCardRoom .bc-melds span{background:#e4e9cf;border-radius:8px;padding:5px} @media(max-width:420px){#standardCardRoom .bc-card{width:49px;height:72px;min-height:72px;border-radius:7px;padding:3px}#standardCardRoom .bc-card .bc-face{width:35px;height:32px}#standardCardRoom .bc-card b{font-size:12px}#standardCardRoom .bc-hand{gap:4px}#standardCardRoom .bc-actions button{flex:1}}</style><style>'+tableCss+tableRoomCss('standardCardRoom')+'#standardCardRoom.at-table>:is(header,main){display:none}</style><header><h2 id="bc-title">복슬이 카드 놀이방</h2><button type="button" data-bc-close>닫기</button></header><main></main>'
 document.body.append(dialog)
 const main=dialog.querySelector('main')!
 let frame:RoomFrame|undefined,table:CardTable3d|undefined,viewer=0,trail:string[]=[],counts:number[]=[],round:Round|undefined,revealed=false,selected=new Set<number>(),suit:Suit='S',tarot:ReturnType<typeof boksulTarotRoom>|undefined
 dialog.querySelector<HTMLButtonElement>('[data-bc-close]')!.onclick=()=>dialog.close()
 dialog.addEventListener('close',clearTable)
 dialog.oncancel=e=>{if(round){e.preventDefault();leave()}}
 dialog.onkeydown=e=>e.stopPropagation()
 function clearTable(){table?.stop();frame?.remove();table=undefined;frame=undefined;trail=[];counts=[]}
 function leave(){
  if(!round||round.finished)return showLobby()
  frame!.ask('판을 그만할까요?','지금 판은 저장되지 않아요.',[['종목 고르기',showLobby,'tr-leave'],['계속하기',()=>{}]])
 }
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
 function begin(mode:CardMode){round=newRound(mode);trail=[];counts=[];viewer=0;selected.clear();revealed=false;suit='S';render()}
 function run(command:Command){
  const r=round!,old=r.turn
  if(!act(r,command,[...selected],suit))return
  selected.clear()
  if(r.turn!==old)revealed=false
  render()
 }
 function render(){
  if(!round){
   clearTable();main.replaceChildren()
   main.append(guide('안녕! 한 기기로 두 사람이 번갈아 플레이하는 게임이에요. 종목을 고르면 규칙을 알려줄게요. 실제 돈·마일리지 내기 없이 승패만 즐겨요.'))
   const grid=document.createElement('div');grid.className='bc-grid'
   if(openOnline)button(grid,'온라인 친구와 · 서로 다른 기기',()=>{dialog.close();openOnline()},'online')
   for(const [mode,name] of modes)button(grid,name,()=>begin(mode),mode)
   button(grid,'복슬이 타로 · 오늘의 카드',()=>{dialog.close();(tarot??=boksulTarotRoom()).open()},'tarot')
   main.append(grid,block('복슬이 카드',cards([{rank:2,suit:'H'},{rank:11,suit:'C'},{rank:12,suit:'D'},{rank:13,suit:'S'},{rank:0,suit:'J'}])))
   return
  }
  const r=round,seat=r.finished?viewer:r.turn,other=1-seat,turned=seat!==viewer,rule=()=>modes.find(m=>m[0]===round!.mode)!
  if(!frame){
   main.replaceChildren()
   frame=tableFrame(dialog,{rules:()=>[rule()[1],rule()[2].replace(/^우리 룰:\s*/,'')],exit:leave,mix:()=>table?.shuffle(),sort:()=>table?.sort((a,b)=>round?.mode==='hula'?rankSuit(a)-rankSuit(b):suitRank(a)-suitRank(b))})
   table=cardTable3d(frame.stage)
  }
  viewer=seat
  const open=revealed||r.finished,mine=open&&!r.finished,hand=r.hands[seat]!,top=r.mode==='one'||r.mode==='hula'?r.discard.at(-1):undefined
  if(top&&trail.at(-1)!==faceId(top))trail=[...trail.filter(f=>f!==faceId(top)),faceId(top)].slice(-9)
  const picks=[...selected].map(i=>hand[i]!).filter(Boolean),bar=frame.actions;bar.replaceChildren()
  const toggle=(i:number)=>{if(!selected.delete(i))selected.add(i);render()}
  const scene=standardScene({mode:r.mode,hand:open?hand:hand.map(()=>undefined),handCounts:r.hands.map(h=>h.length),stockCount:r.stock.length,...(top?{discardTop:top}:{}),
   pileCount:r.mode==='doubt'?r.pile.length:0,melds:r.melds,dealer:r.mode==='blackjack'?r.finished?r.dealer:r.dealer.slice(0,1):[],dealerCount:r.dealer.length,finished:r.finished,...(r.finished?{revealedHands:r.hands}:{})},
   seat,[other],roomFor(innerWidth/innerHeight),{picked:selected,order:[...selected],trail,label:cardText,
    ...(mine&&r.mode!=='blackjack'?{pick:toggle}:{}),...(mine&&(r.mode==='one'||r.mode==='hula'&&!r.drawn)?{draw:()=>run('draw')}:{}),
    ...(mine&&(r.mode==='one'||r.mode==='hula'||r.mode==='doubt')?{toss:(i:number)=>{if(!selected.has(i)){selected.clear();selected.add(i)}run(r.mode==='hula'?'discard':'play')}}:{})})
  const command=(label:string,value:Command,disabled=false,quiet=false)=>{const b=button(bar,label,()=>run(value),value,disabled);if(quiet)b.className='tr-quiet'}
  const named=(i:number)=>(i+1)+'번 친구'
  if(r.finished){
   button(bar,'한 판 더',()=>begin(r.mode),'restart');button(bar,'종목 선택',showLobby,'lobby').className='tr-quiet'
  }else if(!open)button(bar,'내 카드 펼치기',()=>{revealed=true;render()},'reveal')
  else if(r.mode==='one'){
   if(picks.some(c=>c.rank===7||c.suit==='J')){
    const choose=document.createElement('select');choose.setAttribute('aria-label','7 또는 조커 문양 정하기')
    for(const key of ['S','H','D','C'] as const){const o=document.createElement('option');o.value=key;o.textContent=suitText(key)+' 로 바꾸기';choose.append(o)}
    choose.value=suit;choose.onchange=()=>{suit=choose.value as Suit};bar.append(choose)
   }
   if(hand.length===2)command(r.declared?'선언 완료':'원카드!','declare',r.declared,true)
   const together=picks.every(k=>k.suit!=='J'&&k.rank===picks[0]!.rank)
   command(picks.length>1?picks.length+'장 내기':'카드 내기','play',!picks.length||picks.length>1&&!together||!canPlay(r,picks[0]!));command(r.penalty?r.penalty+'장 뽑기':'한 장 뽑기','draw',false,true)
  }else if(r.mode==='hula'){command('한 장 뽑기','draw',r.drawn,true);command('등록','meld',!r.drawn||!validMeld(picks));command('한 장 버리기','discard',!r.drawn||picks.length!==1)}
  else if(r.mode==='doubt'){
   if(r.last){command('믿기','accept',false,true);command('다우트!','challenge')}
   else command(picks.length?picks.length+'장 뒤집어 내기':'뒤집어 내기','play',picks.length<1||picks.length>4)
  }else if(r.mode==='poker')command(picks.length?picks.length+'장 바꾸기':'그대로 확정','swap',picks.length>3)
  else{command('한 장 더','hit');command('그만','stand',false,true)}
  const value=(i:number)=>r.mode==='poker'?pokerLabel(r.hands[i]!):r.mode==='blackjack'?blackjackValue(r.hands[i]!)+'점 '+(r.results?.[i]??''):r.hands[i]!.length+'장'
  const note=r.finished?[0,1].map(i=>named(i)+' '+value(i)).join(' · '):!open?'다른 사람은 잠깐 돌아서 주세요.':
   r.mode==='one'?r.note+' · 문양 '+suitText(r.suit)+(r.penalty?' · 공격 '+r.penalty+'장':''):
   r.mode==='doubt'?r.last?'상대 주장: '+cardRank({rank:r.last.claim,suit:'S'})+' '+r.last.cards.length+'장':'이번에 낼 숫자는 '+cardRank({rank:r.claim,suit:'S'}):
   r.mode==='blackjack'?'내 카드 '+blackjackValue(hand)+'점':r.mode==='poker'?'내 족보: '+pokerLabel(hand):r.note
  frame.say(r.finished?r.winner===null?r.mode==='blackjack'?'결과가 나왔어요!':'무승부!':named(r.winner)+' 승리!':named(seat)+(open?' 차례예요!':'에게 기기를 넘겨주세요'),note,mine)
  const seats:TableSeat[]=[{who:{kind:'player',role:other},name:named(other),note:r.hands[other]!.length+'장',active:false}]
  if(r.mode==='blackjack')seats.push({who:{kind:'host'},name:'조다현',note:'딜러'+(r.finished?' · '+blackjackValue(r.dealer)+'점':''),active:false,empty:true})
  // After the chair changes hands, the friend who just played sits opposite.
  const gave=!turned&&counts.length&&counts[other]!>r.hands[other]!.length
  counts=r.hands.map(h=>h.length)
  table!.show({game:r.mode,seats,...scene,...(turned?{snap:true}:gave?{from:{seat:0}}:{})},frame.insets())
 }
 return {open(){showLobby();if(!dialog.open)dialog.showModal()},close(){dialog.close()},opened:()=>dialog.open}
}
