import type {TableView} from '../../../world/fair-table.ts'
import {cardLabel,gemGoal,gemNames} from '../../../world/cards/rules/fair-cards.ts'
import {worldNames as mailNames} from '../../island-storage.ts'
import {gemScene,sum} from './fair-gem-board.ts'
import {roomFor} from '../table/card-layout.ts'
import {jokerScene,suitRank} from '../table/card-scenes.ts'
import {cardTable3d,type TableModel,type TableSeat} from '../table/card-table.ts'
import {tableFrame} from './card-room-style.ts'
const names=(v:TableView,i:number)=>v.mode!=='local'?mailNames[i]!:v.bot!==null?(i===v.bot?'복슬봇':'나'):(i+1)+'번 친구'

// The two card games of the parlour on the shared 3D table. The rules and the
// session stay in world/; this only shows a view and passes the chosen move.
export function cardTable(dialog:HTMLElement,game:'gems'|'joker',role:number|null,o:{rules:()=>[string,string],exit:()=>void,play:(move:number)=>void,again:()=>void}){
 const frame=tableFrame(dialog,{rules:o.rules,exit:o.exit,mix:()=>table.shuffle(),sort:()=>table.sort((a,b)=>suitRank(a)-suitRank(b))}),table=cardTable3d(frame.stage)
 let revealed=false,seq=-1,viewer=-1,last:TableView|undefined,hint='',counts:number[]=[]
 const raised=new Set<number>()
 if(game==='gems')dialog.querySelector<HTMLElement>('.tr-hold')!.hidden=true
 const button=(text:string,run:()=>void,mark:string)=>{const b=document.createElement('button');b.type='button';b.textContent=text;b.dataset[mark]='';b.onclick=run;frame.actions.append(b)}
 function draw(v:TableView){
  last=v
  const b=v.board!,done=!!b.wins.length
  if(seq!==b.seq){revealed=false;seq=b.seq;hint='';raised.clear()}
  const me=v.mode==='local'?v.bot!==null?0:b.turn:role!,n=v.players.length,at=v.players.indexOf(me)
  const others=v.players.filter(i=>i!==me).sort((x,y)=>(v.players.indexOf(x)-at+n)%n-(v.players.indexOf(y)-at+n)%n)
  const mine=v.mine&&!done,snap=viewer>=0&&viewer!==me,room=roomFor(innerWidth/innerHeight);viewer=me
  frame.actions.replaceChildren()
  if(done)button(v.mode==='local'?'한 판 더':'게임 고르기',o.again,'again')
  const title=done?b.wins.map(i=>names(v,i)).join(' · ')+(b.wins.length===1&&names(v,b.wins[0]!)==='나'?'의':'')+' 승리!':mine?v.mode==='local'&&v.bot===null?names(v,me)+' 차례예요!':'내 차례예요!':names(v,b.turn)+' 차례예요'
  let scene:Pick<TableModel,'cards'|'gems'|'stacks'|'from'>,note=''
  const seat=(i:number,text:string,empty=false):TableSeat=>({who:v.bot===i?{kind:'boksul'}:{kind:'player',role:i},name:names(v,i),note:text,active:!done&&b.turn===i,empty,offer:game==='joker'&&mine})
  if(game==='gems'){
   const g=b.gem!,off=g.workshops[me]!
   scene=gemScene(v,me,others,room,mine?o.play:undefined,text=>{hint=text;draw(last!)})
   note=hint||'내 점수 '+b.scores[me]+'/'+gemGoal+' · 보석 '+sum(g.wallets[me]!)+'/10'+(sum(off)?' · 할인 '+off.map((k,i)=>k?gemNames[i]+' '+k:'').filter(Boolean).join(' '):'')
  }else{
   const j=b.joker!,open=v.bot!==null||revealed||done
   if(!open)button('내 카드 보기',()=>{revealed=true;draw(last!)},'cardReveal')
   scene=jokerScene({hand:j.hands[me]!,hidden:!open,handCounts:j.hands.map(h=>h.length),pairs:j.pairs},me,others,room,{label:cardLabel,picked:raised,
    tease:i=>{if(!raised.delete(i))raised.add(i);draw(last!)},...(mine&&open?{take:o.play}:{})})
   note=!open?'다른 사람은 잠깐 돌아서 주세요.':(j.last>=0?'방금 뽑힌 카드 '+cardLabel(j.last)+' · ':'')+'내 짝 '+j.pairs[me]+'개'+(mine?' · 상대 카드를 한 장 골라요':'')
  }
  const held=v.players.map(i=>game==='joker'?b.joker!.hands[i]!.length:0),gave=snap?-1:others.findIndex(i=>(counts[i]??0)>held[i]!);counts=held
  const seats=others.map(i=>game==='joker'?seat(i,b.joker!.hands[i]!.length+'장 · 짝 '+b.joker!.pairs[i]+'개'):seat(i,b.scores[i]+'/'+gemGoal+'점 · 보석 '+sum(b.gem!.wallets[i]!),true))
  frame.say(title,note,mine)
  table.show({game,over:game==='gems',seats,...scene,...(snap?{snap}:gave>=0?{from:{seat:gave}}:{})},frame.insets())
 }
 return Object.assign(draw,{close(){table.stop();frame.remove()}})
}
