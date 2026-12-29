// What two people at one board tell each other. This small file travels with
// the island itself; the rules arrive when the board is first opened. Each side
// sends only its own last moves and checks the other's against the full rules.
export type StrategyPacket={strat:'chess'|'janggi',host:number,guest:number,id:number,
 // The host's side of the board, and the sender's own janggi opening.
 side:1|-1,set:number,
 // How many moves the sender has seen, and the last few of them.
 seq:number,tail:string,quit:boolean}
export const tailMoves=4
const whole=(v:unknown,a:number,b:number)=>Number.isInteger(v)&&(v as number)>=a&&(v as number)<=b
const keys=['strat','host','guest','id','side','set','seq','tail','quit']
export function validStrategy(v:object,role:number,seat:(n:unknown)=>boolean):v is StrategyPacket{
 const p=v as StrategyPacket
 return Object.getPrototypeOf(v)===Object.prototype&&Object.keys(v).length===keys.length&&keys.every(k=>Object.hasOwn(v,k))&&
  (p.strat==='chess'||p.strat==='janggi')&&seat(p.host)&&(p.guest===-1||seat(p.guest))&&p.host!==p.guest&&(role===p.host||role===p.guest)&&
  Number.isSafeInteger(p.id)&&p.id>0&&(p.side===1||p.side===-1)&&whole(p.set,0,3)&&whole(p.seq,0,2000)&&
  typeof p.tail==='string'&&/^[0-9a-z]*$/.test(p.tail)&&p.tail.length===3*Math.min(p.seq,tailMoves)&&typeof p.quit==='boolean'
}
export const writeMoves=(moves:readonly number[])=>moves.slice(-tailMoves).map(m=>m.toString(36).padStart(3,'0')).join('')
export const readMoves=(tail:string)=>(tail.match(/.{3}/g)??[]).map(t=>parseInt(t,36))
