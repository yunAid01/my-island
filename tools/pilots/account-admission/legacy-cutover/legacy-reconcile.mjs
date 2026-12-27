// Match the existing garden-sync redeem rule: only unpaid harvest deltas
// add stock, lifetime count and 20 miles per harvest. This is import-time
// reconciliation of old records, never a new game award or legacy field merge.
const safe=n=>Number.isSafeInteger(n)&&n>=0
const counts=v=>Array.isArray(v)&&v.length===3&&v.every(safe)
export function reconcileLegacyReceipts(plan,partitions){
 const result=structuredClone(partitions),seen=new Set()
 for(const ledger of plan.ledgers){
  for(const p of ledger.paid){
   const row=result.find(r=>r.accountId===p.accountId)
   if(!row||seen.has(p.accountId)||!p.reconciliationReady||!counts(p.received)||!counts(p.settled)||!counts(p.uncredited))
    throw Error('Unreconciled legacy harvest receipt')
   seen.add(p.accountId)
   if(!counts(row.estate.receipts)||row.estate.receipts.some((n,i)=>n!==p.settled[i])||
     p.received.some((n,i)=>n-p.settled[i]!==p.uncredited[i]))throw Error('Legacy paid counts differ')
   const home=row.assets.home,delta=p.uncredited,total=delta.reduce((a,b)=>a+b,0)
   if(!Array.isArray(home.stock)||home.stock.length<3||!home.stock.every(safe))throw Error('Legacy inventory invalid')
   const stock=home.stock.map((n,i)=>n+(delta[i]??0)),harvested=home.harvested+total,miles=home.miles+total*20
   if(![total,...stock,harvested,miles].every(safe))throw Error('Legacy receipt totals overflow')
   home.stock=stock;home.harvested=harvested;home.miles=miles
   row.estate.receipts=[...p.received]
  }
 }
 return result
}
