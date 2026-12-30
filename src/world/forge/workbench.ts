import {chosenRare} from './rare-weapons.ts'
import {isWeapon,type Weapon} from './equipment.ts'
import type {Settlement} from '../land/settlement.ts'

export const recipes=[
 {id:'axe',name:'도끼',wood:1,miles:20},
 {id:'can',name:'물뿌리개',wood:1,miles:12},
 {id:'sword',name:'강화 별빛 검',wood:3,miles:45},
 {id:'spear',name:'강화 파도 창',wood:4,miles:35}
] as const
type Plan=typeof recipes[number]

export function validForged(value:unknown):value is Weapon[]{
 return Array.isArray(value)&&value.length<=2&&value.every(isWeapon)&&new Set(value).size===value.length
}
export function availability(s:Settlement,{id,wood,miles}:Plan){
 if(isWeapon(id)?s.forged?.includes(id):s[id])return '보유 중'
 if(s.wood<wood||s.miles<miles)return '재료 부족'
 return ''
}
export function craft(s:Settlement,id:string){
 const plan=recipes.find(p=>p.id===id)
 if(!plan||availability(s,plan))return false
 const item=plan.id
 if(isWeapon(item))s.forged=[...(s.forged??[]),item]
 else s[item]=true
 s.wood-=plan.wood
 s.miles-=plan.miles
 return true
}

// Hollow duels have their own timed hit rules. This perk is for outdoor encounters.
export function fieldPower(s:Settlement,weapon:Weapon){
 return 1+Number(!!s.gear[1])+Number(!!s.forged?.includes(weapon))+Number(!!chosenRare(s,weapon))
}
