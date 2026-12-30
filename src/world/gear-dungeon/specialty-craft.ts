import {islandIds,islandGear,tiers,type Tier} from './gear.ts'
import {fish,canCatch,catchRarity,Cast,type FishingWater} from '../fishing/catalog/fishing.ts'
import {FishingChallenge} from '../fishing/encounter/fishing-challenge.ts'
import {rodSpec,type Rod} from '../fishing/gear/fishing-rods.ts'
import type {Region} from '../land/terrain.ts'
import type {IslandId} from '../land/islands.ts'
export const craftKinds=['rod','float','axe','shovel','net','clothes','insect-net','scoop-net','pickaxe'] as const
export type CraftKind=typeof craftKinds[number]
export type Specialty={island:IslandId,kind:CraftKind,tier:Tier}
export type Weather='clear'|'rain'|'snow'|'wind'|'heat'|'dust'|'night'
type Context={region:Region,water:FishingWater,weather:Weather}
const themes={
 lava:{water:'sea',weather:'heat',rod:[.06,.07,.003],gather:'stone',cloth:'heat',float:'ember'},
 sky:{water:'sea',weather:'wind',rod:[.017,.25,.005],gather:'fiber',cloth:'wind',float:'kite'},
 ice:{water:'lake',weather:'snow',rod:[.024,.13,.010],gather:'stone',cloth:'snow',float:'glass'},
 amazon:{water:'lake',weather:'rain',rod:[.040,.14,.007],gather:'wood',cloth:'rain',float:'leaf'},
 deep:{water:'deep',weather:'clear',rod:[.085,.035,.003],gather:'fiber',cloth:'clear',float:'pearl'},
 desert:{water:'pool',weather:'dust',rod:[.022,.28,.002],gather:'stone',cloth:'dust',float:'sand'},
 squirrel:{water:'lake',weather:'clear',rod:[.028,.08,.009],gather:'wood',cloth:'clear',float:'acorn'},
 moon:{water:'sea',weather:'night',rod:[.074,.06,.006],gather:'fiber',cloth:'night',float:'starlight'}
} as const
const clamp=(x:number,min:number,max:number)=>Math.max(min,Math.min(max,x))
const valid=(c:Specialty)=>islandIds.includes(c.island)&&craftKinds.includes(c.kind)&&tiers.includes(c.tier)
export function specialty(c:Specialty){
 if(!valid(c))throw new RangeError('Unknown craft')
 const t=themes[c.island],rank=c.tier/10
 return {...c,id:'pilot-specialty:'+c.island+':'+c.kind+':'+c.tier,theme:t,resource:islandGear[c.island].resource,
  cost:{units:1+Math.floor((c.tier-1)/3),miles:15+c.tier*10,milestone:c.island+':craft:'+c.tier},
  color:islandGear[c.island].accent,rank}
}
type Wallet={worldId:string,owner:string,revision:number,miles:number,resources:Readonly<Partial<Record<IslandId,number>>>,milestones:readonly string[],owned:readonly string[],equipped:Readonly<Partial<Record<CraftKind,string>>>}
type Request={worldId:string,actor:string,revision:number}
const integer=(n:number)=>Number.isSafeInteger(n)&&n>=0
export function craftSpecialty(w:Wallet,r:Request,c:Specialty,equip=false):Wallet|null{
 if(!valid(c)||r.worldId!==w.worldId||r.actor!==w.owner||r.revision!==w.revision)return null
 const s=specialty(c),cost=s.cost,have=w.owned.includes(s.id)
 if(equip)return have?{...w,revision:w.revision+1,equipped:{...w.equipped,[c.kind]:s.id}}:null
 const n=w.resources[c.island]??0
 if(have||!w.milestones.includes(cost.milestone)||!integer(n)||n<cost.units||!integer(w.miles)||w.miles<cost.miles)return null
 return {...w,revision:w.revision+1,miles:w.miles-cost.miles,resources:{...w.resources,[c.island]:n-cost.units},owned:[...w.owned,s.id]}
}
export function equippedSpecialty(w:Wallet,kind:CraftKind):Specialty|undefined{
 const id=w.equipped[kind];if(!id||!w.owned.includes(id))return
 const [prefix,island,k,tier]=id.split(':')
 const c={island:island as IslandId,kind:k as CraftKind,tier:Number(tier) as Tier}
 return prefix==='pilot-specialty'&&kind===k&&valid(c)&&specialty(c).id===id?c:undefined
}
const waterFit=(c:Specialty,x:Context)=>x.water===themes[c.island].water||c.island==='lava'&&x.water==='lava'
function match(c:Specialty,x:Context){const t=themes[c.island];return (x.region===c.island?1:.45)*(waterFit(c,x)?1:.55)*(x.weather===t.weather?1:.8)}
// Actual legacy numeric contracts; craft effects remain opt-in to local pilot.
// Never grant ownership, alter inventory or write a new ID to a legacy rack.
export function anglingEffects(legacy:Rod,bait:number,x:Context,rod?:Specialty,float?:Specialty){
 const base=rodSpec(legacy)
 let rare=catchRarity(bait,legacy,x.water),biteWindow=base.window,precision:number=base.precision,castWindow:number=0,seconds=0
 if(x.water!=='net'&&rod?.kind==='rod'&&valid(rod)){
  const t=themes[rod.island],weight=match(rod,x)*rod.tier/10
  rare+=t.rod[0]*weight;biteWindow+=t.rod[1]*weight;precision+=t.rod[2]*weight
 }
 if(x.water!=='net'&&float?.kind==='float'&&valid(float)){
  const t=themes[float.island],weight=match(float,x)*float.tier/10
  // Float excels at the weather and water it was made for; no strictly best choice.
  const fit=x.weather===t.weather&&waterFit(float,x)
  castWindow+=(fit?.42:.08)*weight
  seconds+=(fit?2.2:.5)*weight
  rare+=(fit?.024:.003)*weight
 }
 return {rare:clamp(rare,0,.45),window:clamp(biteWindow,0,.72),precision:clamp(precision,0,.014),castWindow:clamp(castWindow,0,1.17),seconds:clamp(seconds,0,6)}
}
export function pilotCatch(legacy:Rod,x:Context,hour:number,roll:number,e:ReturnType<typeof anglingEffects>){
 if(!Number.isFinite(roll)||roll<0||roll>=1)throw new RangeError('Roll')
 const period=roll<e.rare?'rare':hour>=6&&hour<18?'day':'night'
 const safe=fish.filter(f=>f.region===x.region&&canCatch(f.name,legacy,x.water))
 const pool=safe.filter(f=>f.period===period)
 const ordinary=safe.filter(f=>f.period!=='rare')
 const choose=pool.length?pool:ordinary
 if(!choose.length)return null
 const u=period==='rare'?roll/Math.max(e.rare,.00001):(roll-e.rare)/Math.max(1-e.rare,.00001)
 return choose[Math.min(choose.length-1,Math.floor(clamp(u,0,.999999)*choose.length))]!
}
export function pilotCast(start:number,roll:number,e:ReturnType<typeof anglingEffects>){return new Cast(start,roll,e.castWindow)}
export function pilotFight(start:number,rare:boolean,roll:number,e:ReturnType<typeof anglingEffects>,wild=0,legend=false){
 return new FishingChallenge(start,rare,roll,e.window,e.seconds,wild,0,e.precision,legend)
}
export type Gather='wood'|'stone'|'fiber'
export function gatheringEffect(c:Specialty|undefined,region:Region,resource:Gather,weather:Weather){
 if(!c||!valid(c)||!['axe','shovel','net'].includes(c.kind))return {actionSeconds:1,bonusChance:0}
 const suitable=(c.kind==='axe'&&resource==='wood')||(c.kind==='shovel'&&resource==='stone')||(c.kind==='net'&&resource==='fiber')
 if(!suitable)return {actionSeconds:1,bonusChance:0}
 const theme=themes[c.island],fit=(theme.gather===resource?1:.5)*(region===c.island?1:.5)*(weather===theme.weather?1:.8)*c.tier/10
 return {actionSeconds:1-.26*fit,bonusChance:.16*fit}
}
export function gatherYield(roll:number,base:number,e:ReturnType<typeof gatheringEffect>){
 if(!integer(base)||base<1||!Number.isFinite(roll)||roll<0||roll>=1)throw new RangeError('Gather')
 return base+Number(roll<e.bonusChance)
}
export function clothingComfort(c:Specialty|undefined,region:Region,weather:Weather){
 if(!c||!valid(c)||c.kind!=='clothes')return {fatigueMultiplier:1,comfort:0}
 const t=themes[c.island],fit=(weather===t.cloth?1:.2)*(region===c.island?1:.6)*c.tier/10
 return {fatigueMultiplier:1-.2*fit,comfort:Math.round(100*fit)}
}