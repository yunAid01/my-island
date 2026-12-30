import {legal,mark,onPoints,rulesOf,type Match} from './match.ts'
import {facing} from './janggi.ts'
import {copy,passing,to,extra,type Position} from './types.ts'
import type {Slow} from '../slow-work.ts'

export type Level=0|1|2
export const levels=['쉬움','보통','어려움'] as const
// How far to look, how many milliseconds of thought, and how often to be
// careless. Thought is counted in work done, so a slow phone waits no longer.
export const minds=[{depth:1,time:120,slip:90},{depth:2,time:500,slip:22},{depth:7,time:1300,slip:0}] as const
const lost=90000
// Looks a few moves ahead and rests between small steps, so the table keeps
// moving while it thinks. `best` always holds the finest answer so far.
export function thinker(m:Match,level:Level,rand:()=>number=Math.random){
 const r=rulesOf(m.kind),p=copy(m.pos),mind=minds[level],value=r.value,killers:number[]=[]
 const side=p.turn,first=legal(m).slice(),slips=new Map(first.map(s=>[s,rand()*mind.slip]))
 const order=(moves:number[],pos:Position,ply:number)=>{
  const b=pos.board,rank=(s:number)=>passing(s)?-1:b[to(s)]?1e4+value[Math.abs(b[to(s)]!)]!*10-Math.abs(b[Math.floor(s%8100/90)]!):extra(s)?9000:killers[ply]===s?8000:0
  return moves.map(s=>[rank(s),s] as const).sort((a,c)=>c[0]-a[0]).map(a=>a[1])
 }
 function calm(a:number,b:number,left:number):number{
  const still=r.worth(p)
  if(still>=b||!left)return still
  let best=still
  for(const s of order(r.steps(p,'takes'),p,99)){
   const mover=p.turn,u=r.make(p,s)
   if(r.danger(p,mover)){r.undo(p,s,u);continue}
   const n=-calm(-b,-Math.max(a,best),left-1)
   r.undo(p,s,u)
   if(n>best){best=n;if(best>=b)break}
  }
  return best
 }
 const none=(ply:number)=>r.danger(p,p.turn)?ply-lost:0
 // Shallow parts of the tree run in one go; deeper ones pause on the way.
 function quick(depth:number,a:number,b:number,ply:number):number{
  if(depth<=0)return calm(a,b,4)
  let best=-Infinity
  for(const s of order(r.steps(p),p,ply)){
   const mover=p.turn,u=r.make(p,s)
   if(r.danger(p,mover)){r.undo(p,s,u);continue}
   const n=-quick(depth-1,-b,-Math.max(a,best),ply+1)
   r.undo(p,s,u)
   if(n>best){best=n;if(best>=b){killers[ply]=s;break}}
  }
  return best===-Infinity?none(ply):best
 }
 function* deep(depth:number,a:number,b:number,ply:number):Slow<number>{
  if(depth<2){const n=quick(depth,a,b,ply);yield;return n}
  let best=-Infinity
  for(const s of order(r.steps(p),p,ply)){
   const mover=p.turn,u=r.make(p,s)
   if(r.danger(p,mover)){r.undo(p,s,u);continue}
   const n=-(yield* deep(depth-1,-b,-Math.max(a,best),ply+1))
   r.undo(p,s,u)
   if(n>best){best=n;if(best>=b){killers[ply]=s;break}}
  }
  return best===-Infinity?none(ply):best
 }
 // A move that ends the game on the spot is worth its result.
 function ending(s:number){
  if(r.kind==='chess'){
   // Do not walk into a draw by repeating when ahead.
   return (m.seen.get(mark(p))??0)>=2?0:null
  }
  // Agreeing to stop is left to people; the computer plays on.
  if(p.quiet>=2)return -lost/2
  return m.pos.faced&&facing(p.board)?onPoints({...m,pos:p},'faceoff').winner===side?lost/2:-lost/2:null
 }
 let best=order(first,p,0)[0]!,depth=0
 function* work():Slow<number>{
  let line=order(first,p,0)
  for(depth=1;depth<=mind.depth&&line.length>1;depth++){
   const marks:[number,number][]=[];let top=-Infinity
   for(const s of line){
    const u=r.make(p,s),now=ending(s),slip=slips.get(s)!
    const n=(now??-(yield* deep(depth-1,-Infinity,mind.slip?Infinity:-top,1)))+slip-(passing(s)?80:0)
    r.undo(p,s,u);marks.push([n,s])
    // The first move of each round is the best of the last one, so a round cut
    // short can only improve on it.
    if(n>top){top=n;best=s}
   }
   line=marks.sort((a,b)=>b[0]-a[0]).map(a=>a[1]);best=line[0]!
   if(Math.abs(top)>lost/3)break
  }
  return best
 }
 return {work:work(),best:()=>best,depth:()=>depth,time:mind.time}
}
