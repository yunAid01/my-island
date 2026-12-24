// Rewards are rolled only once at confirmed success; the roll is injected for tests.
export type MileageRange=readonly [number,number]
export function rollMileage([min,max]:MileageRange,roll:number){
 const r=Number.isFinite(roll)?Math.max(0,Math.min(1,roll)):0
 return min+Math.min(max-min,Math.floor(r*(max-min+1)))
}
export function monsterMileageRange(maxHp:number):MileageRange{
 const hp=Math.max(3,Math.min(12,Math.floor(Number.isFinite(maxHp)?maxHp:3)))
 return [12+(hp-3)*3,26+(hp-3)*5]
}
export const monsterMileage=(hp:number,roll:number)=>rollMileage(monsterMileageRange(hp),roll)