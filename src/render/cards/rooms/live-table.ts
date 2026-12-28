import {blackjackValue,type Suit} from '../../../world/cards/rules/standard-cards.ts'
import type {Action} from '../../../world/cards/rooms/private-game.ts'
import type {Pose} from '../../../world/pair.ts'
import {lookOf} from '../../../world/hair.ts'
import {roomFor} from '../table/card-layout.ts'
import {rankSuit,suitRank} from '../table/card-scenes.ts'
import {cardTable3d,type HandLook,type TableSeat} from '../table/card-table.ts'
import {tableFrame} from './card-room-style.ts'
import {flowerTurn} from './flower-turn.ts'
import {lesson} from './lesson.ts'
import {byName,whoSits} from './seat-names.ts'
import {gemTurn,jokerTurn} from './simple-turns.ts'
import {trumpTurn} from './trump-turn.ts'
import type {LiveRoom,Turn} from './turn.ts'

export type Around={local:boolean,people:number,peers:readonly Pose[],keep:boolean,gain:number,stakes:boolean}
type Acts={title:()=>string,leave:()=>void,again:()=>void,tell:(text:string)=>void,move(command:Action,selection:readonly number[],suit:Suit):void}
// Shows the round from my chair: whose turn, what I may do, who sits where.
export function liveTable(dialog:HTMLElement,o:Acts){
 let r:LiveRoom,at:Around,look:HandLook={order:[],lift:[],mix:0},counts:number[]=[],viewer=-1,open=-1,seen='',hint=''
 const picked=new Set<number>(),trail:string[]=[],mixes:number[]=[]
 const frame=tableFrame(dialog,{rules:()=>[o.title(),lesson(r.mode)],exit:o.leave,mix:()=>table.shuffle(),
  sort:()=>table.sort((a,b)=>/^h\d/.test(a)?Number(a.slice(1))-Number(b.slice(1)):r.mode==='hula'?rankSuit(a)-rankSuit(b):suitRank(a)-suitRank(b))})
 const table=cardTable3d(frame.stage,l=>{look=l}),hold=dialog.querySelector<HTMLElement>('.tr-hold')!
 const gesture=(member:number|undefined)=>{const t=member===undefined?undefined:at.peers.find(p=>p.role===member)?.table;return t&&'cards'in t&&t.cards===r.id?t:undefined}
 const name=(i:number)=>i===r.seat&&!(at.local&&at.people>1)?'나':whoSits(r,i,at.local).name
 function key(label:string,run:()=>void,k:{quiet?:boolean,off?:boolean,mark?:string,glow?:boolean}={}){
  const b=document.createElement('button');b.type='button';b.textContent=label;b.disabled=!!k.off;b.onclick=run
  if(k.quiet)b.classList.add('tr-quiet');if(k.glow)b.classList.add('tr-glow');if(k.mark)b.dataset.oc=k.mark;frame.actions.append(b)
 }
 const move=(command:Action,selection:readonly number[]=[...picked],suit:Suit='S')=>{hint='';o.move(command,selection,suit)}
 function draw(){
  const g=r.game!,n=g.handCounts.length,others=Array.from({length:n-1},(_,k)=>(r.seat+1+k)%n),mine=g.turn===r.seat&&!g.finished
  const covered=at.local&&at.people>1&&open!==r.seat&&!g.finished&&g.kind!=='gems',swapped=viewer>=0&&viewer!==r.seat;viewer=r.seat
  frame.actions.replaceChildren();hold.hidden=g.kind==='gems'
  const seenBy=others.map(i=>gesture(r.members[i])),fresh=seenBy.map(t=>t?.rev===r.rev?t:undefined)
  if(covered)key('내 카드 펼치기',()=>{open=r.seat;draw()},{mark:'reveal'})
  const turn:Turn={seat:r.seat,others,room:roomFor(innerWidth/innerHeight),mine,covered,picked,trail,orders:fresh.map(t=>t?.order),act:move,redraw:draw,
   key:(k,run)=>key(k.label,run,k),tell:text=>{hint=text;draw()}}
  const shown=g.kind==='standard'?trumpTurn(g,turn):g.kind==='joker'?jokerTurn(g,turn):g.kind==='gems'?gemTurn(g,turn):flowerTurn(g,turn)
  if(g.finished){frame.actions.replaceChildren();key(at.local?'한 판 더':'새 게임 고르기',o.again,{mark:'again'});if(at.local)key('다른 게임',o.leave,{quiet:true,mark:'lobby'})}
  const miles=g.finished&&g.miles&&r.stake&&at.stakes?g.miles:undefined,money=(k:number)=>(k>0?'+':k<0?'−':'')+Math.abs(k)+'마일'
  const seats:TableSeat[]=others.map((i,k)=>{
   const sits=whoSits(r,i,at.local),peer=at.peers.find(p=>p.role===r.members[i]),t=fresh[k],mix=mixes[k]=t?.mix??seenBy[k]?.mix??mixes[k]??0
   return {...sits,note:shown.tag(i)+(miles?' · '+money(miles[i]!):''),active:!g.finished&&g.turn===i,lift:t?.lift??[],mix,offer:g.kind==='joker'&&mine&&!covered&&g.from===i,empty:g.kind==='gems',
    ...(peer&&!at.local?{clothes:{avatar:lookOf(peer),wearing:peer.wearing,hat:peer.hat}}:{})}
  })
  // The guide deals, as she does everywhere else in the parlour.
  const dealer=g.kind==='standard'&&g.mode==='blackjack'?Math.ceil(seats.length/2):-1,chair=(k:number)=>dealer>=0&&k>=dealer?k+1:k
  if(g.kind==='standard'&&dealer>=0)seats.splice(dealer,0,{who:{kind:'host'},name:'조다현',note:'딜러'+(g.finished?' · '+blackjackValue(g.dealer)+'점':''),active:false,empty:true})
  const winners='winners'in g?g.winners:[],won=winners.length?winners:g.winner===null||g.winner<0?[]:[g.winner],lost=g.kind==='joker'?g.loser:-1
  const title=!g.finished?covered?name(r.seat)+'에게 기기를 넘겨주세요':mine?at.people>1&&at.local?name(r.seat)+' 차례예요!':'내 차례예요!':name(g.turn)+' 차례예요':
   lost>=0?(lost===r.seat&&name(lost)==='나'?'앗, 내가 도둑이에요!':name(lost)+', 도둑으로 잡혔어요!'):!won.length?g.kind==='hwatu'?'나가리! 이긴 사람이 없어요.':'이번엔 딜러가 이겼어요!':won.length===n?'모두 비겼어요!':won.includes(r.seat)&&name(r.seat)==='나'?won.length>1?'함께 이겼어요!':'내가 이겼어요!':won.map(name).join(' · ')+' 승리!'
  const note=(hint||byName(g.finished&&g.kind==='standard'?g.note:shown.note,name))+(miles?' · 내 마일리지 '+money(at.gain):r.stake&&!g.finished&&at.stakes?' · '+r.stake+'마일 걸림':'')
  frame.say(title,note,mine||g.finished&&won.includes(r.seat))
  // The same facts in reading order for screen readers.
  const line=(cl:string,text:string)=>{const s=document.createElement('span');s.className=cl;s.textContent=text;return s}
  frame.extra.replaceChildren(line('oc-message',title),...g.handCounts.map((c,i)=>line('oc-seat'+(!g.finished&&g.turn===i?' current':''),whoSits(r,i,at.local).name+(i===r.seat?' · 나':'')+' · '+c+'장')))
  // A friend with fewer cards than before has just let go of one.
  const gave=swapped?-1:others.findIndex(i=>(counts[i]??0)>g.handCounts[i]!);counts=g.handCounts.slice()
  table.show({game:r.id,over:!!shown.over,seats,...shown.scene,cards:shown.scene.cards.map(c=>dealer>=0&&'slot'in c.at?{...c,at:{...c.at,seat:chair(c.at.seat)}}:c),...(swapped?{snap:true}:gave>=0?{from:{seat:chair(gave)}}:{})},frame.insets())
 }
 const watched=()=>JSON.stringify(r.members.map(m=>{const t=gesture(m),p=at.peers.find(q=>q.role===m);return [t?.lift,t?.mix,t?.order,t?.rev,lookOf(p),p?.wearing,p?.hat]}))
 return {
  frame,look:()=>look,
  show(room:LiveRoom,around:Around){
   if(r?.id!==room.id){trail.length=0;counts=[];viewer=open=-1;mixes.length=0}
   // Raised cards stay raised while only the others have moved.
   if(!around.keep||r?.id!==room.id)picked.clear()
   if(r&&r.seat!==room.seat)open=-1
   r=room;at=around;hint='';draw()
  },
  watch(peers:readonly Pose[]){if(!r||at.local)return;at.peers=peers;const now=watched();if(now!==seen){seen=now;draw()}},
  stop(){table.stop();frame.remove()}
 }
}
