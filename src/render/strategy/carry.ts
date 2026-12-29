import type {Kind} from '../../world/strategy/types.ts'
import {from,to,extra,passing} from '../../world/strategy/types.ts'
import {king,pawn} from '../../world/strategy/chess.ts'

// What has to move for one turn, in the order a careful player does it:
// first lift the taken piece off the board, then set down my own.
export type Errand={from:number,to:number|'tray',becomes?:number}
export function errands(kind:Kind,before:ArrayLike<number>,step:number):Errand[]{
 if(passing(step))return []
 const a=from(step),b=to(step),v=before[a]!,s=Math.sign(v),out:Errand[]=[]
 if(before[b])out.push({from:b,to:'tray'})
 else if(kind==='chess'&&v===pawn*s&&(a-b)%8)out.push({from:b+8*s,to:'tray'})
 out.push({from:a,to:b,...(extra(step)?{becomes:extra(step)*s}:{})})
 if(kind==='chess'&&v===king*s&&Math.abs(a-b)===2)out.push({from:b>a?b+1:b-2,to:(a+b)/2})
 return out
}
// Where a taken piece rests: two short rows off the board, on its taker's side.
export function traySpot(g:{wide:number,deep:number},mineTook:boolean,n:number){
 const s=mineTook?1:-1
 return {x:s*(-g.wide/2+.07+(n%16)*(g.wide-.14)/15),z:s*(g.deep/2+.24)}
}
