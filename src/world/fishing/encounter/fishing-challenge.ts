// Twelve places a timing spot can surface; a few of them do on every sweep.
export const fishingTargets:readonly number[]=Array.from({length:12},(_,i)=>.07+i*.86/11)
export type ChallengeStatus='playing'|'won'|'lost'
export type FishReaction='burst'|'reverse'|'stop'|'dive'
export type ReactionPhase='cruise'|'warning'|'react'|'recovery'
type Leg={start:number,end:number,origin:number,velocity:number,pattern?:FishReaction,phase:ReactionPhase}
const patterns:readonly FishReaction[]=['burst','reverse','stop','dive']
const clamp=(v:number,lo:number,hi:number)=>Math.max(lo,Math.min(hi,v))
const folded=(p:number)=>{const n=Math.floor(p);return Math.abs(n%2)?1-(p-n):p-n}
// Repeatable per-fish randomness: both the course and its tests replay it.
const chance=(seed:number,i:number)=>{const n=Math.sin((seed+1.37)*(i*12.9898+78.233))*43758.5453;return n-Math.floor(n)}
function shuffled(seed:number){
 const order=[...patterns]
 for(let i=order.length-1;i>0;i--){
  const j=Math.floor(chance(seed,40+i)*(i+1));[order[i],order[j]]=[order[j]!,order[i]!]
 }
 return order
}
// Piecewise-linear course: no frame-rate dependence or per-frame randomness.
// Common fish keep an even beat. Rare fish shuffle their tricks, vary how long
// they telegraph them, and change pace in between to steal the timing.
function course(speed:number,rare:boolean,seed:number,duration:number,wild:number):Leg[]{
 const legs:Leg[]=[];let time=0,origin=0,direction=1
 const add=(end:number,multiplier:number,phase:ReactionPhase,pattern?:FishReaction)=>{
  if(end<=time)return
  const velocity=speed*direction*multiplier
  legs.push({start:time,end,origin,velocity,phase,pattern});origin+=(end-time)*velocity;time=end
 }
 const offset=Math.floor(seed*patterns.length),tricks=rare?shuffled(seed):patterns
 for(let i=0;i<(rare?5:4);i++){
  const pattern=tricks[rare?i%4:(offset+i)%4]!
  const begin=(rare?1.12:1.35)+i*(rare?2.9:3.65)+(rare?.5*chance(seed,i):0)
  const warning=rare?.56+.28*chance(seed,10+i):.65
  if(rare&&i&&begin-time>.3){
   const slow=chance(seed,20+i)<.5
   add((time+begin)/2,slow?.5:1.45+.25*wild,'cruise');add(begin,slow?1.45+.25*wild:.5,'cruise')
  }
  add(begin,1,'cruise');add(begin+warning,.82,'warning',pattern)
  if(pattern==='reverse')direction=-direction
  const effect=pattern==='burst'?1.65+.45*wild:pattern==='stop'?0:pattern==='dive'?.58:1.1
  add(begin+warning+.93,effect,'react',pattern);add(begin+warning+1.48,.65,'recovery',pattern)
 }
 add(duration,1,'cruise');return legs
}
// How much fight a fish has, 0..1. Rare fish start high and big ones pull harder.
export const wildness=(rare:boolean,size:number)=>clamp((rare?.45:0)+(Number.isFinite(size)?size:0)/(rare?220:320),0,1)
export class FishingChallenge{
 readonly duration:number
 readonly speed:number
 readonly tolerance:number
 readonly perfectTolerance:number
 readonly maxStamina:number
 readonly start:number
 private stamina:number
 private hearts=3
 private status:ChallengeStatus='playing'
 private consumed:{key:number,time:number,center:number}|undefined
 private goldSpent=false
 private seed:number
 private sweeps=new Map<number,{lit:readonly number[],gold:number}>()
 private legs:Leg[]
 constructor(start:number,rare:boolean,roll=0,rodBonus=0,reelBonus=0,wild=0,lineBonus=0,precision=0){
  this.duration=18+clamp(Number.isFinite(reelBonus)?reelBonus:0,0,6)
  this.start=start
  const spirit=clamp(Number.isFinite(wild)?wild:0,0,1)
  const pace=rare?.42+.08*spirit:.26+.06*spirit
  this.speed=pace*(1-clamp(Number.isFinite(lineBonus)?lineBonus:0,0,.12))
  const seed=clamp(Number.isFinite(roll)?roll:0,0,.999999)
  this.tolerance=Math.min(.072,(rare?.039:.056)+clamp(Number.isFinite(rodBonus)?rodBonus:0,0,.72)*pace/7+clamp(Number.isFinite(precision)?precision:0,0,.014))
  this.perfectTolerance=Math.min(this.tolerance*.75,this.tolerance*.34+clamp(Number.isFinite(precision)?precision:0,0,.014))
  this.stamina=this.maxStamina=rare?9:6
  this.seed=seed
  this.legs=course(this.speed,rare,seed,this.duration,spirit)
 }
 // Which spots float up while the fish crosses once. Neighbours never surface
 // together, and none appears right under the fish as it turns round.
 sweep(section:number){
  const old=this.sweeps.get(section);if(old)return old
  const n=fishingTargets.length,from=Math.abs(section%2)?0:1,roll=(k:number)=>chance(this.seed,60+section*31+k)
  const count=roll(0)<.2?4:roll(0)<.8?5:6
  // Choosing from the gaps keeps every pick at least one empty place apart.
  const places=Array.from({length:n-count},(_,i)=>i)
  while(places.length>count)places.splice(Math.floor(roll(places.length)*places.length),1)
  const lit=places.map((k,i)=>from+k+i),made={lit,gold:lit[Math.floor(roll(20)*count)]!}
  this.sweeps.set(section,made);return made
 }
 private motion(elapsed:number){
  const t=clamp(elapsed,0,this.duration),leg=this.legs.find(s=>t<s.end)??this.legs[this.legs.length-1]!
  const progress=leg.origin+leg.velocity*(t-leg.start)
  return {leg,progress}
 }
 private exited(elapsed:number,progress:number){
  const last=this.consumed
  if(!last)return true
  // A stop, warning or reversal inside the same oval must not reset it.
  if(Math.abs(progress-last.center)>this.tolerance)return true
  return this.legs.some(leg=>leg.start>last.time&&leg.start<elapsed&&Math.abs(leg.origin-last.center)>this.tolerance)
 }
 snapshot(now:number){
  const elapsed=Math.max(0,now-this.start),{leg,progress}=this.motion(elapsed)
  const section=Math.floor(progress),position=folded(progress)
  if(elapsed>=this.duration&&this.status==='playing')this.status='lost'
  const direction=(Math.abs(section%2)?-1:1)*(leg.velocity<0?-1:1)
  const submerged=leg.pattern==='dive'&&leg.phase==='react'
  const {lit,gold}=this.sweep(section),i=lit.find(k=>Math.abs(position-fishingTargets[k]!)<=this.tolerance)??-1
  const key=i<0?undefined:section*fishingTargets.length+i
  const center=i<0?0:section+(Math.abs(section%2)?1-fishingTargets[i]!:fishingTargets[i]!)
  const ready=this.status==='playing'&&!submerged&&key!==undefined&&(key!==this.consumed?.key||this.exited(elapsed,progress))
  const goldTarget=this.goldSpent?-1:gold,special=ready&&i===goldTarget
  // The middle third of a spot lands a critical pull.
  const perfect=ready&&Math.abs(position-fishingTargets[i]!)<=this.perfectTolerance
  return {status:this.status,position,target:i,lit,ready,key,center,tolerance:this.tolerance,perfectTolerance:this.perfectTolerance,direction,
   phase:leg.phase,pattern:leg.pattern,submerged,perfect,motionSpeed:Math.abs(leg.velocity),special,goldTarget,
   stamina:this.stamina,maxStamina:this.maxStamina,hearts:this.hearts,remaining:Math.max(0,this.duration-elapsed)}
 }
 hit(now:number){
  const s=this.snapshot(now)
  if(s.status!=='playing')return 'idle'
  if(s.ready&&s.key!==undefined){
   this.consumed={key:s.key,time:Math.max(0,now-this.start),center:s.center}
   const damage=1+Number(s.special)+Number(s.perfect)
   // The heart spot also gives a lost chance back.
   if(s.special){this.goldSpent=true;this.hearts=Math.min(3,this.hearts+1)}
   this.stamina=Math.max(0,this.stamina-damage)
   if(this.stamina===0){this.status='won';return 'won'}
   return s.special?'gold':s.perfect?'critical':'hit'
  }
  if(--this.hearts===0){this.status='lost';return 'lost'}
  return 'miss'
 }
}
