// The three islands you can pick from at 꾸익역. A line opens once its island is
// playable; the others stay on the board as coming soon.
export type LineId='dankook'|'park'|'city'
export type Line={id:LineId,name:string,line:string,way:string,open:boolean,ink:string}
export const stationLines:readonly Line[]=[
 {id:'dankook',name:'단국섬',line:'언덕 위 캠퍼스와 곰상',way:'준비 중',open:false,ink:'#3b82d6'},
 {id:'park',name:'꾸버랜드',line:'놀이기구와 동물 친구들',way:'선착장에서 배로',open:true,ink:'#e0704e'},
 {id:'city',name:'미래도시',line:'바닷가 도시와 하늘 산책',way:'열차 50마일',open:true,ink:'#2f86a0'}
]
export const lineOpen=(id:LineId)=>!!stationLines.find(l=>l.id===id)?.open
