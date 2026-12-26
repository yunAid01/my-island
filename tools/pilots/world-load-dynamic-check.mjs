import assert from 'node:assert/strict'
// Abstract same-world fanout cost, no hosted calls. Nine unique players.
const costs=[5,5,5,5,5,2,2,2,2],step=60,duration=180000,cap=75
const round=n=>+n.toFixed(2)
function sample(now,i,mode,seed){
 if(mode==='idle')return {x:i,z:0,vx:0,vz:0,key:-1}
 const period=mode==='irregular'||mode==='overload'?1.6+i%3*.4:4
 const local=((now+i*360+seed*(i+3)*137%2500)%(period*4000))/1000,leg=Math.floor(local/period),t=local-leg*period,speed=5.6
 const [vx,vz]=[[speed,0],[0,speed],[-speed,0],[0,-speed]][leg]
 const [x,z]=[[0,0],[period*speed,0],[period*speed,period*speed],[0,period*speed]][leg]
 return {x:x+vx*t,z:z+vz*t,vx,vz,key:leg}
}
function simulate(seed,adaptive){
 const clients=costs.map((cost,i)=>({i,cost,last:null,received:null,key:null,intentSince:0}))
 const history=[],demands=[],queued=[],arrivals=[],delivered=new Set(),errors=[],delays=[],intentDelays=[]
 let tokens=35,rate=40,peak=0,total=0,rolling=0,demand=0,id=0,queueMax=0,maxGap=0
 const modes={idle:{cost:0,ticks:0},actions:{cost:0,ticks:0},irregular:{cost:0,ticks:0},overload:{cost:0,ticks:0}}
 let mode='idle'
 function send(c,now,event,reserve){
  if(tokens<c.cost+(event?0:reserve)||rolling+c.cost>cap)return false
  tokens-=c.cost;rolling+=c.cost;total+=c.cost;peak=Math.max(peak,rolling);history.push({at:now,cost:c.cost})
  if(c.last)maxGap=Math.max(maxGap,now-c.last.at)
  if(c.intentSince!==null)intentDelays.push(now-c.intentSince)
  c.last={...c.latest,at:now};c.key=c.latest.key;c.intentSince=null
  arrivals.push({c,pose:c.last,event,at:now+60*((history.length+c.i+seed)%3+1)})
  if(event)delays.push(now-event.at)
  modes[mode].cost+=c.cost
  return true
 }
 for(let now=0;now<duration+2000;now+=step){
  // 30s idle, 45s regular actions, 45s rapid turns, 60s synchronized overload.
  mode=now<30000?'idle':now<75000?'actions':now<120000?'irregular':'overload'
  if(now<duration)modes[mode].ticks++
  while(history.length&&now-history[0].at>=1000)rolling-=history.shift().cost
  while(demands.length&&now-demands[0].at>=1000)demand-=demands.shift().cost
  for(const c of clients){
   c.latest=sample(now,c.i,mode,seed)
   if(c.key!==c.latest.key&&c.intentSince===null)c.intentSince=now
   if(now<duration&&(now===0||(mode!=='idle'&&now%(mode==='overload'?600:2400)===0))){
    // Immutable unique action, separately queued; it cannot be replaced by a newer pose.
    const e={id:++id,c,at:now};queued.push(e);demands.push({at:now,cost:c.cost});demand+=c.cost
   }
  }
  const backlog=queued.reduce((n,e)=>n+e.c.cost,0)
  rate=adaptive?(demand>=50||backlog>=30?60:demand>=35||backlog>=15?55:40):40
  tokens=Math.min(35,tokens+rate*step/1000)
  while(queued.length&&send(queued[0].c,now,queued[0],0))queued.shift()
  queueMax=Math.max(queueMax,queued.length)
  if(!queued.length){
   const reserve=rate>=55?10:8
   for(const c of clients.filter(c=>c.intentSince!==null).sort((a,b)=>a.intentSince-b.intentSince))send(c,now,null,reserve)
   for(const c of clients.filter(c=>!c.last||now-c.last.at>=(mode==='idle'?15000:3000)).sort((a,b)=>(a.last?.at??-1)-(b.last?.at??-1)))send(c,now,null,reserve)
  }
  for(let j=arrivals.length-1;j>=0;j--){
   const a=arrivals[j];if(a.at>now)continue
   if(!a.c.received||a.c.received.at<a.pose.at)a.c.received=a.pose
   if(a.event){assert.ok(!delivered.has(a.event.id));delivered.add(a.event.id)}
   arrivals.splice(j,1)
  }
  if(now<duration&&mode!=='idle')for(const c of clients){
   const p=c.received;if(!p)continue
   const dt=Math.min(3000,now-p.at)/1000
   errors.push(Math.hypot(p.x+p.vx*dt-c.latest.x,p.z+p.vz*dt-c.latest.z))
  }
 }
 errors.sort((a,b)=>a-b)
 return {seed,adaptive,eventsPerSec:round(total/182),peak,generated:id,delivered:delivered.size,pending:queued.length,maxActionDelayMs:Math.max(0,...delays),maxIntentDelayMs:Math.max(0,...intentDelays),p95ErrorM:round(errors[Math.floor(errors.length*.95)]),maxGap,queueMax,phaseRates:Object.fromEntries(Object.entries(modes).map(([k,v])=>[k,round(v.cost/(v.ticks*step/1000))]))}
}
for(const adaptive of [false,true]){
 const results=Array.from({length:12},(_,i)=>simulate(i,adaptive))
 const max=k=>Math.max(...results.map(r=>r[k])),sum=k=>results.reduce((n,r)=>n+r[k],0)
 const out={adaptive,seeds:12,generated:sum('generated'),delivered:sum('delivered'),worstPending:max('pending'),peak:max('peak'),maxActionDelayMs:max('maxActionDelayMs'),worstP95ErrorM:max('p95ErrorM'),averageEventsPerSec:round(sum('eventsPerSec')/12),phaseRates:Object.fromEntries(Object.keys(results[0].phaseRates).map(k=>[k,round(results.reduce((n,r)=>n+r.phaseRates[k],0)/12)]))}
 console.log(JSON.stringify(out));assert.ok(out.peak<=75)
 if(adaptive){assert.equal(out.generated,out.delivered);assert.equal(out.worstPending,0);assert.ok(out.maxActionDelayMs<1200)}
}
