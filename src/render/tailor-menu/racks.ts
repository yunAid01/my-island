// Which rack a set hangs on.
import {clothes} from '../../world/player-clothes.ts'
import {seasons,type SeasonOutfit} from '../../world/season-clothes.ts'

// Six everyday sets, then the older seasonal sets beside the new collections.
export function rackOf(i:number){
 if(i<6)return 0
 if(i<18)return 1+Math.floor((i-6)/3)
 return 1+(clothes[i] as SeasonOutfit).season
}
export const gradeOf=(i:number)=>i<18?(i<6?0:1):(clothes[i] as SeasonOutfit).grade
export const rackNames=['기본',...seasons,'루비'] as const
export const racks=rackNames.map((_,r)=>clothes.map((_,i)=>i).filter(i=>rackOf(i)===r).sort((a,b)=>gradeOf(a)-gradeOf(b)||a-b))
export const rackItems=(rack:number)=>racks[rack]!
