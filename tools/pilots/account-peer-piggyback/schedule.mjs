import {piggybackObserver} from './client.mjs'
// Deterministic idealized one-hour schedule. Zero RTT, fully active, no
// user actions or farm events; existing 1100ms checks and 3s movement batches.
const duration=3600000,ticket={worldId:'dkrc',role:0,generation:1,expires:duration+10000}
let now=0
const lease={...ticket,capacity:5,until:ticket.expires}
const viewer=piggybackObserver({ticket,lease:()=>lease,clock:()=>now})
let polls=0,baseline=0,batches=0,peerRPC=0,staleMs=0,baselineDeadline=0,baselineStaleMs=0
const observation=()=>({worldId:'dkrc',role:0,generation:1,capacity:5,peers:[],until:now+2000})
for(now=0;now<duration;now+=100){
 // A batch may arrive while a snapshot is fresh; without a server gate
 // this adds DB reads, not necessary to reduce client invocations.
 if(now>0&&now%3000===0){
  batches++
  // Exactly one attached read per batch, matching the pilot adapter.
  const id=viewer.begin('batch',batches);peerRPC++
  viewer.settle(id,{status:200,data:{nextSequence:batches+1,replayed:false},observation:observation()})
 }
 if(now%1100===0){
  baseline++;baselineDeadline=now+2000
  if(viewer.shouldRead()){
   polls++;peerRPC++
   viewer.settle(viewer.begin('read'),{status:200,data:observation()})
  }
 }
 if(!viewer.current())staleMs+=100
 if(now>=baselineDeadline)baselineStaleMs+=100
}
const renewals=Math.floor((duration-1)/8000)
const result={durationMs:duration,baseline:{polls:baseline,peerRPC:baseline,movementBatches:batches,renewals,invocations:baseline+batches+renewals,staleMs:baselineStaleMs},
 pilot:{polls,peerRPC,movementBatches:batches,renewals,invocations:polls+batches+renewals,staleMs}}
console.log(JSON.stringify(result,null,2))
