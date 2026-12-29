import {bare,chess} from './chess.ts'
import {facing,janggi,score} from './janggi.ts'
import {copy,passing,type End,type Kind,type Position,type Rules,type Side} from './types.ts'

// One game from the first move to its result. The list of moves is the truth:
// taking a move back or following a friend simply plays the list again.
export type Match={kind:Kind,sets:readonly number[],pos:Position,log:number[],seen:Map<string,number>,end:End|null}
export const rulesOf=(kind:Kind):Rules=>kind==='chess'?chess:janggi
// Janggi games that go nowhere are settled on points, as in tournaments.
export const longest=200
export const mark=(p:Position)=>String.fromCharCode(...p.board.map(v=>v+40))+p.turn+'/'+p.castle+'/'+p.ep
export function begin(kind:Kind,sets:readonly number[]=[0,0]):Match{
 const pos=rulesOf(kind).start(sets)
 return {kind,sets:[...sets],pos,log:[],seen:new Map([[mark(pos),1]]),end:null}
}
function allowed(m:Match){
 const r=rulesOf(m.kind),p=copy(m.pos),side=p.turn,safe:number[]=[],fresh:number[]=[]
 for(const step of r.steps(p)){
  const u=r.make(p,step)
  if(!r.danger(p,side)){safe.push(step);if(m.kind==='chess'||passing(step)||(m.seen.get(mark(p))??0)<2)fresh.push(step)}
  r.undo(p,step,u)
 }
 // The same picture may not appear a third time in janggi, so an endless
 // chase has to stop, but nobody loses for lack of another way out.
 return fresh.some(s=>!passing(s))||!r.danger(p,side)?fresh:safe
}
export const legal=(m:Match)=>m.end?[]:allowed(m)
export const inCheck=(m:Match)=>rulesOf(m.kind).danger(m.pos,m.pos.turn)
export const onPoints=(m:Match,why:End['why']):End=>{const mine=score(m.pos.board,1),theirs=score(m.pos.board,-1);return {winner:mine>theirs?1:-1,why}}
function settle(m:Match,faced:boolean){
 const p=m.pos
 if(m.kind==='janggi'){
  // Kings stay face to face after the other side had its turn to step out.
  if(p.faced&&faced)return onPoints(m,'faceoff')
  if(p.quiet>=2||m.log.length>=longest)return onPoints(m,'count')
 }
 if(!allowed(m).length)return inCheck(m)?{winner:-p.turn as Side,why:'mate'} as const:{winner:0,why:'stalemate'} as const
 if(m.kind==='janggi')return null
 if(bare(p.board))return {winner:0,why:'bare'} as const
 if((m.seen.get(mark(p))??0)>=3)return {winner:0,why:'repeat'} as const
 return p.quiet>=100?{winner:0,why:'fifty'} as const:null
}
export function play(m:Match,step:number){
 if(!legal(m).includes(step))return false
 const faced=m.pos.faced
 rulesOf(m.kind).make(m.pos,step);m.log.push(step)
 const key=mark(m.pos);m.seen.set(key,(m.seen.get(key)??0)+1)
 m.pos.faced=m.kind==='janggi'&&facing(m.pos.board)
 m.end=settle(m,faced)
 return true
}
export function replay(kind:Kind,sets:readonly number[],log:readonly number[]):Match|null{
 const m=begin(kind,sets)
 return log.every(step=>play(m,step))?m:null
}
// Pieces that have left the board, dearest first.
export function taken(m:Match){
 const left=new Map<number,number>()
 for(const v of rulesOf(m.kind).start(m.sets).board)if(v)left.set(v,(left.get(v)??0)+1)
 for(const v of m.pos.board)if(v)left.set(v,(left.get(v)??0)-1)
 return [...left].flatMap(([v,n])=>Array<number>(Math.max(0,n)).fill(v)).sort((a,b)=>Math.abs(b)-Math.abs(a))
}
