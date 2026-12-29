import {houseDuration,housePrice,paintPalette} from './catalog.ts'
export type House={worldId:string,owner:string,level:0|1|2|3,paint:number,balance:number,job?:{level:1|2|3,finishedAt:number},revision:number}
type Input={worldId:string,actor:string,revision:number,now:number}
export function homeAction(h:House,input:Input,action:{type:'upgrade'|'finish'}|{type:'paint',color:number}):House|null{
 if(input.worldId!==h.worldId||input.actor!==h.owner||input.revision!==h.revision||!Number.isSafeInteger(input.now)||input.now<0)return null
 const rev=h.revision+1
 if(action.type==='paint'){
  if(!paintPalette.some(c=>c===action.color))return null
  return {...h,paint:action.color,revision:rev}
 }
 if(action.type==='upgrade'){
  if(h.level===3||h.job)return null
  const level=h.level+1 as 1|2|3,price=housePrice[level],finishedAt=input.now+houseDuration[level]
  if(!Number.isSafeInteger(finishedAt)||h.balance<price)return null
  return {...h,balance:h.balance-price,job:{level,finishedAt},revision:rev}
 }
 if(!h.job||input.now<h.job.finishedAt)return null
 const {job,...rest}=h
 return {...rest,level:job.level,revision:rev}
}
export type FishLocation='bag'|'personal'|'public'
export type Fish={id:string,species:string,owner:string,location:FishLocation}
export type FishLedger={worldId:string,fish:readonly Fish[],revision:number}
export function moveFish(ledger:FishLedger,input:Input,id:string,to:FishLocation):FishLedger|null {
 if(ledger.worldId!==input.worldId||ledger.revision!==input.revision||!['bag','personal','public'].includes(to))return null
 const fish=ledger.fish.find(f=>f.id===id)
 if(!fish||fish.owner!==input.actor||fish.location===to||fish.location==='public')return null
 if(to==='personal'&&ledger.fish.filter(f=>f.owner===fish.owner&&f.location==='personal').length>=8)return null
 return {...ledger,revision:ledger.revision+1,fish:ledger.fish.map(f=>f.id===id?{...f,location:to}:f)}
}
