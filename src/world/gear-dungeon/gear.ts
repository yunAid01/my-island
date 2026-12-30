import type {IslandId} from '../land/islands.ts'
import {rarePlans} from '../forge/rare-weapons.ts'
import {rods,type Rod} from '../fishing/gear/fishing-rods.ts'
export const islandIds=['lava','sky','ice','amazon','deep','desert','squirrel','moon'] as const satisfies readonly IslandId[]
export const gearKinds=['sword','spear','axe','shovel','rod'] as const
export type GearKind=typeof gearKinds[number]
export const kindNames={sword:'판타지 검',spear:'마법 창',axe:'채집 도끼',shovel:'탐험 삽',rod:'낚싯대'} as const
export const tiers=[1,2,3,4,5,6,7,8,9,10] as const
export type Tier=typeof tiers[number]
const rankNames=['기본','입문','숙련','희귀','정교','영웅','고대','신비','신화','전설'] as const
export const islandGear={
 lava:{name:'용암',motif:'불씨',resource:'흑요석 사탕',clue:'용암 발판 탐험',base:0x61464b,accent:0xef8850,glow:0xffd685},
 sky:{name:'하늘',motif:'구름',resource:'바람깃 조각',clue:'구름 다리 찾기',base:0x748fb5,accent:0xc1e1f0,glow:0xfff1bf},
 ice:{name:'얼음',motif:'눈꽃',resource:'서리 결정',clue:'서리 랜턴 맞추기',base:0x5f899e,accent:0xa5e7ed,glow:0xe0f9ff},
 amazon:{name:'아마존',motif:'덩굴',resource:'빛나는 잎',clue:'폭포 뒤 신전',base:0x50775b,accent:0x94c870,glow:0xf9d687},
 deep:{name:'심해',motif:'산호',resource:'진주빛 조각',clue:'산호 등불 탐색',base:0x527e93,accent:0x69c5c4,glow:0xf1b0ce},
 desert:{name:'사막',motif:'초승달',resource:'태양 모래유리',clue:'모래 탑 그림자',base:0xa97c56,accent:0xe5bd79,glow:0xf7ecac},
 squirrel:{name:'다람쥐',motif:'도토리',resource:'거목 도토리',clue:'솔방울 다리 탐험',base:0x946847,accent:0xc4a85d,glow:0xe4d2a4},
 moon:{name:'달나라',motif:'별빛',resource:'은하 별조각',clue:'별자리 관측',base:0x6e6aa1,accent:0xbcb9ef,glow:0xf8d9f4}
} as const
export type GearChoice={island:IslandId,kind:GearKind,tier:Tier}
export const validChoice=(c:GearChoice)=>islandIds.includes(c.island)&&gearKinds.includes(c.kind)&&tiers.includes(c.tier)
export const gearKey=(c:GearChoice)=>'pilot-gear:'+c.island+':'+c.kind+':'+c.tier
const milestones=['첫 원정','지역 탐험','주민 단서','숨은 통로','공동 퍼즐','장소 기록','희귀 관찰','수호자 도전','별난 발견','섬 이야기 완성'] as const
// Small, bounded amounts: unlocks vary by exploration milestone rather than repeat kills.
export function gearSpec(c:GearChoice){
 if(!validChoice(c))throw new RangeError('Unknown gear choice')
 const theme=islandGear[c.island],rank=rankNames[c.tier-1]!
 return {...theme,...c,rank,id:gearKey(c),title:theme.name+' '+theme.motif+' '+kindNames[c.kind]+' · '+rank,
  requirement:{milestone:c.island+':'+milestones[c.tier-1],description:milestones[c.tier-1]!,resource:Math.min(4,Math.ceil(c.tier/3)),miles:20+c.tier*15},
  style:{bands:Math.min(5,Math.ceil(c.tier/2)),jewels:Math.max(0,c.tier-4),color:theme.accent,shine:c.tier>7}}
}
// Pure preview wallet. Do not replace or migrate existing inventory or equipment IDs.
export type GearBook={worldId:string,owner:string,revision:number,miles:number,resources:Readonly<Partial<Record<IslandId,number>>>,milestones:readonly string[],owned:readonly string[],equipped:Readonly<Partial<Record<GearKind,string>>>}
type Input={worldId:string,actor:string,revision:number}
export function gearAction(b:GearBook,input:Input,c:GearChoice,action:'craft'|'equip'):GearBook|null{
 if(!validChoice(c)||input.worldId!==b.worldId||input.actor!==b.owner||input.revision!==b.revision)return null
 const {id,requirement}=gearSpec(c)
 if(action==='equip'){
  if(!b.owned.includes(id))return null
  return {...b,revision:b.revision+1,equipped:{...b.equipped,[c.kind]:id}}
 }
 if(action!=='craft'||b.owned.includes(id)||!b.milestones.includes(requirement.milestone)||!Number.isSafeInteger(b.miles)||b.miles<requirement.miles)return null
 const n=b.resources[c.island]??0
 if(!Number.isSafeInteger(n)||n<requirement.resource)return null
 // Independent milestone choices intentionally allow catching up without recrafting former owned gear.
 return {...b,revision:b.revision+1,miles:b.miles-requirement.miles,resources:{...b.resources,[c.island]:n-requirement.resource},owned:[...b.owned,id]}
}
export const relicPreview=(id:IslandId)=>({legacyId:id,title:rarePlans[id].name,choice:{island:id,kind:rarePlans[id].type,tier:6} satisfies GearChoice})
export function rodPreview(id:Rod){
 const rod=rods.find(r=>r.id===id);if(!rod)return null
 const ranked=[...rods].sort((a,b)=>a.cost-b.cost),tier=tiers[Math.min(9,ranked.indexOf(rod))]!
 return {legacyId:id,title:rod.name,choice:{island:'deep',kind:'rod',tier} satisfies GearChoice}
}
