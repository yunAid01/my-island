import test from 'node:test'
import assert from 'node:assert/strict'

// Proposal only, not imported into game/runtime. Nine unique concurrent
// accounts at worst room concentration: 5/2/2. One publish costs n events.
const costs=[5,5,5,5,5,2,2,2,2]
const essentialReserve=33,step=60,duration=180_000
const keyframeMs=3000,idleMs=15000,maxExtrapolationMs=3000
function sample(now,i,mode){
 if(mode==='idle')return {x:i,z:0,vx:0,vz:0,key:0}
 const period=mode==='irregular'?1.6+(i%3)*.4:4
 const local=((now+i*360)%(period*4000))/1000,leg=Math.floor(local/period),t=local-leg*period,speed=5.6
 const [vx,vz]=[[speed,0],[0,speed],[-speed,0],[0,-speed]][leg]
 const [x,z]=[[0,0],[period*speed,0],[period*speed,period*speed],[0,period*speed]][leg]
 return {x:x+vx*t,z:z+vz*t,vx,vz,key:leg}
}
const round=n=>Math.round(n*100)/100
function simulate(mode,rate=15,reserve=essentialReserve,jitter=false){
 const capacity=75-rate
 const clients=costs.map((cost,i)=>({i,cost,last:undefined,latest:sample(0,i,mode),intentSince:0,key:undefined}))
 const essential=[],sent=[],essentialDelays=[],intentDelays=[],errors=[],gaps=[],arrivals=[]
 let tokens=capacity,generated=0,delivered=0,maximumBacklog=0
 const actionPeriod=mode==='actions'||mode==='irregular'?2400:mode==='overload'?600:Infinity
 function send(c,now,kind,queued){
  if(tokens+1e-7<c.cost+(kind==='essential'?0:reserve))return false
  tokens-=c.cost
  if(c.last)gaps.push(now-c.last.at)
  c.last={...c.latest,at:now};c.intentSince=undefined;c.key=c.latest.key
  sent.push({at:now,cost:c.cost,kind})
  // Model deterministic 60–180ms one-way delay. Samples retain their source
  // clock and late reordering cannot overwrite a newer snapshot.
  arrivals.push({c,pose:c.last,arrival:now+(jitter?60*((sent.length+c.i)%3+1):0)})
  if(kind==='essential'){delivered++;essentialDelays.push(now-queued)}
  else if(kind==='intent')intentDelays.push(now-queued)
  return true
 }
 for(let now=0;now<duration;now+=step){
  tokens=Math.min(capacity,tokens+rate*step/1000)
  for(const c of clients){
   c.latest=sample(now,c.i,mode)
   if(c.key!==c.latest.key&&c.intentSince===undefined)c.intentSince=now
   if(now===0||now%actionPeriod===0&&Number.isFinite(actionPeriod)){
    essential.push({client:c,queued:now});generated++
   }
  }
  while(essential.length){
   const e=essential[0]
   if(!send(e.client,now,'essential',e.queued))break
   essential.shift()
  }
  maximumBacklog=Math.max(maximumBacklog,essential.length)
  if(!essential.length){
   for(const c of clients.filter(c=>c.intentSince!==undefined).sort((a,b)=>a.intentSince-b.intentSince))send(c,now,'intent',c.intentSince)
   for(const c of clients.filter(c=>!c.last||now-c.last.at>=(mode==='idle'?idleMs:keyframeMs)).sort((a,b)=>(a.last?.at??-1)-(b.last?.at??-1)))send(c,now,'keyframe',now)
  }
  for(let j=arrivals.length-1;j>=0;j--){
   const a=arrivals[j];if(a.arrival>now)continue
   if(!a.c.received||a.c.received.at<a.pose.at)a.c.received=a.pose
   arrivals.splice(j,1)
  }
  if(mode!=='overload')for(const c of clients){
   const p=c.received;if(!p)continue
   const dt=Math.min(maxExtrapolationMs,now-p.at)/1000
   errors.push(Math.hypot(p.x+p.vx*dt-c.latest.x,p.z+p.vz*dt-c.latest.z))
  }
 }
 let peak=0,count=0,start=0
 for(let i=0;i<sent.length;i++){
  count+=sent[i].cost
  while(sent[i].at-sent[start].at>=1000){count-=sent[start].cost;start++}
  peak=Math.max(peak,count)
 }
 const total=sent.reduce((sum,e)=>sum+e.cost,0),sorted=[...errors].sort((a,b)=>a-b)
 const result={mode,rate,reserve,jitter,total,eventsPerSec:round(total/(duration/1000)),rollingSecondPeak:peak,
  actionEventsGenerated:generated,actionEventsDelivered:delivered,maxEssentialDelayMs:Math.max(0,...essentialDelays),
  maxQueuedEssential:maximumBacklog,pendingAtEnd:essential.length,maxIntentDelayMs:Math.max(0,...intentDelays),
  p95PredictionErrorM:round(sorted[Math.floor(sorted.length*.95)]??0),maxPredictionErrorM:round(Math.max(0,...errors)),
  maxSnapshotGapMs:Math.max(0,...gaps)}
 assert.ok(total<=rate*duration/1000+capacity)
 assert.ok(peak<=rate+capacity)
 return result
}
test('proposed shared traffic budget: maximum walking speed, idle and synchronized actions',()=>{
 const results=['moving','idle','actions'].map(mode=>simulate(mode))
 for(const r of results){
  assert.equal(r.pendingAtEnd,0);assert.equal(r.actionEventsGenerated,r.actionEventsDelivered)
  console.log('ADAPTIVE',JSON.stringify(r))
 }
 assert.ok(results[1].eventsPerSec<3)
 // Explicitly measure prediction error rather than pretending position updates
 // have no visual cost. Thresholds are a prototype acceptance bound only.
 assert.ok(results[0].p95PredictionErrorM<1.2)
 assert.ok(results[2].maxEssentialDelayMs<=240)
})
test('overload cannot silently discard essential events or falsely claim smooth multiplayer',()=>{
 const r=simulate('overload')
 console.log('ADAPTIVE_OVERLOAD',JSON.stringify(r))
 assert.ok(r.pendingAtEnd>0&&r.maxQueuedEssential>30)
 // An actual service must stop admission/disable new online play before this
 // queue grows, not run the model forever or exceed its spend/rate budget.
})

test('higher-rate quality windows trade monthly duration for more timely intent correction',()=>{
 for(const [rate,reserve] of [[25,33],[35,33],[25,15],[25,8],[35,15]]){
  const r=simulate('actions',rate,reserve)
  console.log('ADAPTIVE_QUALITY',JSON.stringify(r))
  assert.equal(r.pendingAtEnd,0);assert.equal(r.actionEventsGenerated,r.actionEventsDelivered)
  assert.ok(r.rollingSecondPeak<=75)
 }
})

test('new candidate: deterministic network delay and irregular high-speed direction changes',()=>{
 for(const [mode,rate] of [['actions',25],['irregular',25],['irregular',35],['irregular',45]]){
  const r=simulate(mode,rate,15,true)
  console.log('ADAPTIVE_DELAYED',JSON.stringify(r))
  assert.equal(r.pendingAtEnd,0);assert.equal(r.actionEventsGenerated,r.actionEventsDelivered)
  assert.ok(r.rollingSecondPeak<=75)
 }
})
