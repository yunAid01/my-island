export type DragonAction='pet'|'snack'|'play'
export type DragonPose=ReturnType<ReturnType<typeof dragonCare>['advance']>

const fade=(t:number,start:number,end:number)=>{
 const u=Math.min(1,Math.max(0,(t-start)/(end-start)))
 return u*u*(3-2*u)
}
const pulse=(t:number,peak:number,width:number)=>Math.max(0,1-((t-peak)/width)**2)**2
// The shorter second leap has the same gravity as the first.
const leaps=[[.14,.62],[.76,1.12]] as const

export function dragonCare(){
 let action:DragonAction|undefined,age=0
 let pending:{action:DragonAction,landing:number}|undefined
 function react(next:DragonAction){
  if(action===next){pending=undefined;return}
  // Never cancel a leap mid-air. Only the latest choice is kept.
  const leap=action==='play'&&leaps.find(([start,end])=>age>start&&age<end)
  if(leap){pending={action:next,landing:leap[1]};return}
  action=next
  age=0
 }
 function advance(dt:number){
  if(!action)return
  age+=Math.max(0,dt)
  if(pending&&age>=pending.landing){
   action=pending.action
   age-=pending.landing
   pending=undefined
  }
  if(age>=1.56){action=undefined;return}
  const pet=action==='pet',snack=action==='snack',play=action==='play'
  const nuzzle=pet?fade(age,0,.32)*(1-fade(age,1.02,1.5)):0
  const heart=pet?fade(age,.15,.39)*(1-fade(age,1.12,1.54)):0
  const star=snack?fade(age,0,.18)*(1-fade(age,.59,.77)):0
  const approach=snack?fade(age,.12,.68):0
  const chew=snack?pulse(age,.82,.17)+.72*pulse(age,1.12,.14)+.47*pulse(age,1.36,.12):0
  const hop=play?leaps.reduce((h,[start,end])=>Math.max(h,3.8*(age-start)*(end-age)),0):0
  const crouch=play?pulse(age,.1,.1)+pulse(age,.69,.13)+.7*pulse(age,1.2,.14):0
  return {age,nuzzle,heart,star,approach,chew,hop,crouch}
 }
 return {react,advance,busy:()=>action!==undefined}
}
