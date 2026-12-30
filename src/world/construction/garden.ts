import type {Board} from './project.ts'
import type {IslandId} from '../land/islands.ts'
export type Habitat='woodland'|'tropical'|'alpine'|'desert'|'coastal'|'night'
export type Season='spring'|'summer'|'autumn'|'winter'
export type Weather='clear'|'rain'|'snow'|'wind'|'heat'
export type Shape='tree'|'bloom'|'fern'|'succulent'|'vine'|'pine'
type PlantSpec={name:string,island:IslandId,habitat:Habitat,season:Season,weather:Weather,shape:Shape,color:number,minutes:number}
export const species={
 emberbloom:{name:'불꽃 금잔화',island:'lava',habitat:'desert',season:'summer',weather:'heat',shape:'bloom',color:0xe39a45,minutes:100},
 basalt:{name:'현무암 다육이',island:'lava',habitat:'desert',season:'summer',weather:'clear',shape:'succulent',color:0x9eb879,minutes:110},
 cloudbell:{name:'구름 초롱꽃',island:'sky',habitat:'alpine',season:'spring',weather:'wind',shape:'bloom',color:0xa2cbe7,minutes:60},
 windpine:{name:'바람 소나무',island:'sky',habitat:'alpine',season:'autumn',weather:'wind',shape:'pine',color:0x87b49a,minutes:150},
 snowpine:{name:'서리 가문비',island:'ice',habitat:'alpine',season:'winter',weather:'snow',shape:'pine',color:0x679a92,minutes:120},
 crystal:{name:'눈꽃 풀',island:'ice',habitat:'alpine',season:'winter',weather:'snow',shape:'bloom',color:0xc0e1eb,minutes:90},
 rainfern:{name:'빗방울 고사리',island:'amazon',habitat:'tropical',season:'summer',weather:'rain',shape:'fern',color:0x7cb66e,minutes:75},
 orchid:{name:'정글 난초',island:'amazon',habitat:'tropical',season:'summer',weather:'rain',shape:'vine',color:0xd9a5c5,minutes:120},
 coral:{name:'산호빛 갯꽃',island:'deep',habitat:'coastal',season:'spring',weather:'rain',shape:'bloom',color:0xe7a591,minutes:90},
 seavine:{name:'바다 담쟁이',island:'deep',habitat:'coastal',season:'summer',weather:'wind',shape:'vine',color:0x81bcb2,minutes:110},
 sunspire:{name:'햇빛 선인장',island:'desert',habitat:'desert',season:'summer',weather:'heat',shape:'succulent',color:0x93b484,minutes:150},
 sandtree:{name:'황금 아카시아',island:'desert',habitat:'desert',season:'summer',weather:'heat',shape:'tree',color:0xcebd73,minutes:140},
 acornoak:{name:'도토리 참나무',island:'squirrel',habitat:'woodland',season:'autumn',weather:'clear',shape:'tree',color:0x83b06a,minutes:120},
 squirrelfern:{name:'다람쥐 양치',island:'squirrel',habitat:'woodland',season:'spring',weather:'rain',shape:'fern',color:0xa3c77e,minutes:65},
 moonvine:{name:'달빛 등나무',island:'moon',habitat:'night',season:'autumn',weather:'clear',shape:'vine',color:0xbab0df,minutes:130},
 starbloom:{name:'별자리 수국',island:'moon',habitat:'night',season:'spring',weather:'clear',shape:'bloom',color:0xc5abe5,minutes:80}
} as const satisfies Record<string,PlantSpec>
export type Species=keyof typeof species
export type Stage='seed'|'sprout'|'mature'|'flower'
export type Seed={id:string,species:Species,owner:string,source:'seed'|'sapling'}
export type Specimen={id:string,species:Species,owner:string,zone:'personal'|'public',habitat:Habitat,plantedAt:number,sproutAt:number,matureAt:number,flowerAt?:number,wateredAt?:number}
export type Garden={worldId:string,revision:number,members:readonly string[],inventory:readonly Seed[],specimens:readonly Specimen[],collected:readonly string[],discovered?:Readonly<Record<string,readonly Species[]>>,harvests?:Readonly<Record<string,number>>}
type Input={worldId:string,actor:string,revision:number,now:number}
type Explore={species:Species,region:IslandId,hour:number,weather:Weather}
type Collection=Explore&{type:'collect',source:'seed'|'sapling'}
type Discover=Explore&{type:'discover'}
type Water={type:'water',id:string}
export const rarePlants:Readonly<Partial<Record<Species,{weather?:Weather,night?:boolean}>>>={cloudbell:{weather:'wind'},emberbloom:{weather:'heat'},moonvine:{night:true},starbloom:{night:true}}
export function wildPlantVisible(x:Explore){
 if(!Object.hasOwn(species,x.species)||species[x.species].island!==x.region||!Number.isFinite(x.hour)||x.hour<0||x.hour>=24||!['clear','rain','snow','wind','heat'].includes(x.weather))return false
 const rare=rarePlants[x.species]
 return (!rare?.weather||rare.weather===x.weather)&&(!rare?.night||x.hour>=18||x.hour<6)
}
type Plant={type:'plant',id:string,zone:'personal'|'public',habitat:Habitat,season:Season,weather:Weather}
const validHabitats=['woodland','tropical','alpine','desert','coastal','night'] as const
const validSeasons=['spring','summer','autumn','winter'] as const
const validWeather=['clear','rain','snow','wind','heat'] as const
const completed=(b:Board,kind:string)=>b.history.some(p=>p.kind===kind&&p.phase==='complete')
export const gardenCapacity=(b:Board)=>completed(b,'conservatory')?(completed(b,'park')?32:24):8
export function growthStage(p:Specimen,now:number):Stage{return p.flowerAt!==undefined&&now>=p.flowerAt?'flower':now>=p.matureAt?'mature':now>=p.sproutAt?'sprout':'seed'}
export function gardenAction(s:Garden,b:Board,r:Input,a:Collection|Plant|Discover|Water,existing:{existingConservatory?:boolean,publicCapacity?:number}={}):Garden|null{
 if(!s.members.includes(r.actor)||!b.members.includes(r.actor)||r.worldId!==s.worldId||b.worldId!==s.worldId||r.revision!==s.revision||!Number.isSafeInteger(r.now)||r.now<0)return null
 const revision=s.revision+1
 if(a.type==='discover'){
  if(!wildPlantVisible(a)||(s.discovered?.[r.actor]??[]).includes(a.species))return null
  return {...s,revision,discovered:{...s.discovered,[r.actor]:[...(s.discovered?.[r.actor]??[]),a.species]}}
 }
 if(a.type==='water'){
  const p=s.specimens.find(p=>p.id===a.id)
  if(!p||p.zone==='personal'&&p.owner!==r.actor||p.wateredAt!==undefined||r.now<p.plantedAt||r.now>=p.matureAt)return null
  const shorten=(t:number)=>t<=r.now?t:r.now+Math.ceil((t-r.now)*.9)
  return {...s,revision,specimens:s.specimens.map(q=>q.id===p.id?{...p,wateredAt:r.now,sproutAt:shorten(p.sproutAt),matureAt:shorten(p.matureAt),...(p.flowerAt!==undefined?{flowerAt:shorten(p.flowerAt)}:{})}:q)}
 }
 if(a.type==='collect'){
  if(!wildPlantVisible(a)||!(s.discovered?.[r.actor]??[]).includes(a.species)||!['seed','sapling'].includes(a.source)||rarePlants[a.species]&&a.source==='sapling')return null
  // Seed collection regenerates after one day; rare mature wild plants cannot be dug up.
  const key=r.actor+':'+a.species+':'+a.source
  const last=s.harvests?.[key];if(last!==undefined&&r.now-last<86400000||last===undefined&&s.collected.includes(key))return null
  return {...s,revision,collected:s.collected.includes(key)?s.collected:[...s.collected,key],harvests:{...s.harvests,[key]:r.now},inventory:[...s.inventory,{id:'specimen:'+key+':'+r.now,species:a.species,owner:r.actor,source:a.source}]}
 }
 const seed=s.inventory.find(p=>p.id===a.id)
 if(!seed||seed.owner!==r.actor||!['personal','public'].includes(a.zone)||!validHabitats.includes(a.habitat)||!validSeasons.includes(a.season)||!validWeather.includes(a.weather))return null
 const spec=species[seed.species]
 // Woodland can be planted outdoors from day one. Sensitive zones require funded conservatory.
 if(a.zone==='public'&&a.habitat!=='woodland'&&!completed(b,'conservatory')&&!existing.existingConservatory)return null
 if(a.zone==='public'&&s.specimens.some(p=>p.zone==='public'&&p.species===seed.species))return null
 const count=s.specimens.filter(p=>p.zone===a.zone&&(a.zone==='public'||p.owner===r.actor)).length
 if(count>=(a.zone==='public'?(existing.existingConservatory?Math.max(gardenCapacity(b),Math.min(16,existing.publicCapacity??0)):gardenCapacity(b)):12))return null
 const fit=(a.habitat===spec.habitat?1:1.5)*(a.season===spec.season?.82:1)*(a.weather===spec.weather?.9:1)
 const duration=Math.round(60000*spec.minutes*fit*(seed.source==='sapling'?.65:1))
 const matureAt=r.now+duration,sproutAt=seed.source==='sapling'?r.now:r.now+Math.round(duration*.25)
 const flowerAt=spec.shape==='bloom'||spec.shape==='vine'||spec.shape==='succulent'?matureAt+Math.round(duration*.2):undefined;if(!Number.isSafeInteger(matureAt)||flowerAt!==undefined&&!Number.isSafeInteger(flowerAt))return null
 const specimen:Specimen={id:seed.id,species:seed.species,owner:r.actor,zone:a.zone,habitat:a.habitat,plantedAt:r.now,sproutAt,matureAt,...(flowerAt!==undefined?{flowerAt}:{})}
 return {...s,revision,inventory:s.inventory.filter(p=>p.id!==seed.id),specimens:[...s.specimens,specimen]}
}
export function withdrawExhibit(s:Garden,r:Input,id:string,source:Seed['source']):Garden|null{
 if(r.worldId!==s.worldId||!s.members.includes(r.actor)||r.revision!==s.revision||!['seed','sapling'].includes(source)||s.inventory.some(p=>p.id===id))return null
 const p=s.specimens.find(q=>q.id===id&&q.owner===r.actor&&q.zone==='public')
 if(!p)return null
 return {...s,revision:s.revision+1,specimens:s.specimens.filter(q=>q.id!==id),inventory:[...s.inventory,{id,species:p.species,owner:p.owner,source}]}
}
export function gardenView(s:Garden,worldId:string,actor:string,now:number){
 if(worldId!==s.worldId||!s.members.includes(actor))return null
 const visible=s.specimens.filter(p=>p.zone==='public'||p.owner===actor).map(p=>({...p,name:species[p.species].name,stage:growthStage(p,now)}))
 return {revision:s.revision,discovered:s.discovered?.[actor]??[],inventory:s.inventory.filter(p=>p.owner===actor),public:visible.filter(p=>p.zone==='public'),personal:visible.filter(p=>p.zone==='personal'),sharedSpecies:Object.keys(species).filter(id=>visible.some(p=>p.zone==='public'&&p.species===id&&(p.stage==='mature'||p.stage==='flower'))).length}
}
