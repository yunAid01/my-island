import {onlineModes,onlineNames,onlineSeats,type OnlineView,type OnlineCommand,type OnlineMode} from '../../../world/cards/rooms/online-cards.ts';import {lookOf} from '../../../world/hair.ts'
import {blackjackValue,cardText,cardRank,pokerLabel,suitText,validMeld,type Card,type Suit} from '../../../world/cards/rules/standard-cards.ts'
import type {CardGesture} from '../../../world/cards/deck/card-gesture.ts'
import type {Pose} from '../../../world/pair.ts'
import {cardLabel} from '../../../world/cards/rules/fair-cards.ts'
import {hwatu,scoreGostop} from '../../../world/cards/rules/gostop.ts'
import {worldNames as mailNames} from '../../island-storage.ts';import {memberFetch} from '../../session-over.ts'
import {flowerName} from './gostop-room.ts'
import {faceId} from '../art/card-atlas.ts'
import {roomFor} from '../table/card-layout.ts'
import {cardTable3d,type CardTable3d,type HandLook,type TableSeat} from '../table/card-table.ts'
import {flowerScene,jokerFace,jokerScene,rankSuit,standardScene,type Scene} from '../table/card-scenes.ts'
import {tableFrame,tableRoomCss,type RoomFrame} from './card-room-style.ts'

