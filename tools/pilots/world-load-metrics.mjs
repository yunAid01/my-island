import assert from 'node:assert/strict'

export const stepMs=60,phaseMs=24_000
export const phases=['moving','apart','idle','actions']
export function pose(role,group,phase,elapsed){
 const x=group*30+role*2+(phase==='idle'?0:(elapsed/1000)%8)
 const zone=phase==='apart'?['home','lava','ice','sky','amazon'][role]:'home'
 const tick=Math.floor(elapsed/60)
 // Every 2.4s each seat starts a brief public action; no private resource claims.
 const age=(tick%40)*.06,action=phase==='actions'&&age<.6?
  ['dig','water','harvest','fish','sword'][role]:''
 const motion=action==='fish'?{action,age,tool:'rod',fishing:{phase:'cast',seconds:age,distance:3.45,level:-1.96,net:false}}:
  action?{action,age,tool:action==='sword'?'sword':action==='water'?'can':action==='dig'?'shovel':undefined}: {action:'',age:elapsed%2000/1000}
 return {role,zone,seed:0,x,y:0,z:5,yaw:.2,wave:false,avatar:['hyoseon','hyerin','taeyoung','beomjin','seoyeon'][role],hair:'bob-chestnut',...motion}
}
export const groupIds=['dkrc','janghowon','healing','boksul']
export function measure(events,since,duration=phaseMs){
 const totals={pose:0,broadcast:0,sent:0,delivered:0,bytes:0,renew:0,control:0},bins=new Map()
 for(const e of events){
  if(e.at<since||e.at>=since+duration)continue
  if(e.kind==='renew'){totals.renew++;continue}
  if(e.kind==='control'){totals.control++;continue}
  const n=1+e.recipients
  totals.sent++;totals.delivered+=e.recipients;totals.broadcast+=n;totals.bytes+=e.bytes*n
  if(e.kind==='pose')totals.pose+=n
  const second=Math.floor((e.at-since)/1000);bins.set(second,(bins.get(second)??0)+n)
 }
 const sec=duration/1000,round=n=>Math.round(n*100)/100
 return {posePerSec:round(totals.pose/sec),broadcastPerSec:round(totals.broadcast/sec),
  publishPerSec:round(totals.sent/sec),deliveryPerSec:round(totals.delivered/sec),
  estimatedJsonBytesPerSec:round(totals.bytes/sec),renewPerSec:round(totals.renew/sec),
  controlPerSec:round(totals.control/sec),peakOneSecond:Math.max(0,...bins.values())}
}
export function checkRates(rates,occupancy,legacy=false){
 const quadratic=occupancy.reduce((sum,n)=>sum+n*n,0),moving=legacy?quadratic*2/0.95:quadratic/.5
 // Broad measured ceilings, not provider limits. Intentional action bursts may
 // exceed sustained moving cadence; never silently drop action on account of it.
 assert.ok(rates.moving.posePerSec<moving*1.2)
 assert.ok(rates.apart.posePerSec<rates.moving.posePerSec*.45)
 assert.ok(rates.idle.posePerSec<rates.moving.posePerSec*.35)
 assert.ok(rates.actions.posePerSec<rates.moving.posePerSec*2.6)
}
