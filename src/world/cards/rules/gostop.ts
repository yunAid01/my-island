export type HwatuKind='bright'|'animal'|'ribbon'|'plain'
export type Hwatu={id:number,month:number,kind:HwatuKind,double?:true,ribbon?:'red'|'grass'|'blue',bird?:true}
const months=[
 ['bright','red','plain','plain'],['bird','red','plain','plain'],['bright','red','plain','plain'],
 ['bird','grass','plain','plain'],['animal','grass','plain','plain'],['animal','blue','plain','plain'],
 ['animal','grass','plain','plain'],['bright','bird','plain','plain'],['animal','blue','plain','plain'],
 ['animal','blue','plain','plain'],['bright','double','plain','plain'],['bright','animal','ribbon','double']
] as const
export const hwatu:readonly Hwatu[]=months.flatMap((month,m)=>month.map((symbol,i)=>{
 const card:Hwatu={id:m*4+i,month:m+1,kind:symbol==='bright'?'bright':symbol==='animal'||symbol==='bird'?'animal':symbol==='plain'||symbol==='double'?'plain':'ribbon'}
 if(symbol==='double')card.double=true
 if(symbol==='bird')card.bird=true
 if(symbol==='red'||symbol==='grass'||symbol==='blue')card.ribbon=symbol
 return card
}))
export function scoreGostop(captured:readonly number[]){
 const cards=captured.map(id=>hwatu[id]!)
 const lights=cards.filter(c=>c.kind==='bright'),animalCount=cards.filter(c=>c.kind==='animal').length
 const ribbonCount=cards.filter(c=>c.kind==='ribbon').length,plainCount=cards.filter(c=>c.kind==='plain').reduce((a,c)=>a+(c.double?2:1),0)
 const bright=lights.length===5?15:lights.length===4?4:lights.length===3?(lights.some(c=>c.month===12)?2:3):0
 const birds=cards.filter(c=>c.bird).length===3?5:0
 const sets=(['red','grass','blue'] as const).filter(k=>cards.filter(c=>c.ribbon===k).length===3).length*3
 const animal=Math.max(0,animalCount-4)+birds,ribbon=Math.max(0,ribbonCount-4)+sets,plain=Math.max(0,plainCount-9)
 return {bright,animal,ribbon,plain,total:bright+animal+ribbon+plain,animalCount,ribbonCount,plainCount,brightCount:lights.length,birds,sets}
}
export type GostopAction={type:'play'|'match',card:number}|{type:'go'|'stop'}
type Pending={card:number,from:'hand'|'stock'}
export type GostopState={
 hands:number[][],stock:number[],table:number[],captured:number[][],turn:number,phase:'play'|'match'|'decision'|'ended',
 pending:Pending|null,go:number[],goScore:number[],winner:number|null,points:number,message:string
}
export function startGostop(players:2|3,rand=Math.random):GostopState{
 const deck=hwatu.map(c=>c.id)
 for(let i=deck.length-1;i>0;i--){const j=Math.floor(rand()*(i+1));[deck[i],deck[j]]=[deck[j]!,deck[i]!]}
 return {hands:Array.from({length:players},()=>deck.splice(0,players===2?10:7)),table:deck.splice(0,players===2?8:6),
  stock:deck,captured:Array.from({length:players},()=>[]),turn:0,phase:'play',pending:null,go:Array(players).fill(0),
  goScore:Array(players).fill(0),winner:null,points:0,message:'내 손패에서 한 장을 내요.'}
}
const matches=(g:GostopState,card:number)=>g.table.filter(id=>hwatu[id]!.month===hwatu[card]!.month)
export function gostopLegal(g:GostopState,seat:number):GostopAction[]{
 if(g.turn!==seat)return []
 if(g.phase==='play')return g.hands[seat]!.map(card=>({type:'play',card}))
 if(g.phase==='match')return matches(g,g.pending!.card).map(card=>({type:'match',card}))
 if(g.phase==='decision')return [{type:'go'},{type:'stop'}]
 return []
}
function finishTurn(g:GostopState){
 const score=scoreGostop(g.captured[g.turn]!).total
 if(score>= (g.hands.length===2?7:3)&&score>g.goScore[g.turn]!){
  g.phase='decision';g.message='점수가 올랐어요! 고 또는 스톱을 선택하세요.';return
 }
 advance(g)
}
function advance(g:GostopState){
 if(g.hands.every(h=>!h.length)){g.phase='ended';g.message='무승부 · 나가리';return}
 do{g.turn=(g.turn+1)%g.hands.length}while(!g.hands[g.turn]!.length)
 g.phase='play';g.message='다음 차례: 손패에서 한 장을 내요.'
}
function take(g:GostopState,card:number,ids:number[]){
 g.table=g.table.filter(id=>!ids.includes(id))
 g.captured[g.turn]!.push(card,...ids)
}
function applyCard(g:GostopState,card:number,from:'hand'|'stock'){
 const ids=matches(g,card)
 if(ids.length===2){g.pending={card,from};g.phase='match';g.message=hwatu[card]!.month+'월 두 장 중 하나를 골라요.';return}
 if(ids.length)take(g,card,ids)
 else g.table.push(card)
 continueTurn(g,from)
}
function continueTurn(g:GostopState,from:'hand'|'stock'){
 if(from==='hand'&&g.stock.length){const next=g.stock.shift()!;applyCard(g,next,'stock')}
 else finishTurn(g)
}
export function playGostop(state:GostopState,seat:number,action:GostopAction):GostopState|null{
 if(!gostopLegal(state,seat).some(a=>a.type===action.type&&('card'in a?'card'in action&&a.card===action.card:true)))return null
 const g:GostopState={...state,hands:state.hands.map(h=>h.slice()),stock:state.stock.slice(),table:state.table.slice(),
  captured:state.captured.map(h=>h.slice()),go:state.go.slice(),goScore:state.goScore.slice()}
 if(action.type==='play'){g.hands[seat]=g.hands[seat]!.filter(c=>c!==action.card);applyCard(g,action.card,'hand')}
 else if(action.type==='match'){const p=g.pending!;g.pending=null;take(g,p.card,[action.card]);continueTurn(g,p.from)}
 else if(action.type==='stop'){g.winner=seat;g.points=scoreGostop(g.captured[seat]!).total+g.go[seat]!;g.phase='ended';g.message='스톱! 이번 판 종료.'}
 else{g.go[seat]!++;g.goScore[seat]=scoreGostop(g.captured[seat]!).total;advance(g)}
 return g
}
export function gostopView(g:GostopState,seat:number){
 return {hand:(g.hands[seat]??[]).slice(),handCounts:g.hands.map(h=>h.length),stockCount:g.stock.length,table:g.table.slice(),
  captured:g.captured.map(h=>h.slice()),turn:g.turn,phase:g.phase,pending:g.pending,go:g.go.slice(),winner:g.winner,points:g.points,message:g.message}
}
export function gostopBot(g:GostopState):GostopAction{
 const actions=gostopLegal(g,g.turn)
 if(g.phase==='decision')return actions[1]!
 if(g.phase==='play')return actions.find(a=>'card'in a&&matches(g,a.card).length>0)??actions[0]!
 return actions[0]!
}