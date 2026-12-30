import type {Region} from '../land/terrain.ts'
type Island=Exclude<Region,'home'>
export type LootTier='normal'|'heavy'|'chief'
export type LootKind='material'|'decoration'|'blueprint'|'pet'
type Row=readonly [string,string]
type Family=readonly [Row,Row,Row,Row]
// Original island-specific objects; blueprints are collectibles until crafting is wired.
const families:Record<Island,Family>={
 lava:[['ember-shard','불씨 결정'],['lava-lantern','용암 랜턴'],['obsidian-plan','흑요석 공방 설계도'],['ember-charm','불꽃 펫 장식']],
 sky:[['cloud-thread','구름실'],['sky-chime','바람 종'],['floating-garden-plan','하늘 정원 설계도'],['cloud-charm','구름 펫 장식']],
 ice:[['frost-crystal','서리 결정'],['ice-globe','눈꽃 스노글로브'],['ice-lodge-plan','얼음 별장 설계도'],['snow-scarf','눈꽃 펫 스카프']],
 amazon:[['vine-fiber','덩굴 섬유'],['orchid-lamp','난초 램프'],['jungle-hut-plan','정글 쉼터 설계도'],['leaf-charm','잎사귀 펫 장식']],
 deep:[['coral-bead','산호 구슬'],['shell-lamp','조개 조명'],['coral-tank-plan','산호 수조 설계도'],['pearl-collar','진주 펫 목걸이']],
 desert:[['sun-sand','태양 모래'],['sand-hourglass','황금 모래시계'],['oasis-plan','오아시스 정원 설계도'],['sun-bandana','햇빛 펫 스카프']],
 squirrel:[['acorn-shell','도토리 껍질'],['acorn-stool','도토리 의자'],['treehouse-plan','나무 집 설계도'],['acorn-charm','도토리 펫 장식']],
 moon:[['moon-dust','별빛 가루'],['moon-lamp','보름달 조명'],['observatory-plan','천문대 설계도'],['star-charm','별빛 펫 장식']]
}
const kinds:readonly LootKind[]=['material','decoration','blueprint','pet']
export const lootItems=Object.freeze(Object.fromEntries(Object.entries(families).flatMap(([region,rows])=>
 rows.map(([id,name],i)=>[id,Object.freeze({id,name,region:region as Island,kind:kinds[i]!})]))))
export type LootDrop={id:string,quantity:number}
export const lootOdds:Readonly<Record<LootTier,readonly number[]>>=Object.freeze({
 normal:Object.freeze([.45,.08,.02,.005]),heavy:Object.freeze([.50,.18,.05,.02]),chief:Object.freeze([.48,.26,.14,.05])
})
export function rollBonusLoot(region:Region,tier:LootTier,roll:number,amountRoll:number):LootDrop|null{
 if(!Object.hasOwn(families,region)||!Object.hasOwn(lootOdds,tier)||![roll,amountRoll].every(r=>Number.isFinite(r)&&r>=0&&r<1))return null
 const row=families[region as Island],odds=lootOdds[tier]
 let target=roll
 for(let i=0;i<odds.length;i++){
  if(target<odds[i]!){
   const range=tier==='chief'?3:tier==='heavy'?2:1
   return {id:row[i]![0],quantity:i===0?range+Math.floor(amountRoll*range):1}
  }
  target-=odds[i]!
 }
 return null
}