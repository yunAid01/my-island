export const fishingTargets=[.25,.5,.75] as const
export type ChallengeStatus='playing'|'won'|'lost'
export class FishingChallenge{
 readonly duration=18
 readonly speed:number
 readonly tolerance:number
 readonly maxStamina:number
 private stamina:number
 private hearts=3
 private status:ChallengeStatus='playing'
 private consumed=-1
 readonly start:number
 constructor(start:number,rare:boolean){
  this.start=start
  this.speed=rare?.42:.26;this.tolerance=rare?.055:.082
  this.stamina=this.maxStamina=rare?5:3
 }
 snapshot(now:number){
  const elapsed=Math.max(0,now-this.start),progress=elapsed*this.speed
  const leg=Math.floor(progress),fraction=progress-leg,position=leg%2?1-fraction:fraction
  if(elapsed>=this.duration&&this.status==='playing')this.status='lost'
  const i=fishingTargets.findIndex(target=>Math.abs(position-target)<=this.tolerance)
  const key=i<0?-1:leg*fishingTargets.length+i
  return {status:this.status,position,target:i,ready:i>=0&&key!==this.consumed,key,tolerance:this.tolerance,
   stamina:this.stamina,maxStamina:this.maxStamina,hearts:this.hearts,remaining:Math.max(0,this.duration-elapsed)}
 }
 hit(now:number){
  const s=this.snapshot(now)
  if(s.status!=='playing')return 'idle'
  if(s.ready){
   this.consumed=s.key
   if(--this.stamina===0){this.status='won';return 'won'}
   return 'hit'
  }
  if(--this.hearts===0){this.status='lost';return 'lost'}
  return 'miss'
 }
}
