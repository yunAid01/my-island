// Pure local planning. Do not extend either authority deadline or invent
// provider refresh success. Rejoin only on topology change/verified failure.
export function refreshPlan({now,leaseUntil,grantUntil,visible,lastStart=null,failures=0}){
 if(!visible||!Number.isSafeInteger(now)||!Number.isSafeInteger(leaseUntil)||!Number.isSafeInteger(grantUntil)||
  leaseUntil<=now||grantUntil<=now||grantUntil>leaseUntil||!Number.isInteger(failures)||failures<0||failures>=3||lastStart!==null&&(!Number.isSafeInteger(lastStart)||lastStart>now))return null
 const guard=5000
 const retry=failures?Math.max(now,(lastStart??now)+1000*2**(failures-1)):Math.max(now,grantUntil-guard)
 if(retry>=Math.min(leaseUntil,grantUntil))return null
 return {at:retry,renewLease:leaseUntil-retry<25000}
}
// Representative one-hour ideal schedule with 20s JWT, 45s lease,
// deterministic 5s safety guard, shared two owners belonging to all worlds.
export function usage({occupancy=[5,2,2],moving=1,hours=1,hidden=false}={}){
 const seats=occupancy.reduce((a,b)=>a+b,0),channels=occupancy.reduce((a,b)=>a+b*b,0),seconds=3600*hours
 if(hidden)return {seats,messages:0,movementWrites:0,grants:0,leaseRenewals:0,joins:0,authUpdates:0}
 let grants=0,renewals=0,now=0,leaseUntil=45000,grantUntil=20000
 while(now<seconds*1000){
  const next=refreshPlan({now,leaseUntil,grantUntil,visible:true})
  if(!next||next.at>=seconds*1000)break
  now=next.at;if(next.renewLease){leaseUntil=now+45000;renewals++}
  grantUntil=Math.min(leaseUntil,now+20000);grants++
 }
 return {seats,messages:Math.round(channels*seconds*moving/3),movementWrites:Math.round(seats*seconds*moving/3),grants:seats*grants,leaseRenewals:seats*renewals,joins:channels,
  authUpdates:channels*grants,previousJoins:channels*Math.ceil(seconds/8),previousGrants:seats*Math.ceil(seconds/8),previousLeaseRenewals:seats*Math.ceil(seconds/8)}
}
