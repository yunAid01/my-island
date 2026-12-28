import {emptyLedger,forfeit,placeStake,readLedger,returnStakes,settleStake,type Ledger,type Purse} from '../../../world/cards/rooms/ledger.ts'

export type IslandPurse={state:()=>Purse,save:()=>void,locked:()=>boolean}
// The island's own mileage at the table. Without a purse (or while the save is
// locked) every round is simply played for fun.
export function cardPurse(role:number|null,purse?:IslandPurse){
 const key='kkuik-card-stakes-'+(role??'guest')
 let ledger:Ledger=emptyLedger()
 try{ledger=readLedger(JSON.parse(localStorage.getItem(key)??'null'))}catch{ /* A damaged note only forgets old stakes. */ }
 const open=()=>!!purse&&!purse.locked()
 const keep=()=>{try{localStorage.setItem(key,JSON.stringify(ledger))}catch{ /* Private mode: the round still settles. */ }purse!.save()}
 const today=()=>new Date().toLocaleDateString('sv')
 return {
  open,miles:()=>open()?purse!.state().miles:0,can:(stake:number)=>!stake||open()&&purse!.state().miles>=stake,
  place(id:string,stake:number){if(!stake||!open()||id in ledger.open)return;if(placeStake(purse!.state(),ledger,id,stake))keep()},
  settle(id:string,miles:number){if(!open()||!(id in ledger.open))return 0;const n=settleStake(purse!.state(),ledger,id,miles,today());keep();return n},
  // Walking out of a running round leaves the stake on the table.
  leave(id:string){if(id in ledger.open){forfeit(ledger,id);if(purse)keep()}},
  recover(still:(id:string)=>boolean){if(!open())return 0;const n=returnStakes(purse!.state(),ledger,still);if(n)keep();return n}
 }
}
export type CardPurse=ReturnType<typeof cardPurse>
