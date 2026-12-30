import {islandIds,tiers} from './gear.ts'
import {craftKinds,type Specialty,type Weather,type CraftKind} from './specialty-craft.ts'
import type {Region} from '../land/terrain.ts'
export type Activity='ore'|'insect'|'plant'|'forage'|'walk'|'sail'|'fish'
type Terrain='land'|'slope'|'snow'|'sand'|'sea'|'deep'
type Context={region:Region,activity:Activity,terrain:Terrain,weather:Weather,hour:number}
type Perk={kind:CraftKind,activity:Activity,terrain?:Terrain,weather?:Weather,night?:boolean,title:string,bonus:number,time:number,fatigue:number,stability:number,discovery:number}
const perks={
 lava:{kind:'shovel',activity:'ore',terrain:'land',title:'화산 광맥 탐사',bonus:.18,time:.12,fatigue:0,stability:0,discovery:.06},
 sky:{kind:'clothes',activity:'walk',terrain:'slope',weather:'wind',title:'바람길 균형',bonus:0,time:.06,fatigue:.12,stability:.28,discovery:0},
 ice:{kind:'clothes',activity:'walk',terrain:'snow',weather:'snow',title:'빙판 보온·발디딤',bonus:0,time:0,fatigue:.20,stability:.30,discovery:0},
 amazon:{kind:'net',activity:'insect',weather:'rain',title:'빗숲 곤충 관찰',bonus:0,time:.12,fatigue:0,stability:0,discovery:.22},
 deep:{kind:'rod',activity:'fish',terrain:'deep',title:'심해 입질 읽기',bonus:0,time:.10,fatigue:0,stability:.14,discovery:.14},
 desert:{kind:'clothes',activity:'walk',terrain:'sand',weather:'heat',title:'사막 지구력',bonus:0,time:.03,fatigue:.26,stability:.05,discovery:0},
 squirrel:{kind:'axe',activity:'forage',terrain:'land',title:'숲길 열매 찾기',bonus:.20,time:.11,fatigue:0,stability:0,discovery:.04},
 moon:{kind:'rod',activity:'fish',night:true,title:'별빛 야간 탐사',bonus:0,time:0,fatigue:0,stability:.05,discovery:.25}
} as const satisfies Record<Specialty['island'],Perk>
const secondary={
 amazon:{kind:'shovel',activity:'plant',weather:'rain',title:'우림 모종 채집',bonus:.06,time:.08,fatigue:0,stability:0,discovery:.16},
 sky:{kind:'float',activity:'sail',weather:'wind',title:'바람 예측 부표',bonus:0,time:.08,fatigue:0,stability:.18,discovery:0},
 moon:{kind:'clothes',activity:'walk',night:true,title:'밤 산책 별자국',bonus:0,time:.04,fatigue:.08,stability:0,discovery:.15}
} as const satisfies Partial<Record<Specialty['island'],Perk>>
const neutral={title:'기본',bonusChance:0,timeFactor:1,fatigueFactor:1,stability:0,discoveryChance:0} as const
const applies=(p:Perk,c:Specialty,x:Context)=>c.kind===p.kind&&p.activity===x.activity&&(!p.terrain||p.terrain===x.terrain)&&(!p.weather||p.weather===x.weather)&&(!p.night||x.hour>=18||x.hour<6)
export function activityPerk(c:Specialty|undefined,x:Context){
 if(!c||!islandIds.includes(c.island)||!craftKinds.includes(c.kind)||!tiers.includes(c.tier)||!Number.isFinite(x.hour)||x.hour<0||x.hour>=24)return neutral
 const candidate:Perk[]=[perks[c.island]]
 const extra=(secondary as Partial<Record<Specialty['island'],Perk>>)[c.island];if(extra)candidate.push(extra)
 const p=candidate.find(p=>applies(p,c,x))
 if(!p)return neutral
 // Specialty stays useful on matching terrain abroad, at only 40% strength.
 const s=c.tier/10*(x.region===c.island?1:.4)
 return {title:p.title,bonusChance:p.bonus*s,timeFactor:1-p.time*s,fatigueFactor:1-p.fatigue*s,stability:p.stability*s,discoveryChance:p.discovery*s}
}
export function perkDemo(c:Specialty){
 const p:Perk|undefined=[perks[c.island],(secondary as Partial<Record<Specialty['island'],Perk>>)[c.island]].find(p=>p?.kind===c.kind)
 if(!p)return null
 return activityPerk(c,{region:c.island,activity:p.activity,terrain:p.terrain??'land',weather:p.weather??'clear',hour:p.night?22:12})
}
// Actual game-only outcome resolver: additive discovery bonus cannot override eligibility,
// and better equipment cannot guarantee a bonus or modify base inventory.
export function resolveActivity(c:Specialty|undefined,x:Context,base:{seconds:number,fatigue:number,units:number,canDiscover:boolean},rolls:{bonus:number,discovery:number}){
 if(![base.seconds,base.fatigue,base.units].every(n=>Number.isFinite(n)&&n>=0)||!Number.isSafeInteger(base.units)||base.units>=Number.MAX_SAFE_INTEGER||![rolls.bonus,rolls.discovery].every(n=>Number.isFinite(n)&&n>=0&&n<1))throw new RangeError('Invalid activity')
 const p=activityPerk(c,x)
 return {seconds:base.seconds*p.timeFactor,fatigue:base.fatigue*p.fatigueFactor,units:base.units+Number(rolls.bonus<p.bonusChance),steady:p.stability,discovered:base.canDiscover&&rolls.discovery<p.discoveryChance,title:p.title}
}
