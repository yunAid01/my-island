import type {Region} from './terrain.ts'

const species={
 home:['귤빛돔','달점농어','진주고래치'],
 lava:['불씨복','잿빛장어','홍련쏠배감펭'],
 ice:['눈꽃송어','빙하대구','오로라가오리'],
 amazon:['수련피라냐','이끼메기','황금아로와나'],
 desert:['모래보리멸','별사막가자미','유리해마'],
 squirrel:['도토리복','밤송이볼락','단풍잉어']
} as const
const periods=['day','night','rare'] as const
const colors=[0xf48245,0x5075b7,0xffbf30,0xe85454,0x725292,0xf54479,
 0x62c2cd,0x5276ad,0x64daba,0x95ba41,0x378476,0xe49e2e,
 0xe5a26b,0x685fb0,0x40bfc9,0x996744,0x974e51,0xe9592a]
export const fish=Object.entries(species).flatMap(([region,list],i)=>list.map((name,j)=>({
 region:region as Region,name,period:periods[j]!,color:colors[3*i+j]!,size:18+(7*i+13*j)%35
})))
export function choose(id:Region,hour:number,roll:number){
 const period=roll<.08?'rare':hour>=6&&hour<18?'day':'night'
 return fish.find(f=>f.region===id&&f.period===period)
}
export class Cast{
 readonly start:number
 readonly bite:number
 private finished=false
 constructor(start:number,roll:number){
  this.start=start
  this.bite=start+2.1+roll*2.8
 }
 phase(now:number){
  if(now<this.start+.7)return 'cast'
  if(now<this.bite)return 'wait'
  return now<this.bite+1.4?'bite':'miss'
 }
 strike(now:number){
  if(this.finished)return 'idle'
  this.finished=true
  return this.phase(now)==='bite'?'caught':'miss'
 }
}
export type Journal=Record<string,{count:number,total:number,best:number}>
export function record(book:Journal,name:string,cm:number){
 const entry=book[name]??={count:0,total:0,best:0}
 entry.count++;entry.total++;entry.best=Math.max(cm,entry.best)
}
export function release(book:Journal,name:string){
 const entry=book[name]
 if(!entry?.count)return false
 entry.count--
 return true
}
export function restore(raw:string|null):Journal{
 const book:Journal={}
 try{
  const parsed=JSON.parse(raw??'{}')
  for(const {name} of fish){
   const item=parsed?.[name]
   if(!item)continue
   const {count,total,best}=item
   if([count,total,best].every(Number.isSafeInteger)&&count>=0&&total>=count&&total>0&&best>0)
    book[name]={count,total,best}
  }
 }catch{ return {} }
 return book
}
