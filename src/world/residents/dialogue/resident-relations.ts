const day=86_400_000
const koreanDay=(ms:number)=>Math.floor((ms+9*3_600_000)/day)
export const stages=['어색한 사이','아는 이웃','친해지는 중','친구','절친'] as const
const person=(n:number)=>Number.isInteger(n)&&n>=0&&n<5
const pairKey=(a:number,b:number)=>[a,b].sort((x,y)=>x-y).join('-')
export function initialStage(a:number,b:number){
 return (a<3)===(b<3)?3:0
}
type Encounter={visits:number,cycle:number}
export function relationshipLedger(raw:unknown={}){
 const entries:Record<string,Encounter>={}
 if(raw&&typeof raw==='object')for(let a=0;a<5;a++)for(let b=a+1;b<5;b++){
  const key=pairKey(a,b),v=(raw as Record<string,Encounter>)[key]
  if(v&&Number.isInteger(v.visits)&&v.visits>=0&&v.visits<=4&&Number.isSafeInteger(v.cycle)&&v.cycle>=0)
   entries[key]={visits:v.visits,cycle:v.cycle}
 }
 return {
  stage(a:number,b:number){return person(a)&&person(b)&&a!==b?Math.min(4,initialStage(a,b)+(entries[pairKey(a,b)]?.visits??0)):0},
  observe(members:readonly number[],cycle:number){
   if(!Number.isSafeInteger(cycle)||cycle<0)return false
   const group=[...new Set(members.filter(person))];let changed=false
   for(let i=0;i<group.length;i++)for(let j=i+1;j<group.length;j++){
    const a=group[i]!,b=group[j]!,key=pairKey(a,b),old=entries[key]
    if(old&&old.cycle>=cycle||initialStage(a,b)+(old?.visits??0)>=4)continue
    entries[key]={visits:(old?.visits??0)+1,cycle};changed=true
   }
   return changed
  },
  snapshot(){return Object.fromEntries(Object.entries(entries).map(([k,v])=>[k,{...v}]))}
 }
}
export type Greetings=Record<string,number>
export function recordGreeting(previous:Greetings,actor:string,resident:string,now:number):Greetings{
 return {...Object.fromEntries(Object.entries(previous).filter(([,time])=>Number.isFinite(time)&&time<=now&&now-time<=7*day)),[actor+'/'+resident]:now}
}
export function priorGreeting(logs:Greetings,actor:string,resident:string,now:number){
 const before=logs[actor+'/'+resident]
 if(!Number.isFinite(before)||before===undefined||before>now||now-before>7*day)return
 const days=koreanDay(now)-koreanDay(before)
 return days===1?'어제':days>1?'저번에':undefined
}
export const relationshipDay=koreanDay
