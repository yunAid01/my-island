import {hwatu,month,needed,scoreGostop,zeros} from './hwatu.ts'
export * from './hwatu.ts'

// Go-Stop for two or three seats. A turn is one card from the hand and one
// from the pack; what the two do together decides who gives up junk cards.
export type GostopAction={type:'play',card:number,match?:number}|{type:'match'|'shake'|'bomb',card:number}|{type:'go'|'stop'|'flip'}
type Pending={card:number,from:'hand'|'stock'}
export type GostopState={
 hands:number[][],stock:number[],table:number[],captured:number[][],turn:number,phase:'play'|'match'|'decision'|'ended',
 pending:Pending|null,go:number[],goScore:number[],winner:number|null,points:number,message:string,
 // Extra turns owed after a bomb, shaken hands, stuck piles, what I just laid
 // and, once it is over, how many times the points each seat owes.
 spare?:number[],shook?:number[],stuck?:number[],laid?:{month:number,took:number[]}|null,times?:number[]
}
const bump=(list:number[]|undefined,n:number,seat:number,by:number)=>{const next=(list??zeros(n)).slice();next[seat]!+=by;return next}
export function startGostop(players:2|3,rand=Math.random):GostopState{
 const deck=hwatu.map(c=>c.id)
 for(let i=deck.length-1;i>0;i--){const j=Math.floor(rand()*(i+1));[deck[i],deck[j]]=[deck[j]!,deck[i]!]}
 const g:GostopState={hands:Array.from({length:players},()=>deck.splice(0,players===2?10:7)),table:deck.splice(0,players===2?8:6),
  stock:deck,captured:Array.from({length:players},()=>[]),turn:0,phase:'play',pending:null,go:zeros(players),
  goScore:zeros(players),winner:null,points:0,message:'내 손패에서 한 장을 내요.',spare:zeros(players),shook:zeros(players),stuck:zeros(players),laid:null}
 // All four cards of a month in one hand end the round before it begins.
 const lucky=g.hands.findIndex(h=>h.some(c=>h.filter(k=>month(k)===month(c)).length===4))
 if(lucky>=0)win(g,lucky,10,'총통! 같은 달 네 장으로 바로 이겼어요.')
 return g
}
const matches=(g:GostopState,card:number)=>g.table.filter(id=>month(id)===month(card))
const trio=(g:GostopState,seat:number,card:number)=>g.hands[seat]!.filter(c=>month(c)===month(card)).length===3
export function gostopLegal(g:GostopState,seat:number):GostopAction[]{
 if(g.turn!==seat)return []
 if(g.phase==='match')return matches(g,g.pending!.card).map(card=>({type:'match',card}))
 if(g.phase==='decision')return [{type:'go'},{type:'stop'}]
 if(g.phase!=='play')return []
 const hand=g.hands[seat]!,threes=hand.filter(c=>trio(g,seat,c))
 return [...hand.map(card=>({type:'play' as const,card})),...g.spare?.[seat]?[{type:'flip' as const}]:[],
  ...threes.map(card=>({type:matches(g,card).length?'bomb' as const:'shake' as const,card}))]
}
// What every other seat owes, as a multiple of the winner's points.
function owed(g:GostopState,seat:number){
 const mine=scoreGostop(g.captured[seat]!),go=g.go[seat]!,n=g.hands.length
 const common=2**(Math.max(0,go-2)+(g.shook?.[seat]??0)+(mine.animalCount>=7?1:0))
 const each=g.captured.map((ids,i)=>{
  if(i===seat)return 0
  const theirs=scoreGostop(ids)
  return common*(mine.plain>0&&theirs.plainCount>0&&theirs.plainCount<=(n===2?7:5)?2:1)*(mine.bright>0&&!theirs.brightCount?2:1)
 })
 // Whoever said go and then lost pays for the table.
 const bold=n>2?g.go.findIndex((k,i)=>k>0&&i!==seat):-1
 return bold<0?each:each.map((_,i)=>i===bold?each.reduce((a,b)=>a+b,0):0)
}
function win(g:GostopState,seat:number,points:number,message:string){
 g.winner=seat;g.points=points;g.phase='ended';g.pending=null;g.message=message
 g.times=g.captured.every(c=>!c.length)?g.hands.map((_,i)=>i===seat?0:1):owed(g,seat)
}
function finishTurn(g:GostopState){
 const score=scoreGostop(g.captured[g.turn]!).total
 g.laid=null
 if(score>=needed(g.hands.length)&&score>g.goScore[g.turn]!){
  g.phase='decision';g.message='점수가 올랐어요! 고 또는 스톱을 선택하세요.';return
 }
 advance(g)
}
const canMove=(g:GostopState,seat:number)=>g.hands[seat]!.length>0||!!g.spare?.[seat]&&g.stock.length>0
function advance(g:GostopState){
 if(!g.hands.some((_,i)=>canMove(g,i))){g.phase='ended';g.message='무승부 · 나가리';return}
 do{g.turn=(g.turn+1)%g.hands.length}while(!canMove(g,g.turn))
 g.phase='play'
}
const last=(g:GostopState)=>!canMove(g,g.turn)
// One junk card from each friend, a plain one before a double. Nobody gives
// anything up on a seat's very last turn.
function collect(g:GostopState,why:string){
 g.message=why
 if(last(g))return
 g.captured.forEach((ids,i)=>{
  if(i===g.turn)return
  const junk=ids.filter(id=>hwatu[id]!.kind==='plain'),give=junk.find(id=>!hwatu[id]!.double)??junk[0]
  if(give===undefined)return
  g.captured[i]=ids.filter(id=>id!==give);g.captured[g.turn]!.push(give)
 })
 g.message=why+' 피를 한 장씩 받아요.'
}
function take(g:GostopState,card:number,ids:number[]){
 g.table=g.table.filter(id=>!ids.includes(id))
 g.captured[g.turn]!.push(card,...ids)
}
function lay(g:GostopState,card:number,pick?:number){
 const ids=matches(g,card)
 if(ids.length===2&&!ids.includes(pick??-1)){g.pending={card,from:'hand'};g.phase='match';g.message=month(card)+'월 두 장 중 하나를 골라요.';return}
 const took=ids.length===2?[pick!]:ids
 if(took.length)take(g,card,took);else g.table.push(card)
 g.laid={month:month(card),took:took.length?[card,...took]:[]}
 if(took.length===3)collect(g,'쌓인 패를 가져왔어요!');else g.message=took.length?month(card)+'월을 맞췄어요.':'바닥에 한 장 놓았어요.'
 turnOver(g)
}
function turnOver(g:GostopState){
 g.phase='play'
 const card=g.stock.shift();if(card===undefined)return finishTurn(g)
 const ids=matches(g,card),laid=g.laid,echo=laid?.month===month(card)
 // My pair and the pack's card are the same month: all three stay stuck.
 if(echo&&laid.took.length===2&&!ids.length&&!last(g)){
  g.captured[g.turn]=g.captured[g.turn]!.filter(id=>!laid.took.includes(id));g.table.push(...laid.took,card)
  g.stuck=bump(g.stuck,g.hands.length,g.turn,1);g.message='뻑! 세 장이 바닥에 쌓였어요.'
  if(g.stuck[g.turn]===3)return win(g,g.turn,needed(g.hands.length),'뻑 세 번! 바로 이겼어요.')
  return finishTurn(g)
 }
 if(ids.length===2){g.pending={card,from:'stock'};g.phase='match';g.message='뒤집은 '+month(card)+'월, 두 장 중 하나를 골라요.';return}
 if(ids.length)take(g,card,ids);else g.table.push(card)
 if(echo&&ids.length)collect(g,laid.took.length?'따닥! 네 장을 모두 가져왔어요.':'쪽!')
 else if(ids.length===3)collect(g,'쌓인 패를 가져왔어요!')
 swept(g)
}
function swept(g:GostopState){if(!g.table.length)collect(g,'싹쓸이!');finishTurn(g)}
export function playGostop(state:GostopState,seat:number,action:GostopAction):GostopState|null{
 if(!gostopLegal(state,seat).some(a=>a.type===action.type&&('card'in a?'card'in action&&a.card===action.card:true)))return null
 const g:GostopState=structuredClone(state),n=g.hands.length
 const drop=(ids:number[])=>{g.hands[seat]=g.hands[seat]!.filter(c=>!ids.includes(c))}
 if(action.type==='play'||action.type==='shake'){
  if(action.type==='shake')g.shook=bump(g.shook,n,seat,1)
  drop([action.card]);lay(g,action.card,action.type==='play'?action.match:undefined)
 }else if(action.type==='bomb'){
  const three=g.hands[seat]!.filter(c=>month(c)===month(action.card)),floor=matches(g,action.card)
  drop(three);take(g,three[0]!,[...three.slice(1),...floor])
  g.shook=bump(g.shook,n,seat,1);g.spare=bump(g.spare,n,seat,2);g.laid=null;collect(g,'폭탄! 세 장을 한 번에 냈어요.');turnOver(g)
 }else if(action.type==='flip'){g.spare=bump(g.spare,n,seat,-1);g.laid=null;g.message='패를 내지 않고 뒤집었어요.';turnOver(g)}
 else if(action.type==='match'){
  const p=g.pending!;g.pending=null;take(g,p.card,[action.card])
  if(p.from==='hand'){g.laid={month:month(p.card),took:[p.card,action.card]};turnOver(g)}else swept(g)
 }else if(action.type==='stop'){const go=g.go[seat]!;win(g,seat,scoreGostop(g.captured[seat]!).total+go,'스톱! 이번 판 종료.')}
 else{g.go[seat]!++;g.goScore[seat]=scoreGostop(g.captured[seat]!).total;g.message=g.go[seat]+'고!';advance(g)}
 return g
}
export function gostopView(g:GostopState,seat:number){
 return {hand:(g.hands[seat]??[]).slice(),handCounts:g.hands.map(h=>h.length),stockCount:g.stock.length,table:g.table.slice(),
  captured:g.captured.map(h=>h.slice()),turn:g.turn,phase:g.phase,pending:g.pending,go:g.go.slice(),winner:g.winner,points:g.points,message:g.message,
  spare:g.spare?.[seat]??0,times:g.times?.slice()}
}
// Take the most valuable pair on offer; otherwise give away the least.
const worth=(id:number)=>{const c=hwatu[id]!;return c.kind==='bright'?8:c.bird?5:c.kind==='ribbon'?c.ribbon?4:2:c.kind==='animal'?3:c.double?4:1}
export function gostopBot(g:GostopState):GostopAction{
 const actions=gostopLegal(g,g.turn)
 if(g.phase==='decision')return g.stock.length>8&&g.go[g.turn]===0&&g.hands.length===2?actions[0]!:actions[1]!
 const value=(a:GostopAction)=>{
  if(a.type==='bomb')return 40
  if(a.type==='match')return worth(a.card)
  if(a.type!=='play')return a.type==='shake'?1:-9
  const floor=matches(g,a.card);return floor.length?worth(a.card)+Math.max(...floor.map(worth))+(floor.length===3?9:0):-worth(a.card)
 }
 return actions.reduce((a,b)=>value(b)>value(a)?b:a)
}
