import type {Settlement} from '../../settlement.ts'
import type {Region} from '../../terrain.ts'
import {exhibit} from '../../waters.ts'
import {nearAquariumAnnex} from './aquarium-annex.ts'
export {aquariumAnnex,nearAquariumAnnex} from './aquarium-annex.ts'

export const aquariumPlans=[
 {name:'산호 전시관',species:2,miles:300,wood:6,feature:'2층 산호 수조와 바다 터널의 기증 물고기 3마리 추가'},
 {name:'별바다 아쿠아리움',species:6,miles:1200,wood:18,feature:'고래상어 유리돔과 바다 터널의 기증 물고기 3마리 추가'}
] as const
export const aquariumName=(level:number)=>aquariumPlans[level-1]?.name??'꾸익 수족관'
export function nearAquarium(id:Region,x:number,z:number){
 return nearAquariumAnnex(id,x,z)||id==='home'&&Math.abs(x-exhibit.x)<3.1&&z-exhibit.z>=2.48&&z-exhibit.z<5.9
}
export function canExpand(s:Settlement,level:number,donated:number){
 const plan=aquariumPlans[level]
 return !!plan&&(s.aquarium??0)===level&&Number.isSafeInteger(donated)&&donated>=plan.species&&s.wood>=plan.wood&&s.miles>=plan.miles
}
export function expandAquarium(s:Settlement,level:number,donated:number){
 if(!canExpand(s,level,donated))return false
 const plan=aquariumPlans[level]!
 s.wood-=plan.wood
 s.miles-=plan.miles
 s.aquarium=level+1
 return true
}
