// Rewards are rolled only once at confirmed success; the roll is injected for tests.
export type MileageRange=readonly [number,number]
export function rollMileage([min,max]:MileageRange,roll:number,bias=1){
 const r=Number.isFinite(roll)?Math.max(0,Math.min(1,roll)):0
 const skewed=Number.isFinite(bias)&&bias>1?1-(1-r)**bias:r
 return min+Math.min(max-min,Math.floor(skewed*(max-min+1)))
}
export function monsterMileageRange(maxHp:number):MileageRange{
 const hp=Math.max(3,Math.min(12,Math.floor(Number.isFinite(maxHp)?maxHp:3)))
 return [12+(hp-3)*3,26+(hp-3)*5]
}
export const bonusMileage=([min,max]:MileageRange,miles:number)=>max>min&&miles>=min+Math.ceil((max-min)*.8)
export const monsterMileage=(hp:number,roll:number)=>rollMileage(monsterMileageRange(hp),roll,hp>=10?1.55:hp>=6?1.25:1)