// Chess and janggi share one shape so the table, the computer and the online
// link never need to know which of the two is being played.
export type Kind='chess'|'janggi'
// 1 moves first and sits at the bottom of the board (white, or 초), -1 on top.
export type Side=1|-1
export type Position={board:Int8Array,turn:Side,castle:number,ep:number,quiet:number,faced:boolean}
export type Undo={took:number,castle:number,ep:number,quiet:number,faced:boolean}
export type End={winner:Side|0,why:'mate'|'stalemate'|'repeat'|'fifty'|'bare'|'faceoff'|'count'|'resign'|'away'}
export interface Rules{
 kind:Kind,width:number,height:number
 start(sets:readonly number[]):Position
 // Every move by the pieces' own steps; it may still leave the king in danger.
 steps(p:Position,only?:'takes'):number[]
 make(p:Position,m:number):Undo
 undo(p:Position,m:number,u:Undo):void
 // Is this side's king attacked?
 danger(p:Position,side:Side):boolean
 // How good the position is for the side to move, in hundredths of a pawn.
 worth(p:Position):number
 value:readonly number[]
}
// A move is one number: three base-36 letters on the wire. A step onto its own
// square is a pass, and `extra` names what a pawn turns into.
export const move=(from:number,to:number,extra=0)=>extra*8100+from*90+to
export const from=(m:number)=>Math.floor(m%8100/90)
export const to=(m:number)=>m%90
export const extra=(m:number)=>Math.floor(m/8100)
export const passing=(m:number)=>from(m)===to(m)
export const copy=(p:Position):Position=>({...p,board:p.board.slice()})
