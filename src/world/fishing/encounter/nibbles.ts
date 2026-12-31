/** The wait after a cast, the Animal Crossing way: a shadow swims up, tests the bait up
 *  to four times, then takes it for real. One press belongs to that plunge, never to a nibble. */
export const landing=.7
/** Seconds the float stays under, and how many times such a fish tests the bait first. */
const tempers={plain:{hold:1,least:0,share:1},rare:{hold:.5,least:2,share:.5},legend:{hold:.42,least:3,share:.5}} as const
export type Temper=keyof typeof tempers
/** hold: longer plunge (rod, float), aim: a rod's extra for rare fish, hurry: the shadow
 *  comes sooner (reel, 0–1), calm: how many of the nibbles are left out (line, 0–1). */
export type CastGear={hold?:number,aim?:number,hurry?:number,calm?:number}
const chance=(seed:number,i:number)=>{const n=Math.sin((seed+1.37)*(i*12.9898+78.233))*43758.5453;return n-Math.floor(n)}
const within=(n:number|undefined,most:number)=>n!==undefined&&Number.isFinite(n)?Math.max(0,Math.min(most,n)):0
export const temperOf=(rare:boolean,landmark=false):Temper=>!rare?'plain':landmark?'legend':'rare'
export class Nibbles{
 readonly start:number
 readonly taps:readonly number[]
 /** A rare fish tugs hard on some nibbles, so the float almost goes under: 0–1 for each tap. */
 readonly feints:readonly number[]
 readonly bite:number
 readonly window:number
 /** Which way the shadow comes from, -1..1 across the water ahead. */
 readonly side:number
 private finished=false
 constructor(start:number,roll:number,temper:Temper='plain',gear:CastGear={}){
  const seed=within(roll,.999999),{hold,least,share}=tempers[temper],sly=temper!=='plain'
  // Friends see at most six seconds of waiting, so the longest tease stays within that.
  let at=start+landing+(1.15+.45*chance(seed,1))*(1-within(gear.hurry,.6))
  const taps:number[]=[],feints:number[]=[],most=least+Math.floor(chance(seed,2)*(5-least))
  for(let i=0;i<most;i++){
   if(chance(seed,30+i)<within(gear.calm,.6))continue
   taps.push(at);feints.push(sly&&chance(seed,20+i)<.5?1:0)
   // A sly fish keeps no beat: the next touch may come at once or after a long look.
   at+=sly?.4+.6*chance(seed,10+i):.5+.35*chance(seed,10+i)
  }
  this.start=start;this.taps=taps;this.feints=feints;this.bite=at;this.side=2*chance(seed,3)-1
  this.window=hold+share*within(gear.hold,1.17)+(sly?within(gear.aim,.14):0)
 }
 phase(now:number){
  if(now<this.start+landing)return 'cast'
  if(now<this.bite)return 'wait'
  return now<this.bite+this.window?'bite':'miss'
 }
 strike(now:number){
  if(this.finished)return 'idle'
  this.finished=true
  const phase=this.phase(now)
  return phase==='bite'?'caught':phase==='miss'?'late':'early'
 }
 /** How close the shadow is (1: at the bait), seconds since it last touched it (-1: not yet) and how hard. */
 shadow(now:number){
  const first=this.taps[0]??this.bite,from=this.start+landing
  if(now>=this.bite)return {near:1,tap:-1,feint:0}
  if(now<first)return {near:Math.max(0,1-((first-now)/(first-from))**1.6),tap:-1,feint:0}
  let i=0
  while(i+1<this.taps.length&&this.taps[i+1]!<=now)i++
  const last=this.taps[i]!,next=this.taps[i+1]??this.bite
  // It backs off a little after each taste and drifts in again.
  return {near:1-.16*Math.sin(Math.PI*(now-last)/(next-last)),tap:now-last,feint:this.feints[i]!}
 }
}
/** What the tackle someone wears does to the wait: reel bonus 2–6, line bonus .04–.12. */
export const castGear=(rod:{window:number,precision:number},float:number,reel:number,line:number):CastGear=>({hold:rod.window+float,aim:rod.precision*10,hurry:reel*hurryPer,calm:line*calmPer})
export const hurryPer=.075,calmPer=5
