import {crops,rice} from '../land/settlement.ts'

/** What an empty bed can take. `count` is missing where seeds cost nothing. */
export type SeedChoice={crop:number,name:string,count?:number,pond?:true}
/** `own` beds use up bought seeds; the village beds give theirs away, but the shared ones have no paddy for rice. */
export type SeedBed='own'|'village'|'shared'

export function seedChoices(bed:SeedBed,seeds:readonly number[]|undefined):SeedChoice[]{
 if(bed==='own')return crops.map((name,crop)=>({crop,name,count:seeds?.[crop]??0})).filter(c=>c.count>0)
 return crops.map((name,crop)=>bed==='shared'&&crop===rice?{crop,name,pond:true}:{crop,name})
}
/** The seed sown last is offered first, so pressing the button twice sows the same again. */
export const firstChoice=(list:readonly SeedChoice[],last:number)=>Math.max(0,list.findIndex(c=>c.crop===last))
/** Where the keys lead: arrows go round the row, a number picks its seed at once. */
export function seedKey(code:string,at:number,size:number):{at:number,pick?:true}|undefined{
 if(!size)return
 const step=code==='ArrowRight'||code==='ArrowDown'||code==='KeyD'?1:code==='ArrowLeft'||code==='ArrowUp'||code==='KeyA'?-1:0
 if(step)return {at:(at+step+size)%size}
 const n=Number(/^(?:Digit|Numpad)([1-9])$/.exec(code)?.[1]??0)
 if(n&&n<=size)return {at:n-1,pick:true}
}
