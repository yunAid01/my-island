import {frontPort} from '../shops/port-names.ts'

// The places one can go from 언덕항구: the original 꾸버랜드, and the newer
// islands and 미래도시 that are kept in the code but closed for now.
export type IsleId='dankook'|'kkuber-land'|'future-city'
export type PlayId='park'|'city'
/** Round our own island by ship; it never leaves 꾸익섬. */
export type LapId='lap'
export type LineId=IsleId|PlayId
export type Line={id:IsleId,name:string,line:string,ink:string}
/** The one switch. A place opens again when its name is added here; run the
 *  build afterwards, since only the open islands are packed for download. */
export const openLines:readonly LineId[]=['park']
export const parkLine={id:'park',name:'꾸버랜드',line:'놀이기구와 축제가 기다리는 놀이섬',ink:'#6c4584'} as const
export const lapLine={id:'lap',name:'우리 섬 한 바퀴',line:'바다에서 섬 구경, '+frontPort+'에 내려도 좋아요',ink:'#2a6f9a'} as const
export const stationLines:readonly Line[]=[
 {id:'dankook',name:'단국섬',line:'언덕 위 캠퍼스와 곰상',ink:'#3b82d6'},
 {id:'kkuber-land',name:'꾸버랜드',line:'성과 회전목마, 장미정원',ink:'#e0704e'},
 {id:'future-city',name:'미래도시',line:'중앙역과 카페거리',ink:'#2f86a0'}
]
export const playLines:readonly {id:PlayId,name:string,way:string}[]=[
 {id:'park',name:'꾸버랜드에서 놀이기구 타기',way:'유람선으로 출발'},
 {id:'city',name:'미래도시에서 자동차와 임무',way:'열차 50마일'}
]
export const isIsle=(id:LineId):id is IsleId=>stationLines.some(l=>l.id===id)
export const lineOpen=(id:string)=>openLines.some(l=>l===id)
export const islesOpen=()=>stationLines.some(l=>lineOpen(l.id))
