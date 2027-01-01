import type {Settlement} from '../land/settlement.ts'
import {rubyClothes,seasonClothes} from './season-clothes.ts'
import {isleClothes} from '../far-isles/wares.ts'
import {designerClothes,hatless,soloHat,laterDesigner} from './designer-clothes.ts'

export type Wardrobe={owned:number[],wearing:number,hat?:number}
export type Outfit={
 id:string,name:string,note:string,color:number,trim:number,
 miles:number,wood:number,stock:number[],ruby?:number
}
// Index order is shared by profiles and visitors' poses. Only append new styles.
// Stock follows the settlement crop order (carrot, tomato, pumpkin, rice).
export const clothes:readonly Outfit[]=[
 {id:'default',name:'평소 옷',note:'처음 섬에 오던 날 입은 옷이야.',color:0xfff5d8,trim:0x593f32,miles:0,wood:0,stock:[0,0,0,0]},
 {id:'sailor',name:'하늘빛 세일러',note:'바닷바람을 따라 돛을 올려 볼까?',color:0x5499bd,trim:0xfff5d8,miles:90,wood:0,stock:[0,0,0,0]},
 {id:'berry',name:'딸기빛 후드',note:'잘 익은 딸기처럼 발그레한 옷이야.',color:0xd65354,trim:0xffd5bf,miles:180,wood:0,stock:[0,0,0,0]},
 {id:'apron',name:'새싹 앞치마',note:'텃밭에서 갓 딴 채소로 물들였어.',color:0x438b67,trim:0xfce4a7,miles:0,wood:2,stock:[2,1,0,0]},
 {id:'snow',name:'눈꽃 망토',note:'첫눈이 오면 어깨에 살짝 걸쳐 봐.',color:0x6866b1,trim:0xfff6db,miles:0,wood:3,stock:[0,0,1,2]},
 {id:'star',name:'별빛 축제복',note:'겨울밤 별빛을 모아 지은 축제 옷이야.',color:0x21456e,trim:0xffc559,miles:540,wood:0,stock:[0,0,0,0]},
 {id:'blossom',name:'꽃비 원피스',note:'살랑살랑 꽃잎이 흩날리는 치맛단이야.',color:0xf788a1,trim:0xffe8ce,miles:220,wood:0,stock:[0,0,0,0]},
 {id:'honey',name:'꿀벌 멜빵',note:'등에 작은 날개 한 쌍을 달았어. 붕붕!',color:0xffb835,trim:0x54342b,miles:0,wood:2,stock:[3,0,1,0]},
 {id:'rain',name:'개구리 우비',note:'비가 오면 후드 위 두 눈이 더 반짝여.',color:0x58ad65,trim:0xe5f577,miles:160,wood:0,stock:[0,0,0,0]},
 {id:'surf',name:'파도 래시가드',note:'파도를 닮은 줄무늬에 물안경까지 챙겼어.',color:0x148da8,trim:0x96f4e0,miles:240,wood:0,stock:[0,0,0,0]},
 {id:'melon',name:'수박 피크닉',note:'시원한 수박 한 조각을 주머니에 수놓았어.',color:0xfb6965,trim:0x186741,miles:0,wood:3,stock:[0,4,0,1]},
 {id:'lantern',name:'여름밤 나들이',note:'뒤돌아보면 커다란 매듭이 보여. 불꽃놀이 보러 갈까?',color:0x454598,trim:0xff9b50,miles:0,wood:4,stock:[1,1,2,2]},
 {id:'acorn',name:'도토리 조끼',note:'도토리 모자에 토리가 잎사귀를 꽂아 줬어.',color:0xa26339,trim:0xf1bd71,miles:0,wood:2,stock:[2,0,2,0]},
 {id:'witch',name:'호박 마법사',note:'휘어진 모자 끝에는 호박빛 별이 달려 있어.',color:0x5e3774,trim:0xff8d21,miles:0,wood:5,stock:[0,1,5,1]},
 {id:'detective',name:'단풍 탐정복',note:'낙엽 사이 발자국을 따라가 보자. 단서는 수첩에 쏙!',color:0xc28b53,trim:0x713723,miles:420,wood:0,stock:[0,0,0,0]},
 {id:'ski',name:'빙하 스키복',note:'도톰한 누빔 패딩과 노을빛 고글로 설원에 나설 준비 끝!',color:0x6086cd,trim:0xbdeef9,miles:510,wood:0,stock:[0,0,0,0]},
 {id:'santa',name:'산타 코트',note:'보송보송 흰 털이 달린 코트야. 오늘은 내가 산타!',color:0xce303f,trim:0xfff1df,miles:360,wood:0,stock:[0,0,0,0]},
 {id:'deer',name:'루돌프 니트',note:'나뭇가지 뿔과 방울 목도리를 두르면 딸랑딸랑!',color:0x935331,trim:0xd42d37,miles:0,wood:4,stock:[3,3,1,1]},
 ...seasonClothes,
 ...rubyClothes,
 ...designerClothes,
 ...isleClothes,
 ...laterDesigner
]

