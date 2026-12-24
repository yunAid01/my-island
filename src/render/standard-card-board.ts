import {act,blackjackValue,canPlay,cardRank,cardText,newRound,pokerLabel,suitText,validMeld,type Card,type CardMode,type Command,type Round,type Suit} from '../world/standard-cards.ts'
import {boksulTarotRoom} from './boksul-tarot-room.ts'
const modes=[
 ['one','원카드','우리 룰: 같은 숫자/문양 또는 7·조커, 공격 2=2장/A=3장(♠A=5장)/조커=5·7장. 공격은 이어 받기. J·Q·K 한 번 더(2인), 7·조커 문양 변경. 두 장일 때 원카드 선언 후 한 장 내기(누락 시 1장 벌칙). 마지막 카드 내면 즉시 승리.'],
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
 const bottom=document.createElement('small');bottom.textContent=c.suit==='J'?(c.rank===14?'+7 JOKER':'+5 JOKER'):suitText(c.suit)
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
export function standardCardRoom(){
 const dialog=document.createElement('dialog')
 dialog.id='standardCardRoom'
 dialog.setAttribute('aria-labelledby','bc-title')
 dialog.innerHTML='<style>#standardCardRoom{border:2px solid #fff8e9;border-radius:24px;background:#fff4db;color:#594a3d;padding:12px;max-height:90dvh;width:min(740px,94vw);overflow:auto;box-shadow:0 6px #c5a67f;font-family:inherit}#standardCardRoom::backdrop{background:#213d41aa}#standardCardRoom header{position:static;background:none;box-shadow:none;padding:0;display:flex;justify-content:space-between;gap:8px;align-items:center}#standardCardRoom h2{font-size:20px;margin:5px 0}#standardCardRoom h3{font-size:14px;margin:8px 0 5px}#standardCardRoom p{margin:8px 0;line-height:1.42;font-size:13px;word-break:keep-all}#standardCardRoom .bc-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(126px,1fr));gap:7px;margin:10px 0}#standardCardRoom button,#standardCardRoom select{border:1px solid #fff0cc;background:#477c72;color:white;border-radius:12px;padding:9px;font-weight:700;box-shadow:none;min-height:36px;font-family:inherit}#standardCardRoom button:disabled{opacity:.58}#standardCardRoom .bc-rules{position:static;flex-direction:row;max-width:100%;background:#e9ebd1;padding:9px;border-radius:12px}#standardCardRoom .bc-hand{display:flex;gap:6px;flex-wrap:wrap;margin:4px 0 8px}#standardCardRoom .bc-card{position:relative;box-sizing:border-box;display:inline-flex;flex-direction:column;align-items:center;justify-content:space-between;width:64px;height:88px;min-height:88px;padding:4px;border:2px solid #dbc6a4;border-radius:9px;background:#fffcf0;color:var(--ink,#466f73);box-shadow:0 2px #d6ba8e;vertical-align:middle;font-size:17px}#standardCardRoom .bc-card.backs{background:#8fbab2}#standardCardRoom .bc-card b{align-self:flex-start;font-size:14px;line-height:1}#standardCardRoom .bc-card small{font-size:10px;align-self:flex-end;line-height:1}#standardCardRoom .bc-card .bc-face{width:47px;height:43px;display:block}#standardCardRoom .bc-card svg{width:100%;height:100%}#standardCardRoom .bc-card.selected{border-color:#497b70;transform:translateY(-3px);outline:2px solid #80b3a2;background:#f1f6d7}#standardCardRoom .bc-back{background:#52978b;color:white;border-color:#356e63}#standardCardRoom .bc-back svg{max-height:60px}#standardCardRoom .bc-actions{display:flex;flex-wrap:wrap;gap:7px;margin:8px 0}#standardCardRoom .bc-action{padding:9px 11px}#standardCardRoom .bc-message{background:#f1dbac;border-radius:12px;padding:8px;font-weight:700}#standardCardRoom .bc-pass{padding:20px;text-align:center;background:#e2eedc;border-radius:14px}#standardCardRoom .bc-pass button{width:100%;margin-top:10px}#standardCardRoom .bc-melds{font-size:12px;display:flex;gap:6px;flex-wrap:wrap}#standardCardRoom .bc-melds span{background:#e4e9cf;border-radius:8px;padding:5px} @media(max-width:420px){#standardCardRoom .bc-card{width:49px;height:72px;min-height:72px;border-radius:7px;padding:3px}#standardCardRoom .bc-card .bc-face{width:35px;height:32px}#standardCardRoom .bc-card b{font-size:12px}#standardCardRoom .bc-hand{gap:4px}#standardCardRoom .bc-actions button{flex:1}}</style><header><h2 id="bc-title">복슬이 카드 놀이방</h2><button type="button" data-bc-close>닫기</button></header><main></main>'
 document.body.append(dialog)
 const main=dialog.querySelector('main')!
 let round:Round|undefined,revealed=false,selected=new Set<number>(),suit:Suit='S',tarot:ReturnType<typeof boksulTarotRoom>|undefined
 dialog.querySelector<HTMLButtonElement>('[data-bc-close]')!.onclick=()=>dialog.close()
 function button(parent:Element,label:string,click:()=>void,id?:string,disabled=false){
  const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=click;b.disabled=disabled
  if(id)b.dataset.bc=id
  parent.append(b);return b
 }
 function paragraph(text:string,className=''){
  const p=document.createElement('p');p.textContent=text;p.className=className;return p
 }
 function guide(text:string){
  const panel=document.createElement('aside');panel.className='bc-rules';panel.style.cssText='display:flex;align-items:center;gap:9px;margin:8px 0';panel.innerHTML='<svg style="flex:0 0 44px" width="44" height="44" viewBox="0 0 56 56" aria-hidden="true"><circle cx="28" cy="28" r="27" fill="#aad6c8"/><circle cx="28" cy="29" r="18" fill="#ffdfbf"/><path d="M9 26Q7 7 28 7L29 24Z" fill="#e79cbc"/><path d="M29 7Q51 7 47 26L29 19Z" fill="#679acf"/><rect x="15" y="24" width="11" height="8" rx="2" fill="none" stroke="#54464a" stroke-width="2"/><rect x="30" y="24" width="11" height="8" rx="2" fill="none" stroke="#54464a" stroke-width="2"/><path d="M26 28h4m-8 10q6 6 12 0" fill="none" stroke="#54464a" stroke-width="2" stroke-linecap="round"/></svg>';const box=document.createElement('div'),title=document.createElement('strong'),line=document.createElement('p');title.textContent='조다현 · 규칙 안내원';line.textContent=text;box.append(title,line);panel.append(box);return panel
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
  main.append(navigation,guide(name+' · '+rules),paragraph(r.note,'bc-message'))
  if(r.finished){
   main.append(paragraph(r.mode==='blackjack'?r.results?.map((v,i)=>(i+1)+'번 '+v).join(' · ')??'결산':r.winner===null?'무승부':(r.winner+1)+'번 플레이어 승리!','bc-message'))
   for(const i of [0,1]){
    const suffix=r.mode==='poker'?' · '+pokerLabel(r.hands[i]!):r.mode==='blackjack'?' · '+blackjackValue(r.hands[i]!)+'점':''
    main.append(block((i+1)+'번'+suffix,cards(r.hands[i]!)))
   }
   if(r.mode==='blackjack')main.append(block('딜러 · '+blackjackValue(r.dealer)+'점',cards(r.dealer)))
   return
  }
  main.append(paragraph('1번 '+r.hands[0].length+'장 · 2번 '+r.hands[1].length+'장 · 덱 '+r.stock.length+'장'))
  if(r.mode==='one'||r.mode==='hula'){
   main.append(block(r.mode==='one'?'현재 카드 / 문양 '+suitText(r.suit)+(r.penalty?' · 공격 '+r.penalty+'장':''):'버린 카드',cards(r.discard.slice(-1))))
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
  r.hands[r.turn]!.forEach((c,i)=>hand.append(cardButton(c,i,selected.has(i),()=>{
   if(r.mode==='one'||r.mode==='blackjack'){selected.clear();selected.add(i)}
   else if(selected.has(i))selected.delete(i)
   else selected.add(i)
   render()
  })))
  main.append(block((r.turn+1)+'번 내 카드'+(r.mode==='blackjack'?' · '+blackjackValue(r.hands[r.turn]!)+'점':r.mode==='poker'?' · '+pokerLabel(r.hands[r.turn]!):''),hand))
  const actions=document.createElement('div');actions.className='bc-actions'
  const picks=[...selected].map(i=>r.hands[r.turn]![i]!)
  const command=(label:string,value:Command,disabled=false)=>button(actions,label,()=>run(value),value,disabled)
  if(r.mode==='one'){
   const choose=document.createElement('select');choose.setAttribute('aria-label','7 또는 조커 문양 정하기')
   for(const key of ['S','H','D','C'] as const){const o=document.createElement('option');o.value=key;o.textContent=suitText(key);choose.append(o)}
   choose.value=suit;choose.onchange=()=>{suit=choose.value as Suit};actions.append(choose)
   command(r.declared?'원카드 선언 완료':'원카드!','declare',r.declared||r.hands[r.turn]!.length!==2)
   command('카드 내기','play',picks.length!==1||!canPlay(r,picks[0]!));command(r.penalty?r.penalty+'장 뽑기':'한 장 뽑기','draw')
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
