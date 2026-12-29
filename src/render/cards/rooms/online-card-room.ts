import type {OnlineCommand,OnlineMode,OnlineView} from '../../../world/cards/rooms/online-cards.ts'
import {onlineNames} from '../../../world/cards/rooms/online-cards.ts'
import type {CardGesture} from '../../../world/cards/deck/card-gesture.ts'
import type {Pose} from '../../../world/pair.ts'
import {jokerFace} from '../table/card-scenes.ts'
import {boksulTarotRoom} from './boksul-tarot-room.ts'
import {cardLobby} from './card-lobby.ts'
import {cardPurse,type IslandPurse} from './card-purse.ts'
import {tableRoomCss} from './card-room-style.ts'
import {localTable,remoteTable,SessionOver,type Transport} from './card-transport.ts'
import {liveTable} from './live-table.ts'
import {lobbyStyle} from './lobby-style.ts'
import type {LiveRoom} from './turn.ts'

const empty:OnlineView={room:null,offers:[]}
// The one card room of the island: alone with the pets, around one device, or
// with friends on their own devices. Rules live in world/, the table in table/.
export function onlineCardRoom({token='',role=null,purse:island}:{token?:string,role?:number|null,purse?:IslandPurse}={}){
 const dialog=document.createElement('dialog');dialog.id='onlineCardRoom';dialog.setAttribute('aria-labelledby','ocTitle')
 dialog.innerHTML='<style>'+tableRoomCss('onlineCardRoom')+lobbyStyle+'</style><header><h2 id="ocTitle"><small>꾸버랜드</small>카드 테이블</h2><span class="oc-purse"></span><button type="button" class="oc-shut" data-close aria-label="닫기">×</button></header><p class="oc-error" role="status"></p><main></main>'
 document.body.append(dialog)
 const main=dialog.querySelector('main')!,status=dialog.querySelector<HTMLElement>('.oc-error')!,coins=dialog.querySelector<HTMLElement>('.oc-purse')!
 const purse=cardPurse(role,island),remote=token&&role!==null?remoteTable(token,role):undefined
 let way:Transport|undefined=remote,state:OnlineView=empty,stamp='',busy=false,timer=0,stopped=false,waiting:OnlineCommand|undefined,peers:readonly Pose[]=[],tarot:ReturnType<typeof boksulTarotRoom>|undefined
 let table:ReturnType<typeof liveTable>|undefined,gain=0
 const tell=(text:string,ok=false)=>{status.dataset.ok=String(ok);status.textContent=text}
 const petTurn=(r:OnlineView['room'])=>!!r?.game&&!r.game.finished&&r.game.turn>=r.members.length
 // Pets answer a claim quickly and otherwise take a breath before they move.
 function pause(){
  const r=state.room
  if(way?.local){if(!petTurn(r))return -1;const g=r!.game!;return g.kind==='standard'&&g.mode==='doubt'&&g.last?420:g.kind==='hwatu'?1150:900}
  return petTurn(r)?1200:r?2500:4000
 }
 function schedule(){
  clearTimeout(timer);const wait=pause()
  if(dialog.open&&!stopped&&way&&wait>=0)timer=window.setTimeout(()=>{if(document.hidden)schedule();else void request({op:'read'})},wait)
 }
 async function request(command:OnlineCommand){
  if(!way)return
  // A tap during a background refresh waits its turn instead of being lost.
  if(busy){if(command.op!=='read')waiting=command;return}
  const at=way;busy=true;clearTimeout(timer)
  if(command.op!=='read'&&!at.local){main.inert=true;tell('처리 중…',true)}
  try{
   const v=await at.request(command),next=JSON.stringify([v.room?.id,v.room?.rev,v.room?.seat,v.offers])
   if(at===way&&next!==stamp){
    const before=state.room?.game,after=v.room?.game,same=!!before&&!!after&&state.room?.id===v.room?.id&&JSON.stringify(before.hand)===JSON.stringify(after.hand)&&(before.kind!=='hwatu'||before.turn===after.turn)
    stamp=next;state={room:v.room,offers:v.offers};settle();render(same)
   }
   tell(v.error,!v.error)
  }catch(e){if(e instanceof SessionOver)stopped=true;tell(e instanceof Error?e.message:'카드방 연결을 확인하는 중이에요.')}
  finally{busy=false;main.inert=false;const next=waiting;waiting=undefined;if(next&&!stopped)void request(next);else schedule()}
 }
 function settle(){
  const r=state.room,g=r?.game
  if(r&&g&&r.stake&&!(way?.local&&way.people>1)){if(!g.finished)purse.place(r.id,r.stake);else if(g.miles)gain=purse.settle(r.id,g.miles[r.seat]??0)||gain}
  if(!g)gain=0
  // Rounds that vanished without a result pay the stake back. Only called on an
  // answer from the table: before that, a missing room means nothing.
  if(!g?.finished)purse.recover(id=>id===r?.id||id.startsWith('local-')!==!!way?.local)
 }
 function leave(ask=true){
  const r=state.room;if(!r)return
  const go=()=>{if(r.game&&!r.game.finished)purse.leave(r.id);void request({op:'leave',id:r.id});if(way?.local){way=remote;state=empty;stamp='';render();void request({op:'read'})}}
  if(!ask||!r.game||r.game.finished)return go()
  table!.frame.ask('카드방을 나갈까요?',(way?.local?'지금 판은 여기서 끝나요.':'나가면 진행 중인 판이 모두 끝나요. 창만 닫으면 나중에 이어서 할 수 있어요.')+(r.stake&&purse.open()?' 걸어 둔 '+r.stake+'마일은 돌아오지 않아요.':''),[['나가기',go,'tr-leave'],...(way?.local?[]:[['창만 닫기',close] as [string,()=>void]]),['계속하기',()=>{}]])
 }
 function alone(c:{mode:OnlineMode,seats:number,people:number,stake:0|10|30|50}){
  way=localTable(c.people);stamp='';gain=0;void request({op:'create',mode:c.mode,seats:c.seats,stake:c.people>1?0:c.stake})
 }
 const lobby=cardLobby(main,{purse,online:!!remote,role,acts:{alone,leave:()=>leave(false),
  host:c=>void request({op:'create',mode:c.mode,seats:c.seats,stake:c.stake}),join:id=>void request({op:'join',id}),
  start:()=>void start(),
  tarot(){close();(tarot??=boksulTarotRoom()).open()}}})
 async function start(){
  const r=state.room;if(!r)return
  if(!purse.can(r.stake))return tell('마일리지가 모자라요.')
  await request({op:'start',id:r.id,rev:r.rev})
  // A friend sat down in the same moment: start again with them at the table.
  const now=state.room;if(now&&!now.game&&now.id===r.id&&now.rev!==r.rev)await request({op:'start',id:now.id,rev:now.rev})
 }
 function again(r:LiveRoom){
  const c={mode:r.mode,seats:r.seats,people:way?.people??1,stake:purse.can(r.stake)?r.stake:0 as const}
  if(way?.local)return alone(c)
  void request({op:'leave',id:r.id})
 }
 function render(keep=false){
  const r=state.room
  coins.hidden=!purse.open();coins.textContent='내 마일리지 '+purse.miles().toLocaleString('ko-KR')
  if(!r?.game){table?.stop();table=undefined;lobby.render(state);return}
  table??=liveTable(dialog,{title:()=>onlineNames[state.room!.mode],leave:()=>leave(),again:()=>again(state.room!),tell,move:(command,selection,suit)=>{const now=state.room!;void request({op:'move',id:now.id,rev:now.rev,command,selection:[...selection],suit})}})
  main.replaceChildren();table.show(r as LiveRoom,{local:!!way?.local,people:way?.people??1,peers,keep,gain,stakes:purse.open()})
 }
 function close(){clearTimeout(timer);table?.stop();table=undefined;dialog.close()}
 dialog.querySelector<HTMLButtonElement>('[data-close]')!.onclick=close
 dialog.oncancel=e=>{e.preventDefault();if(table)leave();else close()};dialog.onkeydown=e=>e.stopPropagation()
 return {
  open(mode?:OnlineMode){if(mode)lobby.choose(mode);if(dialog.open)return;dialog.showModal();stamp='';tell('',true);render();if(way)void request({op:'read'})},close,covering:()=>!!table,
  // Friends in the park see which places in my fan are raised, never a card.
  tick(next:readonly Pose[]){peers=next;table?.watch(next)},
  packet():CardGesture|undefined{
   const r=state.room;if(!table||way?.local||!r?.game)return
   const look=table.look(),hand=r.game.kind==='joker'?r.game.hand.map(jokerFace):[],order=look.order.map(k=>hand.indexOf(k))
   return {cards:r.id,rev:r.rev,lift:look.lift.slice(),mix:look.mix,order:r.game.kind==='joker'&&order.every(i=>i>=0)&&order.length===hand.length?order:[]}
  }}
}
export type CardRoomView=ReturnType<typeof onlineCardRoom>