// Rubies come only from the mine; the sixth pocket of the ore bag holds them.
export const rubiesOf=(home:Pick<Settlement,'mine'>)=>home.mine?.ores[5]??0
export function validOutfit(index:unknown):index is number{
 return typeof index==='number'&&Number.isInteger(index)&&index>=0&&index<clothes.length
}
export function validWardrobe(raw:unknown):raw is Wardrobe{
 if(!raw||typeof raw!=='object'||Object.getPrototypeOf(raw)!==Object.prototype||
  Object.keys(raw).length!==(Object.hasOwn(raw,'hat')?3:2)||!Object.hasOwn(raw,'owned')||!Object.hasOwn(raw,'wearing'))return false
 const {owned,wearing,hat}=raw as Wardrobe
 return Array.isArray(owned)&&owned.length<=clothes.length&&Object.keys(owned).length===owned.length&&
  owned.every(validOutfit)&&owned.includes(0)&&new Set(owned).size===owned.length&&
  validOutfit(wearing)&&owned.includes(wearing)&&(!Object.hasOwn(raw,'hat')||validOutfit(hat)&&owned.includes(hat))
}
export function wardrobe(raw?:unknown):Wardrobe{
 return validWardrobe(raw)?{owned:raw.owned.slice(),wearing:raw.wearing,...(raw.hat!==undefined?{hat:raw.hat}:{})}:{owned:[0],wearing:0}
}
export function chooseHat(closet:Wardrobe,index:number){
 if(!validWardrobe(closet)||!validOutfit(index)||hatless(clothes[index])||!closet.owned.includes(index))return false
 if(index===closet.wearing)delete closet.hat
 else closet.hat=index
 return true
}
/** The hat that stays on over a set: a hat bought on its own goes with clothes that bring none. */
export const keptHat=(closet:Wardrobe,index:number)=>index===closet.wearing||soloHat(clothes[closet.hat??0])&&(!index||hatless(clothes[index]))?closet.hat:undefined
export function changeClothes(home:Settlement,closet:Wardrobe,index:number):boolean{
 if(!validOutfit(index)||!validWardrobe(closet)||index===(soloHat(clothes[index])?closet.hat:closet.wearing))return false
 if(!closet.owned.includes(index)){
  const {miles,wood,stock,ruby=0}=clothes[index]!
  if(rubiesOf(home)<ruby||home.miles<miles||home.wood<wood||stock.some((n,i)=>(home.stock[i]??0)<n))return false
  home.miles-=miles
  home.wood-=wood
  if(ruby)home.mine={...home.mine!,ores:home.mine!.ores.map((n,i)=>i===5?n-ruby:n)}
  stock.forEach((n,i)=>{if(n)home.stock[i]!-=n})
  closet.owned.push(index)
 }
 if(soloHat(clothes[index])){closet.hat=index;return true}
 if(keptHat(closet,index)===undefined)delete closet.hat
 closet.wearing=index
 return true
}