const rules:Record<OnlineMode,string>={one:'같은 무늬나 숫자를 내요. 같은 숫자는 함께 낼 수 있어요. 7·조커는 문양 변경, 공격 카드는 이어 받기!',hula:'한 장 뽑고 같은 숫자 또는 연속 숫자 3장 이상을 등록하고 버려요.',doubt:'숫자를 주장하며 1~4장을 뒤집어 내요. 상대는 믿거나 다우트할 수 있어요.',poker:'5장 중 최대 3장 교환 후 족보를 비교해요. 내기 없이 승패만!',blackjack:'21을 넘지 않고 딜러보다 높은 점수를 만들어 보세요.',joker:'상대가 가진 뒷면 카드 중 하나를 뽑아요. 짝을 버리고 손패를 먼저 비우면 승리!',matgo:'2인 화투. 같은 달을 모으고 7점부터 고·스톱.',gostop:'3인 화투. 같은 달을 모으고 3점부터 고·스톱.'}
const style=`#onlineCardRoom{width:min(820px,calc(100vw - 20px));max-height:90dvh;box-sizing:border-box;overflow:auto;border:4px solid #b18255;border-radius:24px;padding:clamp(10px,2vw,22px);background:#fff4da;color:#285347;box-shadow:0 12px 40px #16382f88;font:inherit}#onlineCardRoom[open]{display:flex;flex-direction:column;overflow:hidden}#onlineCardRoom main{min-height:0;overflow:auto;overscroll-behavior:contain;padding:0 1px 3px}#onlineCardRoom .oc-footer{position:static;display:block;width:100%;max-width:none;flex-shrink:0}#onlineCardRoom .oc-footer:empty{display:none}#onlineCardRoom::backdrop{background:#17382eaa}#onlineCardRoom header{position:static;flex-shrink:0;display:flex;gap:8px;align-items:center;justify-content:space-between;background:transparent;box-shadow:none;padding:0 0 4px}#onlineCardRoom h2,#onlineCardRoom h3,#onlineCardRoom p{margin:4px 0 9px}#onlineCardRoom button,#onlineCardRoom select{min-height:44px;border:2px solid #7cb39b;border-radius:12px;background:#357c6a;color:#fff7e3;font:inherit;font-weight:700;padding:8px 12px;cursor:pointer}#onlineCardRoom button:disabled{opacity:.5;cursor:default}#onlineCardRoom button:focus-visible{outline:3px solid #eec04b;outline-offset:2px}#onlineCardRoom .oc-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(132px,1fr));gap:8px;margin:10px 0}#onlineCardRoom .oc-seats{display:flex;flex-wrap:wrap;gap:6px;margin:12px 0}#onlineCardRoom .oc-seat{flex:1;min-width:92px;padding:8px;background:#f0dfb9;border:2px solid #dbc697;border-radius:12px;font-size:13px}#onlineCardRoom .oc-seat.current{border-color:#c18c39;background:#ffedb7;box-shadow:0 2px #e9bc69}#onlineCardRoom .oc-felt{background:radial-gradient(ellipse at top,#409879,#185d4c);box-shadow:inset 0 5px 18px #16463799,0 4px #8c633f;border:6px solid #b28357;border-radius:20px;color:#fff4dd;padding:12px;margin:10px 0}#onlineCardRoom .oc-hand{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin:9px 0}#onlineCardRoom .oc-card,#onlineCardRoom .gs-card{position:relative;box-sizing:border-box;display:grid;grid-template-rows:16px 1fr 14px;align-items:center;justify-items:center;width:64px;height:92px;min-height:92px;padding:4px;border:2px solid #d4b584;border-radius:9px;background:linear-gradient(165deg,#fffdf4,#f1e5c9);color:var(--tone,#365f65);font:bold 12px/1.1 system-ui;box-shadow:0 3px #aa936c,0 5px 8px #1a403b55}#onlineCardRoom .oc-card b,#onlineCardRoom .oc-card small{font-size:inherit;color:inherit}#onlineCardRoom .oc-card svg,#onlineCardRoom .gs-card svg{width:100%;max-height:54px;height:100%}#onlineCardRoom .gs-card i{display:none}#onlineCardRoom .oc-card.selected{transform:translateY(-7px);box-shadow:0 0 0 3px #f4cd62,0 8px 12px #143a3155}#onlineCardRoom .oc-card.oc-back{background:#397b69;border-color:#f2d39a;color:#fff4dc}#onlineCardRoom .oc-back svg{background:#fff4dc;border-radius:50%}#onlineCardRoom .oc-actions{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0}#onlineCardRoom .oc-message{background:#f0dfba;padding:8px;border-radius:10px;font-weight:700}#onlineCardRoom .oc-error{min-height:1.4em;color:#a14b36;font-size:13px}#onlineCardRoom .oc-guide{display:flex;align-items:center;gap:8px;padding:10px;background:#e8efdb;border-radius:13px;line-height:1.5;font-size:13px}#onlineCardRoom .oc-guide svg{width:32px;height:32px;flex:none}#onlineCardRoom .oc-guide summary{display:flex;align-items:center;gap:7px;cursor:pointer;font-weight:800}#onlineCardRoom .oc-error[data-ok=true]{color:#2f7862}#onlineCardRoom .oc-actionbar{background:#fff4da;border-radius:13px;border:2px solid #dac7a1;padding:6px;margin:6px 0 0;box-shadow:0 -3px 10px #1b4e3e25}#onlineCardRoom .oc-public .oc-hand{justify-content:center}#onlineCardRoom .oc-public h3{text-align:center}#onlineCardRoom .oc-one{display:grid;grid-template-columns:125px minmax(0,1fr);gap:5px 10px;align-items:start}#onlineCardRoom .oc-one>.oc-round-note{grid-column:1/-1}#onlineCardRoom .oc-one>.oc-public{grid-column:1;grid-row:2}#onlineCardRoom .oc-one>.oc-suit{grid-column:1;grid-row:3;margin:0;text-align:center}#onlineCardRoom .oc-one>.oc-own{grid-column:2;grid-row:2/span 2}#onlineCardRoom .oc-one h3{font-size:14px}#onlineCardRoom .oc-one .oc-hand{margin:5px 0;gap:4px}@media(max-width:440px){#onlineCardRoom .oc-one{grid-template-columns:66px minmax(0,1fr);gap:4px 6px;padding:8px}#onlineCardRoom .oc-one .oc-card{width:44px;height:68px;min-height:68px}} @media(max-width:440px){#onlineCardRoom .oc-card,#onlineCardRoom .gs-card{width:49px;height:76px;min-height:76px;font-size:11px}#onlineCardRoom .oc-actions button{flex:1}#onlineCardRoom .oc-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}`
type Reply=OnlineView&{changed:boolean,error:string}
type Move=Extract<OnlineCommand,{op:'move'}>['command']
const empty:OnlineView={room:null,offers:[]}
export function onlineCardRoom(token:string,role:number){
 const dialog=document.createElement('dialog');dialog.id='onlineCardRoom';dialog.setAttribute('aria-labelledby','ocTitle')
 dialog.innerHTML='<style>'+style+tableRoomCss('onlineCardRoom')+'#onlineCardRoom.at-table>:is(header,main,.oc-footer){display:none}#onlineCardRoom.at-table>.oc-error{position:absolute;z-index:5;left:50%;top:78px;transform:translateX(-50%);margin:0;padding:6px 14px;border-radius:15px;background:#fffaeaf4;box-shadow:0 5px 14px #20100b3d;font-size:13px}#onlineCardRoom.at-table>.oc-error:is([data-ok=true],:empty){display:none}</style><header><h2 id="ocTitle">복슬이 온라인 카드방</h2><button type="button" data-close>닫기</button></header><p class="oc-error" role="status"></p><main></main>'
 document.body.append(dialog)
 const main=dialog.querySelector('main')!,status=dialog.querySelector<HTMLParagraphElement>('.oc-error')!
 let state:OnlineView=empty,stamp='',busy=false,ready=false,timer=0,selected=new Set<number>(),suit:Suit='S',stopped=false,waiting:OnlineCommand|undefined
 let frame:RoomFrame|undefined,table:CardTable3d|undefined,look:HandLook={order:[],lift:[],mix:0},peers:readonly Pose[]=[],seen='',trail:string[]=[],owners:number[]=[],previous:number[]=[]
 function button(parent:Element,text:string,fn:()=>void,key?:string,disabled=false){
  const b=document.createElement('button');b.type='button';b.textContent=text;b.onclick=fn;b.disabled=disabled
  if(key)b.dataset.oc=key;parent.append(b);return b
 }
 function p(text:string,cl=''){const n=document.createElement('p');n.className=cl;n.textContent=text;return n}
 function schedule(){clearTimeout(timer);if(dialog.open&&!stopped)timer=window.setTimeout(()=>{if(document.hidden)schedule();else void request({op:'read'})},state.room?2500:4000)}
 async function request(command:OnlineCommand){
  // A tap during a background refresh waits its turn instead of being lost.
  if(busy){if(command.op!=='read')waiting=command;return}
  busy=true;clearTimeout(timer)
  if(command.op!=='read'){main.inert=true;status.dataset.ok='false';status.textContent='처리 중…'}
  try{
   const r=await memberFetch(token,'/api/cards',{method:'POST',cache:'no-store',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify(command),signal:AbortSignal.timeout(8500)})
   if(r.status===401){stopped=true;throw Error('입장 세션이 끝났어요. 게임에 다시 입장해 주세요.')}
   if(!r.ok)throw Error('카드방 서버 연결이 잠시 끊겼어요. 자동으로 다시 연결해요.')
   const v=await r.json() as Reply;ready=true
   const next=JSON.stringify([v.room?.id,v.room?.rev,v.offers])
   if(next!==stamp){
    // Keep raised cards raised while only the other side has moved.
    const before=state.room?.game,after=v.room?.game,same=!!before&&!!after&&state.room?.id===v.room?.id&&JSON.stringify(before.hand)===JSON.stringify(after.hand)
    if(!same)selected.clear()
    stamp=next;state={room:v.room,offers:v.offers};render()
   }
   status.dataset.ok=String(!v.error);status.textContent=v.error||(v.room?'온라인 연결됨 · 각자의 손패만 표시해요.':'온라인 연결됨 · 친구 방을 찾을 수 있어요.')
  }catch(e){status.dataset.ok='false';status.textContent=e instanceof Error?e.message:'카드방 연결을 확인하는 중이에요.'}
  finally{
   busy=false;main.inert=false
   const next=waiting;waiting=undefined
   if(next&&!stopped)void request(next);else schedule()
  }
 }
 const send=(c:OnlineCommand)=>{void request(c)}
 function lobby(){
  main.replaceChildren()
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
  const title=document.createElement('h3');title.textContent=onlineNames[r.mode]+' · '+r.members.length+'/'+onlineSeats(r.mode)+'명';main.append(title,p(rules[r.mode]))
  const seats=document.createElement('div');seats.className='oc-seats'
  for(const member of r.members){const b=document.createElement('div');b.className='oc-seat';b.textContent=mailNames[member]+(member===role?' · 나':'')+' · 준비';seats.append(b)}
  const nav=document.createElement('div');nav.className='oc-actions'
  button(nav,'방 나가기',()=>send({op:'leave',id:r.id}),'leave')
  main.append(seats,p(r.host===role?'친구가 같은 온라인 카드방에서 참가하면 시작할 수 있어요.':'방장이 시작할 때까지 기다려요.','oc-message'))
  if(r.host===role)button(nav,'게임 시작',()=>send({op:'start',id:r.id,rev:r.rev}),'start',r.members.length!==onlineSeats(r.mode))
  main.append(nav)
 }
 function clearTable(){table?.stop();frame?.remove();table=undefined;frame=undefined;trail=[];previous=[];seen='';look={order:[],lift:[],mix:0}}
 function leaveTable(){
  const r=state.room;if(!r)return
  const go=()=>send({op:'leave',id:r.id})
  if(!r.game||r.game.finished)return go()
  frame!.ask('카드방을 나갈까요?','나가면 진행 중인 판이 모두 끝나요. 창만 닫으면 나중에 이어서 할 수 있어요.',[['방 종료하기',go,'tr-leave'],['창만 닫기',close],['계속하기',()=>{}]])
 }
 const gesture=(member:number)=>{const t=peers.find(p=>p.role===member)?.table;return t&&'cards'in t&&t.cards===state.room?.id?t:undefined}
 const player=(i:number)=>mailNames[state.room!.members[i]!]??'친구'
 function render(){
  const r=state.room,g=r?.game
  if(!r||!g){clearTable();return lobby()}
  if(!frame){
   main.replaceChildren()
   frame=tableFrame(dialog,{rules:()=>[onlineNames[state.room!.mode],rules[state.room!.mode]],exit:leaveTable,mix:()=>table?.shuffle(),sort:()=>table?.sort((a,b)=>/^h\d/.test(a)?Number(a.slice(1))-Number(b.slice(1)):state.room?.mode==='hula'?rankSuit(a)-rankSuit(b):suitOrder(a)-suitOrder(b))})
   frame.stage.parentElement!.querySelector<HTMLElement>('[data-tr=exit]')!.dataset.oc='leave'
   table=cardTable3d(frame.stage,l=>{look=l})
  }
  const mine=g.turn===r.seat&&!g.finished,room=roomFor(innerWidth/innerHeight)
  const others=r.members.map((_,i)=>i).filter(i=>i!==r.seat).sort((a,b)=>(a-r.seat+r.members.length)%r.members.length-(b-r.seat+r.members.length)%r.members.length)
  const seen=others.map(i=>gesture(r.members[i]!)),fresh=seen.map(t=>t?.rev===r.rev?t:undefined)
  const act=(command:Move,selection:number[]=[...selected])=>send({op:'move',id:r.id,rev:r.rev,command,selection,suit})
  const toggle=(i:number)=>{if(!selected.delete(i))selected.add(i);render()}
  const bar=frame.actions;bar.replaceChildren()
  const command=(name:string,c:Move,selection:number[]=[...selected],disabled=false,quiet=false)=>{const b=button(bar,name,()=>act(c,selection),c,!mine||disabled);if(quiet)b.className='tr-quiet'}
  let note='',scene:Scene={cards:[],stacks:[]}
  if(g.kind==='standard'){
   const top=g.discardTop?faceId(g.discardTop):''
   if(top&&trail.at(-1)!==top)trail=[...trail.filter(f=>f!==top),top].slice(-9)
   const drawing=g.mode==='one'||g.mode==='hula'&&!g.drawn
   scene=standardScene(g,r.seat,others,room,{picked:selected,order:[...selected],trail,label:cardText,
    ...(mine&&drawing?{draw:()=>act('draw',[])}:{}),...(mine&&g.mode!=='blackjack'?{pick:toggle}:{}),
    ...(mine&&(g.mode==='one'||g.mode==='hula'||g.mode==='doubt')?{toss:(i:number)=>{const set=selected.has(i)?[...selected]:[i],c=g.mode==='hula'?'discard':'play';if(g.mode==='hula'&&(!g.drawn||set.length!==1)||g.mode==='doubt'&&(g.last||set.length>4)){status.dataset.ok='false';status.textContent='지금은 이 카드를 낼 수 없어요.';return}act(c,set)}}:{})})
   const picks=[...selected].map(i=>g.hand[i]!).filter(Boolean)
   note=g.finished?g.revealedHands?.map((h,i)=>player(i)+' '+(g.mode==='poker'?pokerLabel(h):g.mode==='blackjack'?blackjackValue(h)+'점 '+(g.results?.[i]??''):h.length+'장')).join(' · ')??'':
    g.mode==='one'?g.note+' · 문양 '+suitText(g.suit)+(g.penalty?' · 공격 '+g.penalty+'장':''):
    g.mode==='doubt'?g.last?'상대 주장: '+cardRank({rank:g.last.claim,suit:'S'})+' '+g.last.count+'장':'이번에 낼 숫자는 '+cardRank({rank:g.claim,suit:'S'}):
    g.mode==='blackjack'?'내 카드 '+blackjackValue(g.hand)+'점':g.mode==='poker'?'내 족보: '+pokerLabel(g.hand):g.note
   if(g.mode==='one'){
    if(picks.some(c=>c.rank===7||c.suit==='J')){const choose=document.createElement('select');choose.setAttribute('aria-label','바꿀 문양');for(const key of ['S','H','D','C'] as const){const o=document.createElement('option');o.value=key;o.textContent=suitText(key)+' 로 바꾸기';choose.append(o)}choose.value=suit;choose.onchange=()=>{suit=choose.value as Suit;render()};choose.disabled=!mine;bar.append(choose)}
    const first=picks[0],legal=first&&(g.penalty?first.suit==='J'||first.rank===1||first.rank===2:first.suit==='J'||first.rank===7||first.suit===g.suit||first.rank===g.discardTop?.rank)
    if(g.hand.length===2)command('원카드!','declare',[],g.declared,true)
    command(picks.length>1?picks.length+'장 내기':'카드 내기','play',[...selected],!legal||picks.length>1&&!picks.every(c=>c.suit!=='J'&&c.rank===first?.rank));command(g.penalty?g.penalty+'장 뽑기':'한 장 뽑기','draw',[],false,true)
   }else if(g.mode==='hula'){command('한 장 뽑기','draw',[],g.drawn,true);command('등록','meld',[...selected],!g.drawn||!validMeld(picks));command('한 장 버리기','discard',[...selected],!g.drawn||picks.length!==1)}
   else if(g.mode==='doubt'){if(g.last){command('믿기','accept',[],false,true);command('다우트!','challenge',[])}else command(picks.length?picks.length+'장 뒤집어 내기':'뒤집어 내기','play',[...selected],picks.length<1||picks.length>4)}
   else if(g.mode==='poker')command(picks.length?picks.length+'장 바꾸기':'그대로 확정','swap',[...selected],picks.length>3)
   else{command('한 장 더','hit',[]);command('그만','stand',[],false,true)}
  }else if(g.kind==='joker'){
   scene=jokerScene(g,r.seat,others,room,{label:cardLabel,picked:selected,tease:toggle,orders:fresh.map(t=>t?.order),...(mine?{take:(i:number)=>act('draw',[i])}:{})})
   note='짝 '+g.pairs[r.seat]+'개 · '+(mine?'상대 카드 한 장을 골라요.':'카드를 들거나 섞어서 헷갈리게 해 봐요.')
  }else{
   const legal=g.legal.flatMap(a=>'card'in a?[a.card]:[])
   scene=flowerScene(g,r.seat,others,room,{label:flowerName,legal,...(mine&&g.phase==='play'?{play:(id:number)=>act('play',[id])}:{}),...(mine&&g.phase==='match'?{match:(id:number)=>act('match',[id])}:{})})
   note=g.message+' · 내 '+scoreGostop(g.captured[r.seat]!).total+'점'
   if(g.phase==='decision'){command('고!','go',[]);command('스톱!','stop',[],false,true)}
  }
  // A finished round leaves one thing to do: pick the next game.
  if(g.finished){bar.replaceChildren();button(bar,'새 게임 고르기',()=>send({op:'leave',id:r.id}))}
  const seats:TableSeat[]=others.map((i,k)=>{
   const member=r.members[i]!,peer=peers.find(p=>p.role===member),t=fresh[k]
   return {who:{kind:'player',role:member},name:player(i),note:g.handCounts[i]+'장'+(g.kind==='hwatu'?' · '+scoreGostop(g.captured[i]!).total+'점'+(g.go[i]?' · 고 '+g.go[i]:''):g.kind==='joker'?' · 짝 '+g.pairs[i]+'개':''),active:!g.finished&&g.turn===i,
    lift:t?.lift??[],mix:seenMix(k,t?.mix??seen[k]?.mix),offer:g.kind==='joker'&&mine,...(peer?{clothes:{avatar:lookOf(peer),wearing:peer.wearing,hat:peer.hat}}:{})}
  })
  if(g.kind==='standard'&&g.mode==='blackjack')seats.push({who:{kind:'host'},name:'조다현',note:'딜러'+(g.finished?' · '+blackjackValue(g.dealer)+'점':''),active:false,empty:true})
  frame.say(g.finished?(g.winner===null?'무승부!':g.winner===r.seat?'내가 이겼어요!':player(g.winner)+' 승리!'):mine?'내 차례예요!':player(g.turn)+' 차례예요',note,mine)
  // The same facts in reading order for screen readers.
  const list=r.members.map((m,i)=>{const n=document.createElement('span');n.className='oc-seat'+(!g.finished&&g.turn===i?' current':'');n.textContent=mailNames[m]+(i===r.seat?' · 나':'')+' · '+g.handCounts[i]+'장';return n})
  const message=p(g.finished?(g.winner===null?'무승부!':player(g.winner)+' 승리!'):mine?'내 차례예요!':player(g.turn)+' 차례 · 기다려요.','oc-message')
  frame.extra.replaceChildren(message,...list)
  // A friend with fewer cards than before has just let go of one.
  const gave=others.findIndex(i=>(previous[i]??0)>g.handCounts[i]!)
  previous=g.handCounts.slice()
  table!.show({game:r.id,seats,...scene,...(gave>=0?{from:{seat:gave}}:{})},frame.insets())
  owners=others.map(i=>r.members[i]!)
 }
 const suitOrder=(k:string)=>'SHDCJ'.indexOf(k[0]!)*20+Number(k.slice(1))
 const mixes:number[]=[]
 const seenMix=(k:number,v:number|undefined)=>mixes[k]=v??mixes[k]??0
 const watched=()=>JSON.stringify(owners.map(m=>{const t=gesture(m),p=peers.find(q=>q.role===m);return [t?.lift,t?.mix,t?.order,t?.rev,lookOf(p),p?.wearing,p?.hat]}))
 function close(){clearTimeout(timer);clearTable();dialog.close()}
 dialog.querySelector<HTMLButtonElement>('[data-close]')!.onclick=close
 dialog.oncancel=e=>{e.preventDefault();close()};dialog.onkeydown=e=>e.stopPropagation()
 return {open(){if(!dialog.open){dialog.showModal();stamp='';render();void request({op:'read'})}},close,covering:()=>!!frame,
  // Friends in the park see which places in my fan are raised, never a card.
  tick(next:readonly Pose[]){peers=next;if(!frame)return;const now=watched();if(now!==seen){seen=now;render()}},
  packet():CardGesture|undefined{
   const r=state.room;if(!frame||!r?.game)return
   const hand=r.game.kind==='joker'?r.game.hand.map(jokerFace):[],order=look.order.map(k=>hand.indexOf(k))
   return {cards:r.id,rev:r.rev,lift:look.lift.slice(),mix:look.mix,order:r.game.kind==='joker'&&order.every(i=>i>=0)&&order.length===hand.length?order:[]}
  }}
}
