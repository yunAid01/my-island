import {isWeapon,type Tool,type Weapon} from './equipment.ts'
import type {IslandId} from '../land/islands.ts'
import type {Settlement} from '../land/settlement.ts'
import {logBook} from '../nature/forage.ts'

export const rarePlans={
 lava:{name:'불꽃 화룡검',type:'sword',perk:'반격 피해 +1'},
 sky:{name:'번개 깃털창',type:'spear',perk:'이동 속도 +12%'},
 ice:{name:'빙하 결정창',type:'spear',perk:'공격 예고 시간 +0.2초'},
 deep:{name:'진주 삼지창',type:'spear',perk:'사거리 +0.6m'},
 moon:{name:'별무리 검',type:'sword',perk:'회피 무적 시간 +0.15초'},
 amazon:{name:'가시덩굴 검',type:'sword',perk:'다음 라운드에 체력 1 회복'},
 desert:{name:'모래초승달 검',type:'sword',perk:'회피 대기 시간 0.2초 단축'},
 squirrel:{name:'황금 도토리창',type:'spear',perk:'최대 체력 +2'}
} as const satisfies Record<IslandId,{name:string,type:Weapon,perk:string}>
// Existing forged item IDs are kept, so an already-owned relic never needs
// to be recrafted. Recipe ranks express rarity/effort, not extra hit power.
export const forgeTiers={
 low:{label:'초급',wins:1,wood:3,miles:80,timber:1},
 mid:{label:'중급',wins:2,wood:5,miles:150,timber:2},
 high:{label:'상급',wins:3,wood:8,miles:260,timber:3}
} as const
export const islandForgeTier={
 squirrel:'low',desert:'low',sky:'low',amazon:'mid',ice:'mid',lava:'mid',deep:'high',moon:'high'
} as const satisfies Record<IslandId,keyof typeof forgeTiers>
export function forgeRecipe(id:IslandId){
 const tier=islandForgeTier[id],materialIndex=logBook.findIndex(log=>log.id===id)
 return {...forgeTiers[tier],tier,materialIndex,material:logBook[materialIndex]!.name}
}
export function forgeTimber(s:Settlement,id:IslandId){
 const value=s.forage?.timber[forgeRecipe(id).materialIndex]??0
 return Number.isSafeInteger(value)&&value>=0?value:0
}
export type RareRack={owned:IslandId[],sword:IslandId|null,spear:IslandId|null}
function known(value:unknown):value is IslandId{
 return typeof value==='string'&&Object.hasOwn(rarePlans,value)
}
export function fits(id:unknown,tool:Tool|undefined):id is IslandId{
 return known(id)&&rarePlans[id].type===tool
}
export function validRack(v:unknown):v is RareRack{
 if(!v||typeof v!=='object'||Object.getPrototypeOf(v)!==Object.prototype||Reflect.ownKeys(v).length!==3)return false
 const {owned,sword,spear}=v as RareRack
 return Array.isArray(owned)&&owned.length<=8&&Object.keys(owned).length===owned.length&&owned.every(known)&&new Set(owned).size===owned.length&&
  (sword===null||fits(sword,'sword')&&owned.includes(sword))&&(spear===null||fits(spear,'spear')&&owned.includes(spear))
}
type Stock={relics?:RareRack}
export function chosenRare(s:Stock,tool:Tool|undefined){
 return isWeapon(tool)?s.relics?.[tool]??undefined:undefined
}
export function selectRare(s:Stock,tool:Weapon,id:IslandId|null){
 if(!s.relics||!isWeapon(tool)||id!==null&&(!fits(id,tool)||!s.relics.owned.includes(id)))return false
 s.relics[tool]=id
 return true
}
export function forgeReason(s:Settlement,id:IslandId,wins:number){
 if(!known(id))return '제작소를 확인해 줘.'
 if(s.relics?.owned.includes(id))return '이미 만든 무기예요.'
 const recipe=forgeRecipe(id)
 if(!Number.isSafeInteger(wins)||wins<recipe.wins)return '이 섬의 던전을 '+recipe.wins+'번 클리어해 줘.'
 if(forgeTimber(s,id)<recipe.timber)return recipe.material+' '+recipe.timber+'개를 모아 와 줘.'
 if(s.wood<recipe.wood||s.miles<recipe.miles)return '모자란 재료를 더 모아 와 줘.'
 return ''
}
export function forgeRare(s:Settlement,id:IslandId,wins:number){
 const error=forgeReason(s,id,wins)
 if(error)return error
 const recipe=forgeRecipe(id)
 s.wood-=recipe.wood
 s.miles-=recipe.miles
 s.forage!.timber[recipe.materialIndex]!-=recipe.timber
 s.relics??={owned:[],spear:null,sword:null}
 s.relics.owned.push(id)
 selectRare(s,rarePlans[id].type,id)
 return ''
}
