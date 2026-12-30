import type {Settlement} from '../land/settlement.ts'
import type {Journal} from '../fishing/catalog/fishing.ts'
const milestones=[
 {name:'낚시 일기',unit:'마리',tip:'물가에서 천천히 낚싯대를 던져 봐.',targets:[10,30,100,300],titles:['낚시 첫발','물가 친구','물고기 탐험가','낚시 이야기꾼']},
 {name:'기증 도감',unit:'종',tip:'새로운 물고기와 곤충을 기증해 봐.',targets:[3,10,25,50],titles:['첫 수집실','도감 친구','작은 박물학자','섬의 수집가']},
 {name:'텃밭 일기',unit:'회',tip:'원할 때 씨앗을 심고 수확해 봐.',targets:[5,25,100,300],titles:['첫 텃밭','새싹 농부','계절 농부','풍성한 정원사']},
 {name:'원정 수첩',unit:'종',tip:'가 보고 싶은 섬에서 배지를 모아 봐.',targets:[1,3,5,8],titles:['첫 여행','바닷길 친구','섬 탐험가','여덟 섬의 여행자']},
 {name:'가구 컬렉션',unit:'종',tip:'좋아하는 가구를 천천히 모아 봐. 같은 가구를 여러 번 사도 한 종류야.',targets:[3,8,14,21],titles:['작은 살림','포근한 보금자리','가구 수집가','취향의 기록가']}
] as const
// Read-only achievements grounded in existing save records; no time or reward gates.
export function lifeMilestones(home:Settlement,journal:Journal){
 const values=[home.caught,Object.values(journal).filter(f=>f.donated===true).length+(home.insects?.donated.length??0),home.harvested,new Set(home.badges.filter(i=>i!=='home')).size,new Set(home.furniture??[]).size]
 const tracks=milestones.map((track,i)=>{
  const value=values[i]!
  const steps=track.targets.map((target,j)=>({target,title:track.titles[j]!,earned:value>=target}))
  return {name:track.name,unit:track.unit,tip:track.tip,value,steps,next:steps.find(s=>!s.earned)}
 })
 return {tracks,total:tracks.reduce((n,t)=>n+t.steps.length,0),earned:tracks.reduce((n,t)=>n+t.steps.filter(s=>s.earned).length,0)}
}
