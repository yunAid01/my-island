import {furnitureSets,setThemes} from '../furniture/furniture-sets.ts'
// Append-only, after the appliances (index 21 onward). Four rooms in one
// catalogue: a gym, a study, a bathhouse and an orange kitchen.
export const themeFurniture=[
 {name:'벤치프레스',price:480,w:2.4,d:2.1,color:0xe8743b},
 {name:'러닝머신',price:560,w:1.25,d:2.4,color:0x3d7f8f},
 {name:'덤벨 거치대',price:310,w:2.1,d:.86,color:0xf0b53c},
 {name:'통통 짐볼',price:95,w:1.16,d:1.16,color:0x4fae9b},
 {name:'다락 책장',price:520,w:2.4,d:.86,color:0x8a5434},
 {name:'골덴 소파',price:460,w:2.75,d:1.45,color:0xc98a3c},
 {name:'주름갓 장스탠드',price:210,w:1.1,d:1.3,color:0xf6d79b},
 {name:'타일 온천탕',price:780,w:2.9,d:2.35,color:0x6fb7bd},
 {name:'목욕 씻는 자리',price:260,w:1.8,d:1.3,color:0x6fb7bd},
 {name:'수건 바구니 선반',price:190,w:1.6,d:.72,color:0xc99a62},
 {name:'오렌지 냉장고',price:610,w:1.46,d:1.4,color:0xee8137},
 {name:'오렌지 오븐',price:540,w:1.52,d:1.26,color:0xee8137},
 {name:'간식 바 카운터',price:430,w:2.7,d:1.02,color:0xee8137},
 {name:'빙글 바 스툴',price:120,w:1,d:1,color:0xee8137},
 {name:'다방 부스석',price:590,w:2.7,d:2.25,color:0xee8137},
 {name:'둥근 난로',price:280,w:1.14,d:1.1,color:0xd9583f},
 ...furnitureSets
] as const
export const themeStart=21
export const furnitureThemes=[
 {name:'기본',from:0,to:8},{name:'살림',from:8,to:21},{name:'헬스장',from:21,to:25},
 {name:'서재',from:25,to:28},{name:'목욕탕',from:28,to:31},{name:'주방',from:31,to:37},...setThemes
] as const
