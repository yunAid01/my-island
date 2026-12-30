import type {Specialty,Weather} from './specialty-craft.ts'
import {islandIds,tiers} from './gear.ts'
import type {Region} from '../land/terrain.ts'
import type {Settlement} from '../land/settlement.ts'
import {mineOre} from './distinct-tools.ts'
type Context={region:Region,weather:Weather,hour:number}
const climate={lava:'heat',sky:'wind',ice:'snow',amazon:'rain',deep:'clear',desert:'dust',squirrel:'clear',moon:'night'} as const
const aptitude={lava:[.10,.25,.23],sky:[.08,.40,.20],ice:[.11,.30,.26],amazon:[.14,.52,.32],deep:[.09,.26,.44],desert:[.12,.39,.24],squirrel:[.20,.41,.27],moon:[.13,.49,.34]} as const
export function nativeToolEffects(c:Specialty|undefined,x:Context){
 const none={woodChance:0,insectReach:2.36,scoopReach:1.85,oreChance:0,mineTime:1,shovelTime:1,walkGlow:0}
 if(!c||!islandIds.includes(c.island)||!tiers.includes(c.tier)||!Number.isFinite(x.hour)||x.hour<0||x.hour>=24)return none
 const weather=x.hour>=18||x.hour<6?x.weather==='clear'?'night':x.weather:x.weather
 const affinity=c.tier/10*(x.region===c.island?1:.4)*(weather===climate[c.island]?1:.55),a=aptitude[c.island]
 const result={...none}
 if(c.kind==='axe')result.woodChance=a[0]*affinity
 if(c.kind==='shovel')result.shovelTime=1-(.085+a[0]*.22)*affinity
 if(c.kind==='clothes')result.walkGlow=affinity*(.75+a[1]*.4)
 if(c.kind==='insect-net')result.insectReach+=a[1]*affinity
 if(c.kind==='scoop-net')result.scoopReach+=a[2]*affinity
 if(c.kind==='pickaxe'){const p=mineOre(c,{...x,weather},1,.99);result.oreChance=p.bonusChance;result.mineTime=p.seconds}
 return result
}
// Only call after the original eligible chop already claimed its stump and wood.
export function extraWood(home:Pick<Settlement,'wood'>,c:Specialty|undefined,x:Context,roll:number){
 if(!Number.isFinite(roll)||roll<0||roll>=1||roll>=nativeToolEffects(c,x).woodChance||!Number.isSafeInteger(home.wood+1))return false
 home.wood++;return true
}
