import type {Settlement} from './settlement.ts'

export type Wardrobe={owned:number[],wearing:number}
export type Outfit={
 id:string,name:string,note:string,color:number,trim:number,
 miles:number,wood:number,stock:number[]
}
// Index order is shared by profiles and visitors' poses. Only append new styles.
// Stock follows the settlement crop order (carrot, tomato, pumpkin, rice).
export const clothes:readonly Outfit[]=[
 {id:'default',name:'평소 옷',note:'처음 섬에 오던 날 입은 옷이야.',color:0xfff5d8,trim:0x593f32,miles:0,wood:0,stock:[0,0,0,0]},
 {id:'sailor',name:'하늘빛 세일러',note:'바닷바람을 따라 돛을 올려 볼까?',color:0x5499bd,trim:0xfff5d8,miles:90,wood:0,stock:[0,0,0,0]},
 {id:'berry',name:'딸기빛 후드',note:'잘 익은 딸기처럼 발그레한 옷이야.',color:0xd65354,trim:0xffd5bf,miles:180,wood:0,stock:[0,0,0,0]},
 {id:'apron',name:'새싹 앞치마',note:'텃밭에서 갓 딴 채소로 물들였어.',color:0x438b67,trim:0xfce4a7,miles:0,wood:2,stock:[2,1,0,0]},
 {id:'snow',name:'눈꽃 망토',note:'첫눈이 오면 어깨에 살짝 걸쳐 봐.',color:0x6866b1,trim:0xfff6db,miles:0,wood:3,stock:[0,0,1,2]},
 {id:'star',name:'별빛 축제복',note:'겨울밤 별빛을 모아 지은 축제 옷이야.',color:0x21456e,trim:0xffc559,miles:540,wood:0,stock:[0,0,0,0]}
]

export function validOutfit(index:unknown):index is number{
 return typeof index==='number'&&Number.isInteger(index)&&index>=0&&index<clothes.length
}
export function validWardrobe(raw:unknown):raw is Wardrobe{
 if(!raw||typeof raw!=='object'||Object.getPrototypeOf(raw)!==Object.prototype||
  Object.keys(raw).length!==2||!Object.hasOwn(raw,'owned')||!Object.hasOwn(raw,'wearing'))return false
 const {owned,wearing}=raw as Wardrobe
 return Array.isArray(owned)&&owned.length<=clothes.length&&Object.keys(owned).length===owned.length&&
  owned.every(validOutfit)&&owned.includes(0)&&new Set(owned).size===owned.length&&
  validOutfit(wearing)&&owned.includes(wearing)
}
export function wardrobe(raw?:unknown):Wardrobe{
 return validWardrobe(raw)?{owned:raw.owned.slice(),wearing:raw.wearing}:{owned:[0],wearing:0}
}
export function changeClothes(home:Settlement,closet:Wardrobe,index:number):boolean{
 if(!validOutfit(index)||!validWardrobe(closet)||index===closet.wearing)return false
 if(!closet.owned.includes(index)){
  const {miles,wood,stock}=clothes[index]!
  if(home.miles<miles||home.wood<wood||stock.some((n,i)=>(home.stock[i]??0)<n))return false
  home.miles-=miles
  home.wood-=wood
  stock.forEach((n,i)=>{if(n)home.stock[i]!-=n})
  closet.owned.push(index)
 }
 closet.wearing=index
 return true
}
