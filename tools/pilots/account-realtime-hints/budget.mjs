import {usage} from '../account-realtime-proof/cadence.mjs'
// Upper bound for planned hint-triggered reads, not actual provider billing.
// Each accepted movement batch sends one signed invalidation; up to each
// other seat receives it. Coalescer floor is 1s, baseline per 15s grant.
export function hintBudget({occupancy=[5,2,2],moving=1}={}){
 const u=usage({occupancy,moving}),seconds=3600,baseline=240
 const oldReads=Math.round(u.seats*seconds/1.1)
 const hintReads=occupancy.reduce((n,c)=>n+c*Math.min(seconds,(c-1)*seconds*moving/3+baseline),0)
 const oldCalls=oldReads+u.movementWrites+u.previousLeaseRenewals
 return {...u,oldReads,hintReads,oldCalls,hintCalls:hintReads+u.movementWrites+u.grants+u.leaseRenewals,
  hintPayloadMessages:u.messages,coordinatePayloadMessages:u.messages,remainingHoursAt2M:u.messages?Math.round(2_000_000/u.messages*10)/10:null}
}
if(process.argv[1]?.endsWith('/budget.mjs'))for(const moving of [0,.25,1])console.log(JSON.stringify({moving,...hintBudget({moving})}))
