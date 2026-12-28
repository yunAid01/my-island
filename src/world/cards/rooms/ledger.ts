// Keeps a stake honest: it leaves the purse when a round begins and comes back
// with the result, once, whatever the page does in between.
export type Ledger={open:Record<string,number>,day:string,won:number}
export type Purse={miles:number}
// A card table is a pastime, not a job: this much may be won in one day.
export const dailyWin=300
export const emptyLedger=():Ledger=>({open:{},day:'',won:0})
export function readLedger(v:unknown):Ledger{
 const l=v as Ledger
 if(!l||typeof l!=='object'||!l.open||typeof l.open!=='object'||typeof l.day!=='string'||!Number.isSafeInteger(l.won)||l.won<0)return emptyLedger()
 return {day:l.day,won:l.won,open:Object.fromEntries(Object.entries(l.open).filter(([,n])=>Number.isSafeInteger(n)&&n>0&&n<=50).slice(-4))}
}
export function placeStake(p:Purse,l:Ledger,id:string,stake:number){
 if(!stake||id in l.open)return true
 if(p.miles<stake)return false
 p.miles-=stake;l.open[id]=stake;return true
}
// Returns what really changed hands compared with before the round.
export function settleStake(p:Purse,l:Ledger,id:string,miles:number,today:string){
 const stake=l.open[id];if(stake===undefined)return 0
 delete l.open[id]
 if(l.day!==today){l.day=today;l.won=0}
 const before=p.miles+stake,gain=miles>0?Math.min(miles,Math.max(0,dailyWin-l.won)):miles
 if(gain>0)l.won+=gain
 p.miles=Math.max(0,before+gain);return p.miles-before
}
// A round that disappeared without a result gives the stake back.
export function returnStakes(p:Purse,l:Ledger,still:(id:string)=>boolean){
 let back=0
 for(const id of Object.keys(l.open))if(!still(id)){back+=l.open[id]!;delete l.open[id]}
 p.miles+=back;return back
}
export function forfeit(l:Ledger,id:string){delete l.open[id]}
