import {fruitRow,wholeRow} from '../timber/woods-save.js'
import {changeFruit} from '../shops/provisions.ts'
export {fruitTrees} from '../shops/provisions.ts'
import {fruitTrees} from '../shops/provisions.ts'
import type {Settlement} from '../land/settlement.ts'

export const treeHour=60*60*1000
export const orchardStart=6,orchardCost=180
export const orchardSites=[
 [-38,3],[-32,3],[-26,3],[-38,9],[-32,9],[-26,9],
 [-38,-9],[-32,-9],[-26,-9],[-38,-3],[-32,-3],[-26,-3]
] as const
export const nearOrchard=(x:number,z:number)=>Math.abs(x+32)<8.5&&Math.abs(z)<12
export type FruitTree={kind:number,ready:number,grown:number,felled:boolean}
export type Orchard={seeds:number[],trees:(FruitTree|null)[]}
export type TreeAction='create'|'expand'|'buy'|'plant'|'pick'|'store'|'chop'
const natural=(n:number)=>Number.isSafeInteger(n)&&n>=0
export function validOrchard(raw:unknown):raw is Orchard{
 if(!raw||typeof raw!=='object'||Array.isArray(raw)||Object.keys(raw).length!==2)return false
 const {seeds,trees}=raw as Orchard
 return fruitRow(seeds)&&
  Array.isArray(trees)&&(trees.length===orchardStart||trees.length===orchardSites.length)&&trees.every(t=>t===null||
   !!t&&typeof t==='object'&&Object.keys(t).length===4&&natural(t.kind)&&t.kind<fruitTrees.length&&
   natural(t.grown)&&natural(t.ready)&&t.ready>=t.grown&&typeof t.felled==='boolean')
}
export function treeBlocks(orchard:Orchard|undefined,x:number,z:number){
 return !!orchard&&nearOrchard(x,z)&&orchardSites.some(([a,b],i)=>orchard.trees[i]&&(a-x)**2+(b-z)**2<.8**2)
}
export function treeStage(tree:FruitTree,now:number){
 if(now<tree.grown)return tree.felled?'stump':'sprout'
 return now<tree.ready?'tree':'ripe'
}
export function orchardAction(home:Settlement,action:TreeAction,slot:number,kind:number,now:number):string{
 if(!natural(now)||!natural(now+treeHour))return '시계를 확인해 줘.'
 const grove:Orchard=home.orchard??{seeds:fruitTrees.map(()=>0),trees:Array(orchardStart).fill(null)}
 if(!validOrchard(grove))return '과수원 기록을 확인해 줘.'
 grove.seeds=wholeRow(grove.seeds)
 if(action==='create'){
  home.orchard=grove
  return ''
 }
 if(action==='expand'){
  if(!home.orchard||grove.trees.length!==orchardStart)return '과수원 크기를 확인해 줘.'
  if(home.miles<orchardCost)return '마일을 조금 더 모아 줘.'
  home.miles-=orchardCost
  grove.trees.push(...Array(orchardSites.length-orchardStart).fill(null))
  return ''
 }
 if(!natural(slot)||slot>=grove.trees.length||!natural(kind)||!fruitTrees[kind])return '심을 자리와 씨앗을 확인해 줘.'
 const seed=fruitTrees[kind],tree=grove.trees[slot]
 switch(action){
  case 'buy':
   if(home.miles<seed.price||!natural(grove.seeds[kind]!+1))return '마일과 씨앗 수량을 확인해 줘.'
   home.miles-=seed.price
   grove.seeds[kind]!++
   home.orchard=grove
   return ''
  case 'plant':{
   if(tree)return '이미 나무가 자라는 자리야.'
   if(!grove.seeds[kind])return '마일 상점에서 씨앗을 먼저 사 줘.'
   const grown=now+seed.minutes*60000
   grove.seeds[kind]!--
   grove.trees[slot]={kind,grown,ready:grown,felled:false}
   return ''
  }
  case 'store':
  case 'pick':{
   if(!tree||treeStage(tree,now)!=='ripe')return '아직 열매가 익지 않았어.'
   const fruit=fruitTrees[tree.kind]!
   if(action==='store'){
    if(!changeFruit(home,tree.kind,'store'))return '과일 가방에 더 담을 수 없어.'
   }else{
    if(!natural(home.miles+fruit.sale))return '마일을 더 받을 수 없어.'
    home.miles+=fruit.sale
   }
   tree.ready=now+fruit.minutes*60000
   return ''
  }
  case 'chop':
   if(!home.axe||!tree||tree.grown>now)return '도끼와 다 자란 나무가 필요해.'
   if(!natural(home.wood+3)||!natural(home.miles+30))return '더 담을 공간이 없어.'
   tree.grown=tree.ready=now+treeHour
   tree.felled=true
   home.wood+=3
   home.miles+=30
   return ''
 }
}
