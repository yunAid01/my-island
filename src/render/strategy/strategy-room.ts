import type {Pose} from '../../world/talk/pair.ts'
import {lookOf} from '../../world/wardrobe/hair.ts'
import {inCheck,rulesOf} from '../../world/strategy/match.ts'
import {strategySession} from '../../world/strategy/session.ts'
import {extra,from,passing,to,type Side} from '../../world/strategy/types.ts'
import {finale,placeName,sideName,standing,told} from '../../world/strategy/words.ts'
import {tableFrame,type RoomFrame} from '../cards/rooms/card-room-style.ts'
import {worldNames} from '../online/island-storage.ts'
import {kindNames,lessonList,petFor,strategyLobby,type Choice} from './lobby.ts'
import {strategyStage,type StrategyStage} from './stage.ts'
import {strategyStyle} from './style.ts'

const noMarks={go:[],take:[],last:[],hold:-1,danger:-1,cursor:-1}
// Janggi and chess: the sheet where a game is chosen, and the table it is
// played on. Rules and turns live in world/strategy.
export function strategyRoom(role:number|null,now=Date.now){
 const session=strategySession(role,now),dialog=document.createElement('dialog');dialog.id='strategyRoom';dialog.setAttribute('aria-labelledby','stTitle')
 dialog.innerHTML='<style>'+strategyStyle+'</style><header><h2 id="stTitle"><small>꾸버랜드</small>장기와 체스</h2><button type="button" class="oc-shut" data-close aria-label="닫기">×</button></header><p class="oc-error" role="status"></p><main></main>'
 document.body.append(dialog)
 const status=dialog.querySelector<HTMLElement>('.oc-error')!
 const choice:Choice={kind:'janggi',with:'pet',level:0,side:1,mine:0,theirs:0,hangul:false}
 let frame:RoomFrame|undefined,stage:StrategyStage|undefined,peers:readonly Pose[]=[]
 let serial=0,held=-1,cursor=-1,turned=false,above=false,stamp='',said='',seen=0,checked=false
 const lobby=strategyLobby(dialog.querySelector('main')!,choice,role!==null,{
  changed(){stamp=''},start,cancel(){session.leave();render()},
  host(){session.host(choice.kind,choice.side,choice.mine);render()},
  join(o){session.join(o.host,choice.mine);render()}
 })
 function start(){
  if(choice.with==='local')session.local(choice.kind,[choice.mine,choice.theirs]);else session.pet(choice.kind,choice.side,choice.mine,choice.level)
  render()
 }
 function cue(text:string,tone=''){
  dialog.querySelector('.st-cue')?.remove()
  const n=document.createElement('div');n.className='st-cue';n.dataset.tone=tone;n.textContent=text;n.setAttribute('aria-hidden','true');n.onanimationend=()=>n.remove();dialog.querySelector('.tr-room')?.append(n)
 }
 function seat(){
  serial++;held=cursor=-1;turned=above=false;said='';seen=-1;checked=false
  frame=tableFrame(dialog,{rules:()=>[kindNames[session.view().kind],lessonList(session.view().kind)],exit:leave,mix(){},sort(){}})
  dialog.querySelector<HTMLElement>('.tr-hold')!.hidden=true;frame.extra.setAttribute('aria-live','polite')
  stage=strategyStage(frame.stage,{tap,drop:(a,b)=>go(a,b),settled(){stamp='';render()}})
  const el=stage.element;el.tabIndex=0;el.setAttribute('role','application');el.setAttribute('aria-label',kindNames[session.view().kind]+' 판. 방향키로 자리를 고르고 엔터로 집거나 놓아요.');el.onkeydown=keys;el.onblur=()=>{cursor=-1;stamp=''}
 }
 function rise(){stage?.stop();frame?.remove();stage=undefined;frame=undefined;stamp=''}
 const moves=()=>stage?.busy()?[]:session.view().moves
 function tap(i:number){
  const v=session.view(),m=v.match;if(!m||stage!.busy())return
  if(held>=0&&i!==held&&moves().some(s=>from(s)===held&&to(s)===i))return go(held,i)
  held=m.pos.board[i]!*m.pos.turn>0&&v.myTurn&&i!==held?i:-1;stamp='';render()
 }
 function go(a:number,b:number){
  const fits=moves().filter(s=>from(s)===a&&to(s)===b&&!passing(s));if(!fits.length)return
  held=-1;stamp=''
  if(fits.length>1)frame!.ask('폰이 끝까지 갔어요!','무엇으로 바꿀까요?',[[5,'퀸'],[4,'룩'],[3,'비숍'],[2,'나이트']].map(([n,name])=>[name as string,()=>{session.move(fits.find(s=>extra(s)===n)!);render()}]))
  else session.move(fits[0]!)
  render()
 }
 function keys(e:KeyboardEvent){
  const m=session.view().match;if(!m)return
  const r=rulesOf(m.kind),flip=bottom()>0?1:-1,step={ArrowLeft:-1,ArrowRight:1,ArrowUp:-r.width,ArrowDown:r.width}[e.key]
  if(step!==undefined){
   e.preventDefault();const old=cursor<0?m.pos.board.indexOf((m.kind==='chess'?6:7)*bottom()):cursor,next=old+step*flip
   if(cursor<0)cursor=old;else if(next>=0&&next<m.pos.board.length&&(Math.abs(step)>1||Math.floor(next/r.width)===Math.floor(old/r.width)))cursor=next
   frame!.extra.textContent=placeName(m,cursor)+(held>=0&&moves().some(s=>from(s)===held&&to(s)===cursor)?', 갈 수 있어요':'');stamp='';render()
  }else if((e.key==='Enter'||e.key===' ')&&cursor>=0){e.preventDefault();if(!e.repeat)tap(cursor)}
 }
 const bottom=():Side=>{const v=session.view(),s=v.way==='local'?1:v.mine;return (turned?-s:s) as Side}
 function leave(){
  const v=session.view(),out=()=>{session.leave();rise();render()}
  if(!v.match||v.match.end)return out()
  frame!.ask('판을 접을까요?',v.way==='online'?'나가면 기권이 되고 친구가 이겨요.':'지금 판은 여기서 끝나요.',[['나가기',out,'tr-leave'],['계속 두기',()=>{}]])
 }
 function act(label:string,run:()=>void,key:string,k:{quiet?:boolean,off?:boolean}={}){
  const b=document.createElement('button');b.type='button';b.textContent=label;b.disabled=!!k.off;b.dataset.st=key;b.onclick=run;if(k.quiet)b.classList.add('tr-quiet');frame!.actions.append(b)
 }
 function again(){
  const v=session.view();if(v.way==='online'){session.leave();rise();return render()}
  serial++;held=-1;seen=-1;said='';start()
 }
 function table(){
  const v=session.view(),m=v.match!;if(!stage)seat()
  const low=bottom(),step=m.log.at(-1),busy=stage!.busy(),fresh=m.log.length!==seen
  // Say what was just played, in the words of whoever played it.
  if(fresh){
   if(step!==undefined&&m.log.length>seen&&seen>=0)said=name(-m.pos.turn as Side)+': '+told(m,before,step);else if(m.log.length<seen)said='한 수 물렀어요.'
   before=m.pos.board.slice();held=-1
  }
  const mover=step!==undefined&&-m.pos.turn===low?'me':'rival',check=inCheck(m),king=check?m.pos.board.indexOf((m.kind==='chess'?6:7)*m.pos.turn):-1
  const targets=held<0?[]:v.moves.filter(s=>from(s)===held&&!passing(s)).map(to),foe=-low as Side
  // The one whose piece is travelling is the one to watch.
  const theirs=!m.end&&(busy||fresh&&said?mover==='rival':m.pos.turn===foe)
  const peer=peers.find(p=>p.role===v.friend),who=v.way==='pet'?{kind:'pet' as const,pet:petFor[v.level]![0]}:{kind:'player' as const,role:v.way==='online'?v.friend:role===1?0:1}
  stage!.show({id:String(serial),match:m,bottom:low,mover,above,hangul:choice.hangul,insets:frame!.insets(),
   rival:{who,name:v.way==='online'?worldNames[v.friend]!:v.way==='local'?'맞은편':name(foe),note:sideName(m.kind,foe)+(m.end?'':v.away?' · 자리 비움':theirs?busy||fresh&&mover==='rival'?' · 두는 중':v.way==='pet'?' · 생각 중':' · 차례':''),active:theirs,...(peer?{clothes:{avatar:lookOf(peer),wearing:peer.wearing,hat:peer.hat}}:{})},
   marks:{...noMarks,go:targets.filter(i=>!m.pos.board[i]),take:targets.filter(i=>m.pos.board[i]),last:step===undefined||passing(step)?[]:[from(step),to(step)],hold:held,danger:king,cursor}})
  const moving=stage!.busy(),mine=v.way==='local'||m.pos.turn===v.mine,won=m.end?.winner
  if(m.end&&!moving)frame!.say(!won?'비겼어요!':v.way==='local'?name(won)+' 승리!':won===v.mine?'내가 이겼어요!':name(won)+' 승리!',finale(m),won===v.mine)
  // While a piece is on its way nobody else is asked to move yet.
  else if(moving&&step!==undefined)frame!.say(name(-m.pos.turn as Side)==='나'?'내가 두는 중':name(-m.pos.turn as Side)+' 두는 중',said,false)
  else frame!.say(mine?v.way==='local'?name(m.pos.turn)+' 차례예요!':'내 차례예요!':name(m.pos.turn)+' 차례예요',v.away?'친구를 기다리는 중이에요.':(m.pos.quiet===1&&m.kind==='janggi'?'한 번 쉬었어요. 이어서 쉬면 점수로 끝나요.':said)||standing(m),mine)
  frame!.actions.replaceChildren()
  if(m.end){if(!moving){act(v.way==='online'?'새 판 고르기':'한 판 더',again,'again');act(above?'앉아서 보기':'위에서 보기',view,'view',{quiet:true})}}
  else{
   if(m.kind==='janggi')act('한 수 쉬기',()=>{const p=v.moves.find(passing);if(p!==undefined){session.move(p);render()}},'pass',{off:moving||!v.moves.some(passing)})
   if(v.way!=='online')act('무르기',()=>{if(session.back()){held=-1;stamp='';render()}},'back',{quiet:true,off:moving||!m.log.length})
   act(above?'앉아서 보기':'위에서 보기',view,'view',{quiet:true})
   if(v.way==='local')act('돌리기',()=>{turned=!turned;held=-1;stamp='';render()},'turn',{quiet:true,off:moving})
   else act('기권',()=>frame!.ask('기권할까요?','이 판은 '+name(foe)+' 쪽이 이겨요.',[['기권하기',()=>{session.resign();stamp='';render()},'tr-leave'],['계속 두기',()=>{}]]),'resign',{quiet:true})
  }
  // Shout once the piece has landed, so words and board agree.
  if(!moving&&(fresh||busy||seen!==m.log.length||cued!==m.log.length+(m.end?'!':''))&&cued!==m.log.length+(m.end?'!':'')){
   cued=m.log.length+(m.end?'!':'')
   if(m.end)cue(!won?'비겼어요':v.way==='local'||won===v.mine?'승리!':'다음엔 이겨요!',won===v.mine||v.way==='local'?'':'calm')
   else if(check)cue(m.kind==='janggi'?'장군!':'체크!','alarm')
   else if(checked&&m.kind==='janggi')cue('멍군!','calm')
   else if(mine)cue(v.way==='local'?name(m.pos.turn)+' 차례':'내 차례')
   checked=check
  }
  seen=m.log.length
 }
 let before=new Int8Array(),cued=''
 const view=()=>{above=!above;stamp='';render()}
 // Everyone at the table has a name; around one device the sides do.
 function name(s:Side){
  const v=session.view()
  return v.way==='local'?sideName(v.kind,s):s===v.mine?'나':v.way==='online'?worldNames[v.friend]!:petFor[v.level]![1]
 }
 function render(){
  if(!dialog.open)return
  const v=session.view(),m=v.match
  const next=JSON.stringify([v.way,v.waiting,v.offers,v.notice,v.away,v.myTurn,m?.log.length,m?.end,held,cursor,above,turned,serial,innerWidth,innerHeight,v.way==='online'?peers.map(p=>[p.role,p.wearing,p.hat]):0])
  if(next===stamp)return
  stamp=next
  if(m)return table()
  if(stage){rise();stamp=next}
  status.textContent=v.notice;lobby.render(v)
 }
 function close(){session.leave();rise();dialog.close()}
 dialog.querySelector<HTMLButtonElement>('[data-close]')!.onclick=close
 dialog.oncancel=e=>{e.preventDefault();if(stage)leave();else close()};dialog.onkeydown=e=>e.stopPropagation()
 return {
  open(kind?:Choice['kind']){if(kind)choice.kind=kind;if(!dialog.open)dialog.showModal();stamp='';render()},
  tick(next:readonly Pose[]){peers=next;session.tick(next,stage?.busy()?2:6);render()},
  packet:()=>session.packet(),
  // Only for the checks: where a place is on the screen.
  where:(i:number)=>stage?.where(i),busy:()=>!!stage?.busy(),view:()=>session.view()
 }
}
export type StrategyRoomView=ReturnType<typeof strategyRoom>
