import {ids,type Region} from '../../land/terrain.ts'
import {islands} from '../../land/islands.ts'
import {rareChance} from '../gear/bait.ts'
import {habitatFish,habitatFishAvailable,type FishContext} from './fish-diversity.js'
import {lavaFish,lavaFishSpec} from './lava-fish.ts'
import {extraFish} from './fish-expansion.js'
import {baitFish} from './bait-fish.js'
import {lured} from '../gear/isle-bait.ts'
import {rodSpec,rodRareBonus,type Rod} from '../gear/fishing-rods.ts'
const stock={
 home:['귤빛돔','달점농어','버들붕어','모래망둑','청보리송사리','달무리메기','조약돌복','수국금붕어','노을숭어','소라볼락','진주고래치','별사탕비단잉어'],
 lava:['불씨복','잿빛장어','홍옥놀래기','숯점돔','화산송사리','잿불아귀','용암지느러미','홍련쏠배감펭','불새비늘치'],
 ice:['눈꽃송어','빙하대구','눈송이복','고드름장어','백설가자미','청빙농어','눈별산천어','오로라가오리','빙정왕연어'],
 amazon:['수련피라냐','이끼메기','초록디스커스','덩굴장어','왕잎구피','정글가아','꽃잎시클리드','황금아로와나','비취왕가오리'],
 desert:['모래보리멸','별사막가자미','오아시스송사리','사금메기','낙타혹돔','노을모래치','야자잎구피','유리해마','신기루황제잉어'],
 squirrel:['도토리복','밤송이볼락','개암열매돔','잣송이장어','호두금붕어','갈잎농어','솔방울망둑','단풍잉어','왕도토리비늘치'],
 sky:['깃털피라미','무지개돔','솜털복','돌풍은어','새벽비늘치','우박쏘가리','산들바람잉어','천둥가오리','금빛날개돛새치'],
 moon:['별똥송사리','달토끼복','월석붕어','푸른혜성치','운석망둑','분화구대구','은하정어리','개기월식가오리','별자리용어'],
 deep:['심연초롱어','푸른리본장어','검은점해마','진주복','유령가오리','눈먼동굴치','홍산호돔','심해왕실러캔스','수정투명아귀']
} as const
const colors=[0xf48245,0x5075b7,0xfab355,0xcb6686,0x319cb9,0x8472b4,0x90b441,0x476aa1,0xdf6244,0x468572,0xffbd32,0xb877dd]
const legacyFish=ids.flatMap((region,i)=>{
 const list=region==='home'?stock.home:[...islands[region].fish,...stock[region]]
 return list.map((name,j)=>({region,name,period:j>=10?'rare':j%2?'night':'day',
  color:colors[(j+i*5)%12]!,size:14+(7*i+13*j)%47+(j>=10?32:0)}))
})
export const fish=[...legacyFish,...extraFish.map(f=>({region:f.region as Region,name:String(f.name),period:String(f.period),color:Number(f.color),size:Number(f.size)})),...[...lavaFish,...baitFish].map(({region,name,period,color,size})=>({region,name,period:String(period),color,size}))]
export type FishingWater='sea'|'lake'|'pool'|'deep'|'net'|'any'|'lava'
const rodCost=(id:Rod)=>rodSpec(id).cost
const extraByName=new Map(extraFish.map(f=>[f.name,f]))
const habitatByName=new Map(habitatFish.map(f=>[f.name,f]))
export const habitatSpec=(name:string)=>habitatByName.get(name)
const baitByName=new Map(baitFish.map(f=>[f.name,f.bait]))
/** The island bait this fish insists on, if any. */
export const baitFor=(name:string)=>baitByName.get(name)
export const isLavaFish=(name:string)=>!!lavaFishSpec(name)
export function fishRequirement(name:string){
 if(isLavaFish(name))return {rod:'lava' as const,habitat:'lava' as const}
 const entry=extraByName.get(name)
 if(entry?.rod)return {rod:entry.rod,habitat:entry.habitat}
 if(entry&&entry.size>=100&&entry.period==='rare')
  return {rod:'star' as const,habitat:entry.region==='amazon'?'fresh' as const:undefined}
 return undefined
}
export function canCatch(name:string,rod:Rod,water:FishingWater){
 if(isLavaFish(name))return rod==='lava'&&water==='lava'
 if(baitByName.has(name))return false // only chooseLured brings these up
 if(water==='lava'||rod==='lava')return false
 const physical=habitatSpec(name)
 if(physical&&water!=='any'&&water!==physical.water)return false
 const requirement=fishRequirement(name)
 if(!requirement)return true
 if(water==='net'||rodCost(rod)<rodCost(requirement.rod))return false
 const habitat=requirement.habitat
 return water==='any'||!habitat||habitat===water||habitat==='fresh'&&(water==='lake'||water==='pool')
}
// Bait and rod bonuses are independent additions to the ordinary worm rate.
export const catchRarity=(bait=0,rod:Rod='basic',water:FishingWater='any')=>water==='net'?rareChance(0):Math.min(.45,rareChance(bait)+rodRareBonus(rod))
export function choose(id:Region,hour:number,roll:number,bait=0,rod:Rod='basic',water:FishingWater='any',context?:FishContext,localRareBonus=0){
 if(water==='lava'&&(id!=='lava'||rod!=='lava')||rod==='lava'&&water!=='lava')return undefined
 const chance=Math.min(.45,catchRarity(bait,rod,water)+(water==='net'||!Number.isFinite(localRareBonus)?0:Math.max(0,Math.min(.12,localRareBonus))))
 const period=roll<chance?'rare':hour>=6&&hour<18?'day':'night'
 const pool=fish.filter(f=>{
  const extra=habitatSpec(f.name)
  return f.region===id&&f.period===period&&canCatch(f.name,rod,water)&&(!extra||habitatFishAvailable(extra,hour,context))
 })
 const u=period==='rare'?roll/chance:(roll-chance)/(1-chance)
 return pool[Math.min(pool.length-1,Math.floor(u*pool.length))]!
}
/** A cast with an island bait: usually one of its own fish, otherwise what a worm would catch. */
export function chooseLured(bait:string,id:Region,hour:number,roll:number,rod:Rod='basic',water:FishingWater='any',context?:FishContext,localRareBonus=0){
 const {name,rest}=lured(bait,hour,roll,rod)
 return name?fish.find(f=>f.name===name)!:choose(id,hour,rest,0,rod,water,context,localRareBonus)
}
export function donate(book:Journal,name:string){
 if(book[name]?.donated||!release(book,name))return false
 book[name]!.donated=true
 return true
}
export class Cast{
 readonly start:number
 readonly bite:number
 private finished=false
 private readonly bonusSeconds:number
 constructor(start:number,roll:number,bonusSeconds=0){
  this.bonusSeconds=bonusSeconds
  this.start=start
  this.bite=start+2.1+roll*2.8
 }
 phase(now:number){
  if(now<this.start+.7)return 'cast'
  if(now<this.bite)return 'wait'
  return now<this.bite+1.4+Math.max(0,Math.min(1.17,Number.isFinite(this.bonusSeconds)?this.bonusSeconds:0))?'bite':'miss'
 }
 strike(now:number){
  if(this.finished)return 'idle'
  this.finished=true
  return this.phase(now)==='bite'?'caught':'miss'
 }
}
export type Journal=Record<string,{count:number,total:number,best:number,donated?:boolean}>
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
    book[name]={count,total,best,...(item.donated===true&&count<total?{donated:true}:{})}
  }
 }catch{ return {} }
 return book
}
