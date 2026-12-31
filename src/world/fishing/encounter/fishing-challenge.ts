// Eighteen evenly spaced lane positions; each crossing lights a separated subset.
export const fishingTargets:readonly number[]=Array.from({length:18},(_,i)=>.07+i*.86/17)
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
// Common fish keep an even beat. The rarer the fish, the less any of it can be
// learnt: order, telegraph, strength, length and the pace in between all vary.
function course(speed:number,rarity:number,rare:boolean,seed:number,duration:number,wild:number):Leg[]{
 const legs:Leg[]=[];let time=0,origin=0,direction=1,draw=100
 const luck=()=>chance(seed,draw++),vary=(middle:number,spread:number)=>middle*(1+spread*rarity*(2*luck()-1))
 const add=(length:number,multiplier:number,phase:ReactionPhase,pattern?:FishReaction)=>{
  const end=Math.min(duration,time+length)
  if(end<=time)return
  const velocity=speed*direction*multiplier
  legs.push({start:time,end,origin,velocity,phase,pattern});origin+=(end-time)*velocity;time=end
 }
 const offset=Math.floor(seed*patterns.length),tricks=rare?shuffled(seed):patterns
 for(let i=0;time<duration-2.6;i++){
  // All four tricks come once; after that a rare fish does whatever it likes.
  const pattern=i<4?tricks[rare?i:(offset+i)%4]!:patterns[Math.floor(luck()*4)]!
  const gap=vary(i?rare?.7:1.5:1.25,.6),parts=rare?2+Math.floor(luck()*2):1
  for(let k=0;k<parts;k++)add(gap/parts,rare?.45+(1.1+.5*wild)*luck():1,'cruise')
  add(rare?.55+.3*luck():.65,.82,'warning',pattern)
  if(pattern==='reverse')direction=-direction
  const effect=pattern==='burst'?1.65+.45*wild:pattern==='stop'?0:pattern==='dive'?.58:1.1
  add(vary(.93,.35),vary(effect,.25),'react',pattern);add(vary(.55,.4),vary(.65,.5),'recovery',pattern)
 }
 add(duration-time,1,'cruise');return legs
}
// How much fight a fish has, 0..1. Rare fish start high and big ones pull harder.
export const wildness=(rare:boolean,size:number)=>clamp((rare?.45:0)+(Number.isFinite(size)?size:0)/(rare?220:320),0,1)
export class FishingChallenge{
 readonly tier:'common'|'rare'|'legend'
 readonly duration:number
 readonly speed:number
 readonly tolerance:number
 readonly perfectTolerance:number
 readonly maxStamina:number
 readonly start:number
 private stamina:number
 // Three lives a fight, whatever the fish: a miss or a red feint costs one.
 readonly maxHearts=3
 private hearts=this.maxHearts
 private status:ChallengeStatus='playing'
 private consumed:{key:number,time:number,center:number}|undefined
 private heartsTaken=new Set<number>()
 private seed:number
 private sweeps=new Map<number,{lit:readonly number[],golds:readonly number[],fakes:readonly number[]}>()
 private readonly rarity:number
 private legs:Leg[]
 constructor(start:number,rare:boolean,roll=0,rodBonus=0,reelBonus=0,wild=0,lineBonus=0,precision=0,legendary=false){
  const legend=rare&&legendary
  this.tier=legend?'legend':rare?'rare':'common'
  this.duration=(legend?22:18)+clamp(Number.isFinite(reelBonus)?reelBonus:0,0,6)
  this.start=start
  const spirit=clamp(Number.isFinite(wild)?wild:0,0,1)
  const pace=legend?.52+.07*spirit:rare?.45+.08*spirit:.27+.06*spirit
  this.speed=pace*(1-clamp(Number.isFinite(lineBonus)?lineBonus:0,0,.12))
  const seed=clamp(Number.isFinite(roll)?roll:0,0,.999999)
  const aim=clamp(Number.isFinite(precision)?precision:0,0,.014)
  this.tolerance=Math.min(.048,(legend?.021:rare?.027:.035)+clamp(Number.isFinite(rodBonus)?rodBonus:0,0,.72)*.012+aim*.35)
  this.perfectTolerance=Math.min(this.tolerance*.72,this.tolerance*.34+aim*.6)
  this.stamina=this.maxStamina=legend?22+Math.round(spirit*4):rare?14+Math.round(spirit*3):10+Math.round(spirit*2)
  this.seed=seed
  // 0 is an everyday fish, 1 the rarest and biggest.
  this.rarity=legend?1:rare?.5+.5*spirit:.25*spirit
  this.legs=course(this.speed,this.rarity,rare,seed,this.duration,spirit)
 }
 // Which spots float up while the fish crosses once. Neighbours never surface
 // together, and none appears right under the fish as it turns round.
 sweep(section:number){
  const old=this.sweeps.get(section);if(old)return old
  const n=fishingTargets.length,from=Math.abs(section%2)?0:1,roll=(k:number)=>chance(this.seed,10000+section*97+k)
  // Rarer fish leave fewer spots, and fewer of them carry a heart.
  const count=(this.tier==='legend'?4:this.tier==='rare'?4:5)+Math.floor(roll(0)*(this.tier==='legend'?2:3))
  // Choosing from the gaps keeps every pick at least one empty place apart.
  const fakeCount=this.tier==='common'?1:2,total=count+fakeCount
  const places=Array.from({length:n-total},(_,i)=>i)
  while(places.length>total)places.splice(Math.floor(roll(places.length)*places.length),1)
  const lit=places.map((k,i)=>from+k+i),fakes:number[]=[]
  // Reserve separate, full-width red ovals; they never overlap an honest hit.
  for(let i=0;i<fakeCount;i++)fakes.push(lit.splice(Math.floor(roll(32+i)*lit.length),1)[0]!)
  const eligible=lit.filter((_,i)=>roll(20+i)<(this.tier==='legend'?.025:this.tier==='rare'?.12-.07*this.rarity:.18-.12*this.rarity))
  const golds=eligible.length?[eligible[Math.floor(roll(48)*eligible.length)]!]:[],made={lit,golds,fakes}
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
  const {lit,golds,fakes}=this.sweep(section),i=lit.find(k=>Math.abs(position-fishingTargets[k]!)<=this.tolerance)??-1
  const key=i<0?undefined:section*fishingTargets.length+i
  const center=i<0?0:section+(Math.abs(section%2)?1-fishingTargets[i]!:fishingTargets[i]!)
  const ready=this.status==='playing'&&!submerged&&key!==undefined&&(key!==this.consumed?.key||this.exited(elapsed,progress))
  const fakeTargets=fakes,feint=this.status==='playing'&&!submerged&&fakes.some(k=>Math.abs(position-fishingTargets[k]!)<=this.tolerance)
  const goldTargets=golds.filter(k=>!this.heartsTaken.has(section*fishingTargets.length+k)),special=ready&&goldTargets.includes(i)
  // The middle third of a spot lands a critical pull.
  const perfect=ready&&Math.abs(position-fishingTargets[i]!)<=this.perfectTolerance
  return {status:this.status,position,target:i,lit,ready,key,center,tolerance:this.tolerance,perfectTolerance:this.perfectTolerance,direction,
   phase:leg.phase,pattern:leg.pattern,submerged,perfect,motionSpeed:Math.abs(leg.velocity),special,goldTargets,fakeTargets,feint,
   stamina:this.stamina,maxStamina:this.maxStamina,hearts:this.hearts,remaining:Math.max(0,this.duration-elapsed)}
 }
 hit(now:number){
  const s=this.snapshot(now)
  if(s.status!=='playing')return 'idle'
  if(s.ready&&s.key!==undefined){
   this.consumed={key:s.key,time:Math.max(0,now-this.start),center:s.center}
   const damage=1+Number(s.special)+Number(s.perfect)
   // A rare gold restores at most one spent heart; full health still gets bonus damage.
   if(s.special){this.heartsTaken.add(s.key);this.hearts=Math.min(this.maxHearts,this.hearts+1)}
   this.stamina=Math.max(0,this.stamina-damage)
   if(this.stamina===0){this.status='won';return 'won'}
   return s.special?'gold':s.perfect?'critical':'hit'
  }
  if(--this.hearts===0){this.status='lost';return 'lost'}
  return s.feint?'fake':'miss'
 }
}
