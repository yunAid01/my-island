import {crops,rice} from '../land/settlement.ts'
import {seedPrices} from './meadow.ts'

/** What an empty bed can take. `count` is missing where seeds cost nothing, `price` stands where one is bought on the spot. */
export type SeedChoice={crop:number,name:string,count?:number,price?:number,short?:true}
/** `own` beds take a seed from the bag or buy it; the shared row gives them away, but has no paddy for rice when friends tend it too. */
export type SeedBed='own'|'free'|'shared'

export function seedChoices(bed:SeedBed,seeds:readonly number[]|undefined,miles=0):SeedChoice[]{
 if(bed!=='own')return crops.flatMap((name,crop)=>bed==='shared'&&crop===rice?[]:[{crop,name}])
 return crops.map((name,crop)=>{
  const count=seeds?.[crop]??0,price=seedPrices[crop]!
  return count?{crop,name,count}:{crop,name,count,price,...miles<price?{short:true as const}:{}}
 })
}
/** The seed sown last is offered first, so pressing the button twice sows the same again. */
export function firstChoice(list:readonly SeedChoice[],last:number){
 const at=list.findIndex(c=>c.crop===last&&!c.short)
 return at<0?Math.max(0,list.findIndex(c=>!c.short)):at
}
/** Where the keys lead: arrows go round the row, a number picks its seed at once. */
export function seedKey(code:string,at:number,size:number):{at:number,pick?:true}|undefined{
 if(!size)return
 const step=code==='ArrowRight'||code==='ArrowDown'||code==='KeyD'?1:code==='ArrowLeft'||code==='ArrowUp'||code==='KeyA'?-1:0
 if(step)return {at:(at+step+size)%size}
 const n=Number(/^(?:Digit|Numpad)([1-9])$/.exec(code)?.[1]??0)
 if(n&&n<=size)return {at:n-1,pick:true}
}
