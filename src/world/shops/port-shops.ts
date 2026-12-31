import {buyWorms} from './provisions.ts'
import {harbor} from '../harbor/harbor.ts'
import type {Region} from '../land/terrain.ts'
import type {Settlement} from '../land/settlement.ts'

function stall(name:string,gift:string,price:number,pack:string,cost:number,wood:number,worms:number,crop:number,offer:number){
 return {name,gift,price,pack,cost,wood,worms,crop,offer}
}
export const stores={
 home:stall('갈매기 선용품점','닻',12,'첫 항해 꾸러미',18,1,2,0,32),
 lava:stall('불씨 대장간','흑요석 망치',24,'숯가마 장작',34,5,0,2,64),
 sky:stall('구름 우체국','날개 편지',20,'항공 소포',23,2,2,1,47),
 ice:stall('눈꽃 빙어점','눈 결정',18,'빙어낚시 미끼',16,0,5,0,38),
 amazon:stall('잎새 수상시장','왕수련',22,'밀림 탐험 상자',32,3,3,2,61),
 deep:stall('산호 진주방','분홍 진주',28,'심해낚시 미끼',28,0,9,1,52),
 desert:stall('노을 대상단','황금 램프',26,'오아시스 보급품',29,4,1,1,49),
 squirrel:stall('도토리 방앗간','도토리',16,'참나무 장작',20,3,0,2,68),
 moon:stall('달빛 역매점','초승달 승차권',30,'은하 특급 수하물',36,2,6,0,42)
} satisfies Record<Region,ReturnType<typeof stall>>
// At 리스항구 the very end of the pier belongs to the ship: the stall stands far
// enough inland that Space means one thing only wherever you are.
export function counter(id:Region,seed:number){
 const {x,y,end}=harbor(id,seed)
 return {x:x+.9,y,z:end-(id==='home'?11.05:4.5)}
}
export function atCounter(id:Region,seed:number,p:{x:number,y:number,z:number}){
 const c=counter(id,seed)
 return Math.abs(p.y-c.y)<.85&&Math.hypot(p.x-c.x,p.z-c.z)<2.05
}
/** On a short pier the guide stands beside the stall: Space goes to the nearer of the two. */
export function stallNearer(id:Region,seed:number,p:{x:number,y:number,z:number},other:number){
 const c=counter(id,seed)
 return atCounter(id,seed,p)&&Math.hypot(p.x-c.x,p.z-c.z)<other
}
export function trade(s:Settlement,id:Region,kind:'gift'|'supply'|'sell'|'bait'){
 if(kind==='bait')return buyWorms(s,1)
 const item=stores[id]
 if(kind==='gift'){
  if(s.badges.includes(id)||s.miles<item.price)return false
  s.miles-=item.price;s.badges.push(id)
 }else if(kind==='supply'){
  if(s.miles<item.cost)return false
  s.miles-=item.cost;s.wood+=item.wood;s.worms+=item.worms
 }else if(kind==='sell'){
  if(!s.stock[item.crop])return false
  s.stock[item.crop]!--;s.miles+=item.offer
 }else return false
 return true
}
