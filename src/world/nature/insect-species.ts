import type {Region} from '../land/terrain.ts'
import type {CampusWeather} from '../sky/campus-time.ts'
import {koreanDate,skyState} from '../sky/campus-time.ts'
export type BugKind='butterfly'|'bee'|'dragonfly'|'ladybug'|'firefly'|'beetle'|'moth'|'cicada'|'grasshopper'
export type BugRarity='common'|'uncommon'|'rare'
export type BugSpec={name:string,place:string,x:number,z:number,color:number,note:string,kind:BugKind,
 region:Region,rarity:BugRarity,always?:true,month?:readonly number[],hours?:readonly [number,number],weather?:'clear'|'rain'|'snow',variant:number,frame:number}
export type BugContext={region:Region,seed:number,now:number,weather:CampusWeather|null}
const warm=[4,5,6,7,8,9,10],summer=[6,7,8,9],winter=[12,1,2],spring=[3,4,5]
export const additionalInsects:readonly BugSpec[]=[
 {name:'왕관흰나비',place:'본섬 · 동쪽 들꽃밭',x:39.1746168,z:11.4694285,color:0xffe9ad,note:'크림빛 날개에 금빛 왕관 무늬가 있어요.',kind:'butterfly',region:'home',rarity:'common',month:warm,hours:[7,17],weather:'clear',variant:1,frame:0},
 {name:'매미종소리',place:'본섬 · 동북쪽 숲',x:45.0425781,z:-10.4438332,color:0x81b27b,note:'나무 껍질을 닮은 몸과 길쭉한 투명 날개.',kind:'cicada',region:'home',rarity:'common',month:summer,hours:[10,18],variant:0,frame:2},
 {name:'밤톨사슴벌레',place:'본섬 · 동쪽 숲길',x:55.495495,z:26.3532682,color:0x946446,note:'작은 사슴뿔 모양 턱으로 힘자랑을 해요.',kind:'beetle',region:'home',rarity:'uncommon',month:warm,hours:[18,6],variant:1,frame:3},
 {name:'자두달나방',place:'본섬 · 서쪽 숲',x:-44.4736067,z:31.6026062,color:0xbba3d9,note:'도톰한 몸과 보랏빛 달무늬 날개.',kind:'moth',region:'home',rarity:'uncommon',month:warm,hours:[18,6],variant:1,frame:4},
 {name:'풀잎메뚜기',place:'본섬 · 중앙 풀밭',x:-4.1653153,z:18.8138104,color:0x9ac954,note:'긴 뒷다리로 풀잎을 톡 뛰어넘어요.',kind:'grasshopper',region:'home',rarity:'common',month:warm,hours:[8,18],variant:0,frame:3},
 {name:'이슬초롱반딧불이',place:'본섬 · 북쪽 오솔길',x:17.1141654,z:-46.1286336,color:0xacf97c,note:'비가 내리는 저녁이면 연둣빛 등불을 켜요.',kind:'firefly',region:'home',rarity:'rare',month:warm,hours:[18,6],weather:'rain',variant:1,frame:5},
 {name:'화산장수풍뎅이',place:'용암섬 · 암벽 아래',x:-45,z:15,color:0xbe764a,note:'구릿빛 겉날개와 갈라진 뿔을 가진 작은 장수풍뎅이.',kind:'beetle',region:'lava',rarity:'rare',always:true,variant:2,frame:3},
 {name:'구름리본나비',place:'하늘섬 · 구름꽃 언덕',x:-19,z:-3,color:0xc2defb,note:'리본처럼 길게 늘어진 하늘색 뒷날개.',kind:'butterfly',region:'sky',rarity:'uncommon',always:true,variant:2,frame:0},
 {name:'눈송이털나방',place:'얼음섬 · 눈꽃 숲',x:-46,z:-15,color:0xe9f3fc,note:'솜털 깃과 눈송이 무늬를 두른 나방.',kind:'moth',region:'ice',rarity:'uncommon',always:true,variant:2,frame:4},
 {name:'비취보석풍뎅이',place:'아마존섬 · 이끼 숲',x:-41,z:-32,color:0x37bdaa,note:'청록빛 금속성 겉날개가 햇빛을 받아 반짝여요.',kind:'beetle',region:'amazon',rarity:'uncommon',hours:[8,17],variant:3,frame:3},
 {name:'산호물잠자리',place:'아마존섬 · 강가',x:39,z:31,color:0xf8958c,note:'길고 가느다란 몸, 산호색 네 날개.',kind:'dragonfly',region:'amazon',rarity:'common',always:true,variant:1,frame:2},
 {name:'심해별잠자리',place:'심해섬 · 별빛 수풀',x:-58,z:2,color:0x81d4df,note:'심해섬의 상상 곤충. 날개에 작은 별 무늬가 보여요.',kind:'dragonfly',region:'deep',rarity:'rare',always:true,variant:2,frame:2},
 {name:'모래황금풍뎅이',place:'사막섬 · 오아시스 가장자리',x:-38,z:23,color:0xd9ac4e,note:'황금빛 칼집 날개 아래 단단한 다리가 있어요.',kind:'beetle',region:'desert',rarity:'uncommon',always:true,variant:4,frame:3},
 {name:'도토리매미',place:'다람쥐섬 · 나무 사이',x:-27,z:-20,color:0xc89665,note:'도토리를 닮은 줄무늬 몸, 유리처럼 반짝이는 날개.',kind:'cicada',region:'squirrel',rarity:'common',always:true,variant:1,frame:2},
 {name:'은빛달꼬리나방',place:'달나라섬 · 달빛 평원',x:43,z:22,color:0xb8c4f7,note:'달 표면을 닮은 은빛 날개 끝이 길게 이어져요.',kind:'moth',region:'moon',rarity:'uncommon',always:true,variant:3,frame:4},
 {name:'별사탕반딧불이',place:'달나라섬 · 작은 분화구',x:-32,z:24,color:0xffdc83,note:'호박색 등불 배를 가진 달나라섬의 상상 곤충.',kind:'firefly',region:'moon',rarity:'rare',hours:[18,6],variant:2,frame:5},
 {name:'서리뿔풍뎅이',place:'얼음섬 · 서리 언덕',x:39,z:-36,color:0x79c7dc,note:'푸른 얼음빛 뿔, 눈 속에서 잘 보여요.',kind:'beetle',region:'ice',rarity:'rare',month:winter,weather:'snow',variant:5,frame:3},
 {name:'모래노을나비',place:'사막섬 · 붉은 모래길',x:29,z:36,color:0xf6aa78,note:'노을색 날개 가장자리의 물결무늬.',kind:'butterfly',region:'desert',rarity:'common',month:[...spring,...summer],hours:[6,17],weather:'clear',variant:3,frame:0}
]
export function activeInsect(spec:BugSpec,ctx:BugContext){
 if(spec.region!==ctx.region)return false
 // One kind per travel island is there at any hour, season and weather.
 if(spec.always)return true
 const date=koreanDate(ctx.now),sky=skyState(ctx.weather)
 if(spec.month&&!spec.month.includes(date.month))return false
 if(spec.hours){const [a,b]=spec.hours,h=date.hour;if(a<b?h<a||h>=b:h<a&&h>=b)return false}
 if(spec.weather==='clear'&&(sky.rain>0||sky.snow>0)||spec.weather==='rain'&&!sky.rain||spec.weather==='snow'&&!sky.snow)return false
 // Stable 30-minute appearance windows shared by clients using islandNow.
 const slot=Math.floor(ctx.now/1800000),rate=spec.rarity==='rare'?3:spec.rarity==='uncommon'?2:1
 return ((slot+spec.variant)%rate+rate)%rate===0
}