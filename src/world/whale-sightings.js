// A separate, non-consumable field guide. No whale enters the fish inventory.
export const whaleCatalog=[
 {key:'humpback',region:'home',water:'sea',name:'혹등고래',kind:'실제 고래',description:'꾸익섬 바깥 바다에 찾아오는 손님. 긴 가슴지느러미와 수면 위로 나오는 꼬리가 인상적이야.',color:0x527b91,size:5.8,odds:.08},
 {key:'ember-whale',region:'lava',water:'sea',name:'노을불씨 고래',kind:'상상의 고래',description:'화산섬 먼바다에서 노을빛 등을 보이며 지나가는 섬의 전설.',color:0xa85a47,size:5.4,odds:.07},
 {key:'cloud-whale',region:'sky',water:'sky',name:'구름돛 고래',kind:'상상의 고래',description:'하늘섬 밖 구름바다를 천천히 헤엄친다는 이야기 속 고래.',color:0xa0c8df,size:6.0,odds:.06},
 {key:'beluga',region:'ice',water:'sea',name:'흰고래',kind:'실제 고래',description:'차가운 바다에서 만난 밝은 몸빛의 고래. 조금 멀리서 조용히 지켜보자.',color:0xd1e6e5,size:4.1,odds:.08},
 {key:'river-dolphin',region:'amazon',water:'lake',name:'분홍강돌고래',kind:'실제 고래류',description:'아마존 강의 특별한 이웃. 둥근 이마와 길쭉한 주둥이가 눈에 띄어.',color:0xe5a0ad,size:2.5,odds:.07},
 {key:'sperm-whale',region:'deep',water:'deep',name:'향유고래',kind:'실제 고래',description:'푸른 심해 너머에 모습을 드러내는 큰 여행자. 머리가 길고 큼직해.',color:0x576b88,size:7.0,odds:.06},
 {key:'sandglass-whale',region:'desert',water:'sea',name:'모래별 고래',kind:'상상의 고래',description:'사막섬 먼 해안에서 햇빛을 받아 반짝이는 황금빛 고래.',color:0xbfa36c,size:5.5,odds:.07},
 {key:'leaf-whale',region:'squirrel',water:'sea',name:'도토리숲 고래',kind:'상상의 고래',description:'숲섬 먼바다에서 초록빛 등을 보이는 둥글둥글한 고래.',color:0x669d87,size:5.0,odds:.08},
 {key:'moon-whale',region:'moon',water:'starlight',name:'달빛긴꼬리 고래',kind:'상상의 고래',description:'달나라의 별바다에서 은빛 꼬리를 흔들며 사라지는 전설.',color:0xa697df,size:6.4,odds:.05}
]
const keys=new Set(whaleCatalog.map(s=>s.key))
export function validWhaleSightings(value){
 return Array.isArray(value)&&value.length<=whaleCatalog.length&&Object.keys(value).length===value.length&&
  new Set(value).size===value.length&&value.every(k=>typeof k==='string'&&keys.has(k))
}
export function chooseWhale(region,water,roll){
 if(!Number.isFinite(roll)||roll<0||roll>=1)return undefined
 return whaleCatalog.find(s=>s.region===region&&s.water===water&&roll<s.odds)
}
export function recordWhale(home,key){
 if(!keys.has(key))return false
 const before=validWhaleSightings(home.whaleSightings)?home.whaleSightings:[]
 if(before.includes(key))return false
 home.whaleSightings=[...before,key];return true
}
