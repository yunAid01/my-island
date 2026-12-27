// The three islands you can pick from at 꾸익역, and the two places with rides
// and games that were there before them.
export type IsleId='dankook'|'kkuber-land'|'future-city'
export type PlayId='park'|'city'
export type LineId=IsleId|PlayId
export type Line={id:IsleId,name:string,line:string,ink:string}
export const stationLines:readonly Line[]=[
 {id:'dankook',name:'단국섬',line:'언덕 위 캠퍼스와 곰상',ink:'#3b82d6'},
 {id:'kkuber-land',name:'꾸버랜드',line:'성과 회전목마, 장미정원',ink:'#e0704e'},
 {id:'future-city',name:'미래도시',line:'중앙역과 카페거리',ink:'#2f86a0'}
]
export const playLines:readonly {id:PlayId,name:string,way:string}[]=[
 {id:'park',name:'꾸버랜드에서 놀이기구 타기',way:'배로 출발'},
 {id:'city',name:'미래도시에서 자동차와 임무',way:'열차 50마일'}
]
export const isIsle=(id:LineId):id is IsleId=>stationLines.some(l=>l.id===id)
export const lineOpen=(id:string)=>stationLines.some(l=>l.id===id)||playLines.some(l=>l.id===id)
