import {onlineModes,onlineNames,onlineSeats,type OnlineView,type OnlineCommand,type OnlineMode} from '../world/online-cards.ts'
import {blackjackValue,cardText,cardRank,pokerLabel,suitText,validMeld,type Card,type Suit} from '../world/standard-cards.ts'
import {cardLabel} from '../world/fair-cards.ts'
import {scoreGostop} from '../world/gostop.ts'
import {worldNames as mailNames} from './island-storage.ts'
import {boksulCardArt} from './standard-card-board.ts'
import {cardNode} from './gostop-room.ts'

const rules:Record<OnlineMode,string>={one:'같은 무늬나 숫자를 내요. 같은 숫자는 함께 낼 수 있어요. 7·조커는 문양 변경, 공격 카드는 이어 받기!',hula:'한 장 뽑고 같은 숫자 또는 연속 숫자 3장 이상을 등록하고 버려요.',doubt:'숫자를 주장하며 1~4장을 뒤집어 내요. 상대는 믿거나 다우트할 수 있어요.',poker:'5장 중 최대 3장 교환 후 족보를 비교해요. 내기 없이 승패만!',blackjack:'21을 넘지 않고 딜러보다 높은 점수를 만들어 보세요.',joker:'상대가 가진 뒷면 카드 중 하나를 뽑아요. 짝을 버리고 손패를 먼저 비우면 승리!',matgo:'2인 화투. 같은 달을 모으고 7점부터 고·스톱.',gostop:'3인 화투. 같은 달을 모으고 3점부터 고·스톱.'}
const style=`#onlineCardRoom{width:min(820px,calc(100vw - 20px));max-height:90dvh;box-sizing:border-box;overflow:auto;border:4px solid #b18255;border-radius:24px;padding:clamp(10px,2vw,22px);background:#fff4da;color:#285347;box-shadow:0 12px 40px #16382f88;font:inherit}#onlineCardRoom[open]{display:flex;flex-direction:column;overflow:hidden}#onlineCardRoom main{min-height:0;overflow:auto;overscroll-behavior:contain;padding:0 1px 3px}#onlineCardRoom .oc-footer{position:static;display:block;width:100%;max-width:none;flex-shrink:0}#onlineCardRoom .oc-footer:empty{display:none}#onlineCardRoom::backdrop{background:#17382eaa}#onlineCardRoom header{position:static;flex-shrink:0;display:flex;gap:8px;align-items:center;justify-content:space-between;background:transparent;box-shadow:none;padding:0 0 4px}#onlineCardRoom h2,#onlineCardRoom h3,#onlineCardRoom p{margin:4px 0 9px}#onlineCardRoom button,#onlineCardRoom select{min-height:44px;border:2px solid #7cb39b;border-radius:12px;background:#357c6a;color:#fff7e3;font:inherit;font-weight:700;padding:8px 12px;cursor:pointer}#onlineCardRoom button:disabled{opacity:.5;cursor:default}#onlineCardRoom button:focus-visible{outline:3px solid #eec04b;outline-offset:2px}#onlineCardRoom .oc-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(132px,1fr));gap:8px;margin:10px 0}#onlineCardRoom .oc-seats{display:flex;flex-wrap:wrap;gap:6px;margin:12px 0}#onlineCardRoom .oc-seat{flex:1;min-width:92px;padding:8px;background:#f0dfb9;border:2px solid #dbc697;border-radius:12px;font-size:13px}#onlineCardRoom .oc-seat.current{border-color:#c18c39;background:#ffedb7;box-shadow:0 2px #e9bc69}#onlineCardRoom .oc-felt{background:radial-gradient(ellipse at top,#409879,#185d4c);box-shadow:inset 0 5px 18px #16463799,0 4px #8c633f;border:6px solid #b28357;border-radius:20px;color:#fff4dd;padding:12px;margin:10px 0}#onlineCardRoom .oc-hand{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin:9px 0}#onlineCardRoom .oc-card,#onlineCardRoom .gs-card{position:relative;box-sizing:border-box;display:grid;grid-template-rows:16px 1fr 14px;align-items:center;justify-items:center;width:64px;height:92px;min-height:92px;padding:4px;border:2px solid #d4b584;border-radius:9px;background:linear-gradient(165deg,#fffdf4,#f1e5c9);color:var(--tone,#365f65);font:bold 12px/1.1 system-ui;box-shadow:0 3px #aa936c,0 5px 8px #1a403b55}#onlineCardRoom .oc-card b,#onlineCardRoom .oc-card small{font-size:inherit;color:inherit}#onlineCardRoom .oc-card svg,#onlineCardRoom .gs-card svg{width:100%;max-height:54px;height:100%}#onlineCardRoom .gs-card i{display:none}#onlineCardRoom .oc-card.selected{transform:translateY(-7px);box-shadow:0 0 0 3px #f4cd62,0 8px 12px #143a3155}#onlineCardRoom .oc-card.oc-back{background:#397b69;border-color:#f2d39a;color:#fff4dc}#onlineCardRoom .oc-back svg{background:#fff4dc;border-radius:50%}#onlineCardRoom .oc-actions{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0}#onlineCardRoom .oc-message{background:#f0dfba;padding:8px;border-radius:10px;font-weight:700}#onlineCardRoom .oc-error{min-height:1.4em;color:#a14b36;font-size:13px}#onlineCardRoom .oc-guide{display:flex;align-items:center;gap:8px;padding:10px;background:#e8efdb;border-radius:13px;line-height:1.5;font-size:13px}#onlineCardRoom .oc-guide svg{width:32px;height:32px;flex:none}#onlineCardRoom .oc-guide summary{display:flex;align-items:center;gap:7px;cursor:pointer;font-weight:800}#onlineCardRoom .oc-error[data-ok=true]{color:#2f7862}#onlineCardRoom .oc-actionbar{background:#fff4da;border-radius:13px;border:2px solid #dac7a1;padding:6px;margin:6px 0 0;box-shadow:0 -3px 10px #1b4e3e25}#onlineCardRoom .oc-public .oc-hand{justify-content:center}#onlineCardRoom .oc-public h3{text-align:center}#onlineCardRoom .oc-one{display:grid;grid-template-columns:125px minmax(0,1fr);gap:5px 10px;align-items:start}#onlineCardRoom .oc-one>.oc-round-note{grid-column:1/-1}#onlineCardRoom .oc-one>.oc-public{grid-column:1;grid-row:2}#onlineCardRoom .oc-one>.oc-suit{grid-column:1;grid-row:3;margin:0;text-align:center}#onlineCardRoom .oc-one>.oc-own{grid-column:2;grid-row:2/span 2}#onlineCardRoom .oc-one h3{font-size:14px}#onlineCardRoom .oc-one .oc-hand{margin:5px 0;gap:4px}@media(max-width:440px){#onlineCardRoom .oc-one{grid-template-columns:66px minmax(0,1fr);gap:4px 6px;padding:8px}#onlineCardRoom .oc-one .oc-card{width:44px;height:68px;min-height:68px}} @media(max-width:440px){#onlineCardRoom .oc-card,#onlineCardRoom .gs-card{width:49px;height:76px;min-height:76px;font-size:11px}#onlineCardRoom .oc-actions button{flex:1}#onlineCardRoom .oc-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}`
type Reply=OnlineView&{changed:boolean,error:string}
const empty:OnlineView={room:null,offers:[]}
export function onlineCardRoom(token:string,role:number){
 const dialog=document.createElement('dialog');dialog.id='onlineCardRoom';dialog.setAttribute('aria-labelledby','ocTitle')
 dialog.innerHTML='<style>'+style+'</style><header><h2 id="ocTitle">복슬이 온라인 카드방</h2><button type="button" data-close>닫기</button></header><p class="oc-error" role="status"></p><main></main><div class="oc-footer"></div>'
 document.body.append(dialog)
 const main=dialog.querySelector('main')!,footer=dialog.querySelector<HTMLElement>('.oc-footer')!,status=dialog.querySelector<HTMLParagraphElement>('.oc-error')!
 let state:OnlineView=empty,stamp='',busy=false,ready=false,timer=0,selected=new Set<number>(),suit:Suit='S',stopped=false
 function button(parent:Element,text:string,fn:()=>void,key?:string,disabled=false){
  const b=document.createElement('button');b.type='button';b.textContent=text;b.onclick=fn;b.disabled=disabled
  if(key)b.dataset.oc=key;parent.append(b);return b
 }
 function p(text:string,cl=''){const n=document.createElement('p');n.className=cl;n.textContent=text;return n}
 function block(title:string,cls='oc-hand'){const wrap=document.createElement('section');const h=document.createElement('h3');h.textContent=title;const row=document.createElement('div');row.className=cls;wrap.append(h,row);return {wrap,row}}
 function card(c:Card|undefined,index:number,click?:()=>void,label?:string){
  const n=document.createElement(click?'button':'span');n.className='oc-card'+(!c&&!label?' oc-back':'')+(selected.has(index)&&click?' selected':'')
  if(c)n.style.setProperty('--tone',c.suit==='H'||c.suit==='D'?'#b24d59':c.suit==='J'?'#8066a5':'#365f65')
  n.dataset.index=String(index);n.setAttribute('aria-label',label??(c?cardText(c):'뒤집힌 카드 '+(index+1)))
  const top=document.createElement('b');top.textContent=label??(c?cardRank(c)+' '+suitText(c.suit):'복슬이')
  const art=document.createElement('span');art.innerHTML=boksulCardArt(c);const bottom=document.createElement('small');bottom.textContent=c?suitText(c.suit):'✦'
  n.append(top,art,bottom);if(n instanceof HTMLButtonElement){n.type='button';n.onclick=click!;n.setAttribute('aria-pressed',String(selected.has(index)))}return n
 }
 function toggle(i:number){if(selected.has(i))selected.delete(i);else selected.add(i);render()}
 function schedule(){clearTimeout(timer);if(dialog.open&&!stopped)timer=window.setTimeout(()=>{if(document.hidden)schedule();else void request({op:'read'})},state.room?2500:4000)}
 async function request(command:OnlineCommand){
  if(busy)return
  busy=true;clearTimeout(timer);main.inert=footer.inert=true
  if(command.op!=='read'){status.dataset.ok='false';status.textContent='처리 중…'}
  try{
   const r=await fetch('/api/cards',{method:'POST',cache:'no-store',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify(command),signal:AbortSignal.timeout(8500)})
   if(r.status===401){stopped=true;throw Error('입장 세션이 끝났어요. 게임에 다시 입장해 주세요.')}
   if(!r.ok)throw Error('카드방 서버 연결이 잠시 끊겼어요. 자동으로 다시 연결해요.')
   const v=await r.json() as Reply;ready=true
   const next=JSON.stringify([v.room?.id,v.room?.rev,v.offers])
   if(next!==stamp){selected.clear();stamp=next;state={room:v.room,offers:v.offers};render()}
   status.dataset.ok=String(!v.error);status.textContent=v.error||(v.room?'온라인 연결됨 · 각자의 손패만 표시해요.':'온라인 연결됨 · 친구 방을 찾을 수 있어요.')
  }catch(e){status.dataset.ok='false';status.textContent=e instanceof Error?e.message:'카드방 연결을 확인하는 중이에요.'}
  finally{busy=false;main.inert=footer.inert=false;schedule()}
 }
 const send=(c:OnlineCommand)=>{void request(c)}
 function render(){
  main.replaceChildren();footer.replaceChildren()
  if(!ready){main.append(p('친구들의 카드방을 찾는 중…'));return}
  const r=state.room
  if(!r){
   main.append(p('각자의 기기에서 같은 카드방을 열고 친구의 방에 들어가요. 돈이나 마일리지 내기는 없어요.','oc-message'))
   const grid=document.createElement('div');grid.className='oc-grid'
   for(const mode of onlineModes)button(grid,onlineNames[mode]+' · '+onlineSeats(mode)+'인 방 만들기',()=>send({op:'create',mode}),mode)
   main.append(grid,p('친구가 만든 방'))
   if(!state.offers.length)main.append(p('기다리는 친구 방이 아직 없어요.'))
   for(const offer of state.offers)button(main,mailNames[offer.host]+'의 '+onlineNames[offer.mode]+' ('+offer.members.length+'/'+onlineSeats(offer.mode)+') 참가',()=>send({op:'join',id:offer.id}),'join-'+offer.host)
   return
  }
  const title=document.createElement('h3');title.textContent=onlineNames[r.mode]+' · '+r.members.length+'/'+onlineSeats(r.mode)+'명';main.append(title)
  const guide=document.createElement('details');guide.className='oc-guide';const summary=document.createElement('summary');summary.innerHTML=boksulCardArt()+'조다현 · 규칙 보기';guide.append(summary,p(rules[r.mode]));main.append(guide)
  const player=(i:number)=>mailNames[r.members[i]!]??'친구'
  const seats=document.createElement('div');seats.className='oc-seats'
  for(const [i,member] of r.members.entries()){
   const b=document.createElement('div');b.className='oc-seat'+(r.game&&!r.game.finished&&r.game.turn===i?' current':'')
   b.textContent=mailNames[member]+(member===role?' · 나':'')+(r.game?' · '+r.game.handCounts[i]+'장':' · 준비')
   seats.append(b)
  }
  main.append(seats)
  const nav=document.createElement('div');nav.className='oc-actions'
  button(nav,r.game&&!r.game.finished?'방 종료 · 모두 나가기':'방 나가기',()=>{if(!r.game||r.game.finished||confirm('진행 중인 판이 모두 종료돼요. 나갈까요?'))send({op:'leave',id:r.id})},'leave')
  if(!r.game){
   main.append(p(r.host===role?'친구가 같은 온라인 카드방에서 참가하면 시작할 수 있어요.':'방장이 시작할 때까지 기다려요.','oc-message'))
   if(r.host===role)button(nav,'게임 시작',()=>send({op:'start',id:r.id,rev:r.rev}),'start',r.members.length!==onlineSeats(r.mode))
   main.append(nav);return
  }
  const g=r.game,mine=g.turn===r.seat&&!g.finished
  main.append(p(g.finished?(g.winner===null?'무승부!':player(g.winner)+' 승리!'):mine?'내 차례예요!':player(g.turn)+' 차례 · 기다려요.','oc-message'))
  const felt=document.createElement('div');felt.className='oc-felt';main.append(felt)
  const actions=document.createElement('div');actions.className='oc-actions oc-actionbar'
  const command=(name:string,c:Extract<OnlineCommand,{op:'move'}>['command'],selection:number[]=[...selected],disabled=false)=>button(actions,name,()=>send({op:'move',id:r.id,rev:r.rev,command:c,selection,suit}),c,!mine||disabled)
  if(g.kind==='standard'){
   if(g.mode==='one'&&!g.finished)felt.classList.add('oc-one')
   felt.append(p(g.note+' · 덱 '+g.stockCount+'장','oc-round-note'))
   if(g.discardTop){const {wrap,row}=block('바닥 카드');wrap.className='oc-public';row.append(card(g.discardTop,-1));felt.append(wrap)}
   if(g.mode==='one')felt.append(p('문양 '+suitText(g.suit)+(g.penalty?' · 공격 '+g.penalty+'장':''),'oc-suit'))
   if(g.mode==='doubt')felt.append(p('숨은 카드 '+g.pileCount+'장 · 다음 숫자 '+g.claim+(g.last?' · 상대 주장 '+g.last.claim+' '+g.last.count+'장':'')))
   if(g.mode==='hula')for(const [i,sets] of g.melds.entries())for(const set of sets)felt.append(p(player(i)+' 등록: '+set.map(cardText).join(' ')))
   if(g.mode==='blackjack'){const {wrap,row}=block('딜러');g.dealer.forEach((c,i)=>row.append(card(c,i)));if(!g.finished)row.append(card(undefined,-1));felt.append(wrap)}
   const {wrap,row}=block('내 카드'+(g.mode==='blackjack'?' · '+blackjackValue(g.hand)+'점':g.mode==='poker'?' · '+pokerLabel(g.hand):''));wrap.className='oc-own';g.hand.forEach((c,i)=>row.append(card(c,i,mine?()=>toggle(i):undefined)));felt.append(wrap)
   if(g.finished&&g.revealedHands)g.revealedHands.forEach((h,i)=>{const {wrap,row}=block(player(i)+(g.results?.[i]?' · '+g.results[i]:''));h.forEach((c,j)=>row.append(card(c,j)));felt.append(wrap)})
   const picks=[...selected].map(i=>g.hand[i]!).filter(Boolean)
   if(g.mode==='one'){
    const choose=document.createElement('select');choose.setAttribute('aria-label','바꿀 문양');for(const key of ['S','H','D','C'] as const){const o=document.createElement('option');o.value=key;o.textContent=suitText(key);choose.append(o)}choose.value=suit;choose.onchange=()=>{suit=choose.value as Suit};choose.disabled=!mine;actions.append(choose)
    const first=picks[0],legal=first&&(g.penalty?first.suit==='J'||first.rank===1||first.rank===2:first.suit==='J'||first.rank===7||first.suit===g.suit||first.rank===g.discardTop?.rank)
    command('원카드 선언','declare',[],g.declared||g.hand.length!==2);command(picks.length>1?picks.length+'장 내기':'카드 내기','play',[...selected],!legal||picks.length>1&&!picks.every(c=>c.suit!=='J'&&c.rank===first?.rank));command(g.penalty?g.penalty+'장 뽑기':'한 장 뽑기','draw',[])
   }else if(g.mode==='hula'){command('한 장 뽑기','draw',[],g.drawn);command('등록','meld',[...selected],!g.drawn||!validMeld(picks));command('한 장 버리기','discard',[...selected],!g.drawn||picks.length!==1)}
   else if(g.mode==='doubt'){if(g.last){command('믿기','accept',[]);command('다우트!','challenge',[])}else command('뒤집어 내기','play',[...selected],picks.length<1||picks.length>4)}
   else if(g.mode==='poker')command(picks.length?'선택 교환':'교환 없이 확정','swap',[...selected],picks.length>3)
   else {command('한 장 더','hit',[]);command('그만','stand',[])}
  }else if(g.kind==='joker'){
   const opposite=1-r.seat,{wrap,row}=block(player(opposite)+'의 뒷면 카드 · 한 장 선택')
   for(let i=0;i<g.handCounts[opposite]!;i++)row.append(card(undefined,i,mine?()=>send({op:'move',id:r.id,rev:r.rev,command:'draw',selection:[i],suit:'S'}):undefined));felt.append(wrap)
   const hand=block('내 카드 · 짝 '+g.pairs[r.seat]+'개');g.hand.forEach((c,i)=>hand.row.append(card(undefined,i,undefined,cardLabel(c))));felt.append(hand.wrap)
  }else{
   felt.append(p(g.message+' · 산패 '+g.stockCount+'장'))
   const legal=g.legal.filter(a=>'card'in a).map(a=>'card'in a?a.card:-1)
   const table=block('바닥패');for(const id of g.table)table.row.append(cardNode(id,mine&&g.phase==='match'&&legal.includes(id)?()=>send({op:'move',id:r.id,rev:r.rev,command:'match',selection:[id],suit:'S'}):undefined));felt.append(table.wrap)
   if(g.pending){const pending=block('맞출 카드');pending.row.append(cardNode(g.pending.card));felt.append(pending.wrap)}
   const hand=block('내 손패');for(const id of g.hand)hand.row.append(cardNode(id,mine&&g.phase==='play'&&legal.includes(id)?()=>send({op:'move',id:r.id,rev:r.rev,command:'play',selection:[id],suit:'S'}):undefined));felt.append(hand.wrap)
   for(const [i,c] of g.captured.entries())felt.append(p(player(i)+' · '+scoreGostop(c).total+'점 / 고 '+g.go[i]+'회'))
   if(g.phase==='decision'){command('고!','go',[]);command('스톱!','stop',[])}
  }
  if(!g.finished&&actions.childElementCount)footer.append(actions)
  main.append(nav)
 }
 function close(){clearTimeout(timer);dialog.close()}
 dialog.querySelector<HTMLButtonElement>('[data-close]')!.onclick=close
 dialog.oncancel=e=>{e.preventDefault();close()};dialog.onkeydown=e=>e.stopPropagation()
 return {open(){if(!dialog.open){dialog.showModal();render();void request({op:'read'})}},close}
}
