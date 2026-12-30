import {oreKinds,type MineBag} from '../plaza/new-town-save.js'

// 반짝이 광산. Ore, picks and odds; drawing and timing live in src/render.
// Order is part of the save: add at the end only.
export const ores=[
 {id:'stone',name:'조약돌',sell:2,color:0xa8a2ad},
 {id:'coal',name:'석탄',sell:5,color:0x3a3842},
 {id:'iron',name:'철광석',sell:12,color:0xc98b5a},
 {id:'gold',name:'금덩이',sell:42,color:0xf2c14a},
 {id:'amethyst',name:'자수정',sell:80,color:0xa877dc},
 {id:'ruby',name:'루비',sell:0,color:0xe0395a}
] as const
export const ruby=5
// `odds` are weights in a thousand, in the order of `ores`.
export const picks=[
 {name:'나무 곡괭이',note:'우직이가 처음 온 손님에게 주는 곡괭이',miles:0,needs:[0,0,0,0,0,0],hits:5,odds:[560,290,125,17,5,3]},
 {name:'돌 곡괭이',note:'단단한 강돌을 가죽끈으로 묶었어',miles:450,needs:[0,0,0,0,0,0],hits:4,odds:[480,310,165,30,10,5]},
 {name:'무쇠 곡괭이',note:'광부들이 가장 많이 쓰는 믿음직한 곡괭이',miles:1600,needs:[0,6,8,0,0,0],hits:4,odds:[390,310,215,55,22,8]},
 {name:'은빛 곡괭이',note:'가벼워서 깊은 광맥도 가뿐해',miles:4800,needs:[0,0,24,5,0,0],hits:3,odds:[298,290,260,95,47,10]},
 {name:'별똥별 곡괭이',note:'별똥별 조각을 두드려 만든 단 하나의 걸작',miles:12000,needs:[0,0,30,16,8,0],hits:2,odds:[220,260,280,148,78,14]}
] as const
export const helmet={name:'헬멧 등불',note:'어두운 곳의 반짝임을 더 잘 찾아',miles:900}
export const veinCount=12,veinRest=6*60000
export type Purse={miles:number,mine?:MineBag}
export const emptyBag=():MineBag=>({ores:Array<number>(oreKinds).fill(0),picks:[0],pick:0,lamp:false,veins:[],swings:0})
export const bagOf=(s:Purse)=>s.mine??emptyBag()
export function veinReady(s:Purse,i:number,now:number){const until=s.mine?.veins[i]??0;return until<=now||until-now>veinRest}
// A lamp finds a little more, and a long dry spell slowly turns the luck.
export function weights(bag:MineBag){
 const luck=1+Math.max(0,bag.swings-60)/30
 return picks[bag.pick]!.odds.map((w,i)=>i===ruby?w*(bag.lamp?1.3:1)*luck:i>2&&bag.lamp?w*1.25:w)
}
export function breakVein(s:Purse,i:number,now:number,random:()=>number=Math.random,bonusChance=0):number[]|undefined{
 if(!Number.isInteger(i)||i<0||i>=veinCount||!Number.isSafeInteger(now)||now<0||!Number.isSafeInteger(now+veinRest)||!veinReady(s,i,now))return undefined
 const bag=bagOf(s),odds=weights(bag),total=odds.reduce((a,b)=>a+b,0),found:number[]=[]
 const pieces=1+Number(random()<.45)+Number(bag.pick>1&&random()<.4)
 for(let n=0;n<pieces;n++){
  let at=random()*total,k=0
  while(k<odds.length-1&&at>=odds[k]!)at-=odds[k++]!
  // One ruby at most in a single vein.
  found.push(k===ruby&&found.includes(ruby)?2:k)
 }
 if(found.length<3&&Number.isFinite(bonusChance)&&bonusChance>0&&random()<Math.min(.18,bonusChance))found.push(found.find(k=>k<ruby)??0)
 if(found.some(k=>!Number.isSafeInteger(bag.ores[k]!+found.filter(n=>n===k).length))||!found.includes(ruby)&&!Number.isSafeInteger(bag.swings+1))return undefined
 for(const k of found)bag.ores[k]!++
 while(bag.veins.length<=i)bag.veins.push(0)
 bag.veins[i]=now+veinRest
 bag.swings=found.includes(ruby)?0:bag.swings+1
 s.mine=bag
 return found
}
export function pickShort(s:Purse,i:number){
 const p=picks[i]!,bag=bagOf(s)
 return {miles:s.miles<p.miles,ores:p.needs.map((n,k)=>bag.ores[k]!<n)}
}
export function buyPick(s:Purse,i:number):''|'owned'|'short'|'bad'{
 const p=picks[i];if(!p)return 'bad'
 const bag=bagOf(s);if(bag.picks.includes(i))return 'owned'
 const short=pickShort(s,i);if(short.miles||short.ores.some(Boolean))return 'short'
 s.miles-=p.miles;p.needs.forEach((n,k)=>{bag.ores[k]!-=n});bag.picks.push(i);bag.pick=i;s.mine=bag
 return ''
}
export function holdPick(s:Purse,i:number){const bag=bagOf(s);if(!bag.picks.includes(i))return false;bag.pick=i;s.mine=bag;return true}
export function buyLamp(s:Purse):''|'owned'|'short'{
 const bag=bagOf(s);if(bag.lamp)return 'owned';if(s.miles<helmet.miles)return 'short'
 s.miles-=helmet.miles;bag.lamp=true;s.mine=bag;return ''
}
export function sellOre(s:Purse,k:number,n:number){
 const ore=ores[k],bag=bagOf(s)
 if(!ore||!ore.sell||!Number.isSafeInteger(n)||n<1||bag.ores[k]!<n||!Number.isSafeInteger(s.miles+n*ore.sell))return 0
 bag.ores[k]!-=n;s.miles+=n*ore.sell;s.mine=bag
 return n*ore.sell
}
