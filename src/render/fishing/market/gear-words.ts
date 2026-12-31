import {catchRarity} from '../../../world/fishing/catalog/fishing.ts'
import {calmPer,hurryPer} from '../../../world/fishing/encounter/nibbles.ts'
import {rodLandmarkTier,type rods} from '../../../world/fishing/gear/fishing-rods.ts'
const percent=(n:number)=>Math.round(n*1000)/10
/** What a rod does for whoever holds it, with the bait they carry now. */
export const rodWords=(rod:typeof rods[number],bait:number)=>(rod.window?'풍덩 +'+rod.window.toFixed(2)+'초 · 희귀 +'+percent(rod.rare)+'%p':'기본 장비')+' · 현재 미끼 '+percent(catchRarity(bait,rod.id))+'% · '+rodLandmarkTier(rod.id)
export const tackleHeading={float:'찌 · 풍덩을 놓치지 않기',reel:'릴 · 물고기를 빨리 부르기',line:'낚싯줄 · 간 보기 줄이기',net:'뜰채 · 쉬운 채집 그대로'} as const
export function tackleWords(slot:keyof typeof tackleHeading,bonus:number){
 if(slot==='net')return '외형 선택 · 채집 방식 동일'
 if(!bonus)return '기본 장비'
 return slot==='float'?'풍덩 +'+bonus.toFixed(2)+'초':slot==='line'?'간 보기 '+percent(bonus*calmPer)+'% 줄어듦':'물고기가 '+percent(bonus*hurryPer)+'% 빨리 다가옴'
}
