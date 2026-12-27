// Preview transport candidate. Only a replaceable visual position lane; never
// use this prediction for collision, rewards, world ownership or saved data.
type Position={x:number,z:number,vx:number,vz:number}
export type MotionSample=Position&{place:string}
export type MotionIntent=MotionSample&{seq:number,at:number}
const finite=(n:number)=>typeof n==='number'&&Number.isFinite(n)
const maxSpeed=8,worldBound=1000,movingThreshold=.12,minGap=120
const moveKeyframe=2400,idleKeyframe=6000,predictionCeiling=2400
export const validMotionSample=(s:MotionSample)=>!!s&&typeof s.place==='string'&&s.place.length>0&&s.place.length<=80&&
 [s.x,s.z,s.vx,s.vz].every(finite)&&Math.abs(s.x)<=worldBound&&Math.abs(s.z)<=worldBound&&Math.hypot(s.vx,s.vz)<=maxSpeed
const speed=(p:Position)=>Math.hypot(p.vx,p.vz)
const moving=(p:Position)=>speed(p)>movingThreshold
const point=(p:Position,ms:number)=>{const dt=Math.min(predictionCeiling,Math.max(0,ms))/1000;return {x:p.x+p.vx*dt,z:p.z+p.vz*dt}}
export function motionIntentSender(){
 let sent:MotionIntent|undefined,seq=0
 return (sample:MotionSample,now:number):MotionIntent|undefined=>{
  if(!validMotionSample(sample)||!finite(now)||now<0||sent&&now<sent.at)return
  if(sent&&sent.place===sample.place){
   const age=now-sent.at,prior=point(sent,age),wasMoving=moving(sent),isMoving=moving(sample)
   const transition=wasMoving!==isMoving
   const turn=Math.hypot(sample.vx-sent.vx,sample.vz-sent.vz)>.45
   const drift=Math.hypot(sample.x-prior.x,sample.z-prior.z)>.4
   if(!transition&&age<minGap)return
   if(!transition&&!turn&&!drift&&age<(isMoving?moveKeyframe:idleKeyframe))return
  }
  sent={...sample,seq:++seq,at:now};return sent
 }
}
// One receiver per server-authenticated sender generation. A new generation
// must instantiate a fresh receiver; it cannot be supplied by a pose packet.
export function motionIntentReceiver(nominalNetworkMs=80){
 let newest:MotionIntent|undefined,receivedAt=0,offset=Infinity
 const lag=Math.min(180,Math.max(0,nominalNetworkMs))
 function accept(p:MotionIntent,received:number){
  if(!validMotionSample(p)||!finite(received)||!finite(p.at)||p.at<0||!Number.isSafeInteger(p.seq)||p.seq<1||
   newest&&(p.seq<=newest.seq||p.at<newest.at||received<receivedAt))return false
  if(newest&&p.place!==newest.place)offset=Infinity
  offset=Math.min(offset,received-p.at)
  newest={...p};receivedAt=received;return true
 }
 function read(now:number){
  if(!newest||!finite(now)||now<receivedAt||now-receivedAt>8500)return null
  // Sender and receiver clocks are unrelated. Relative transport jitter is
  // estimated from the minimum observed offset, never absolute remote time.
  const jitter=Math.min(180,Math.max(0,receivedAt-newest.at-offset))
  return {...point(newest,now-receivedAt+lag+jitter),place:newest.place,seq:newest.seq}
 }
 return {accept,read}
}
