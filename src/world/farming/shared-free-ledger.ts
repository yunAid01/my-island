import type {Settlement} from '../land/settlement.ts'

export type FreeFieldLedger={seeds:number[],harvests:number[],miles:number}
const safe=(n:number)=>Number.isSafeInteger(n)&&n>=0
const counters=(v:unknown):v is number[]=>Array.isArray(v)&&v.length===4&&Object.keys(v).length===4&&[0,1,2,3].every(i=>safe(v[i]))
export const emptyFreeLedger=():FreeFieldLedger=>({seeds:[0,0,0,0],harvests:[0,0,0,0],miles:0})
export function validFreeLedger(v:unknown):v is FreeFieldLedger{
 const l=v as FreeFieldLedger
 return !!l&&Object.keys(l).length===3&&counters(l.seeds)&&counters(l.harvests)&&safe(l.miles)
}

// Pilot only: an acknowledgement MUST be saved atomically with the resources.
// Replaying a lost response cannot grant a second crop or debit another seed.
export function reconcileFreeLedger(home:Settlement,ack:FreeFieldLedger,due:FreeFieldLedger){
 if(!validFreeLedger(ack)||!validFreeLedger(due))return false
 const seeds=due.seeds.map((n,i)=>n-ack.seeds[i]!)
 const crops=due.harvests.map((n,i)=>n-ack.harvests[i]!)
 const cost=due.miles-ack.miles,total=crops.reduce((a,b)=>a+b,0)
 const stock=due.harvests.map((_,i)=>(home.stock[i]??0)+crops[i]!)
 const remaining=due.seeds.map((_,i)=>(home.seeds?.[i]??0)-seeds[i]!)
 const reward=total*20,gross=home.miles+reward,miles=gross-cost,harvested=home.harvested+total
 if(![...seeds,...crops,cost,total,reward,gross,miles,harvested,...stock,...remaining].every(safe))return false
 if(total){
  home.stock=stock.slice(0,home.stock.length===4||stock[3]?4:3)
  home.harvested=harvested
 }
 if(seeds.some(Boolean))home.seeds=remaining
 if(total||cost)home.miles=miles
 return structuredClone(due)
}
