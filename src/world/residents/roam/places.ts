import {bathSeats,bathBenchSeats} from '../../bathhouse/site.ts'
import type {ParkSeat} from '../../homestead/park-seats.ts'

// Where the people of 꾸익섬 may turn up on any day, whoever they are. `x,z` is
// only the neighbourhood: tools/resident-ways.mjs looks for the nearest open round of
// ground there, off every road, and writes it down with the ways between them.
export type PlaceKind='green'|'water'|'view'|'square'
type Round={id:string,name:string,x:number,z:number,kind:PlaceKind,hill?:true}
export const rounds=[
 {id:'farm',name:'꾸익 농장 옆길',x:-20,z:-3,kind:'green'},
 {id:'lake',name:'큰 호숫가',x:-60,z:12,kind:'water'},
 {id:'lantern',name:'깜깜끝역 앞 풀밭',x:-60,z:-22,kind:'green'},
 {id:'meadow',name:'서쪽 풀밭',x:-44,z:22,kind:'green'},
 {id:'sunset',name:'노을멍역 앞',x:-66,z:46,kind:'view'},
 {id:'street',name:'상점가 건너편',x:-24,z:43,kind:'square'},
 {id:'nursery',name:'복슬 유치원 옆',x:-38,z:55,kind:'green'},
 {id:'pond',name:'연못 동쪽 물가',x:42,z:-3,kind:'water'},
 {id:'exchange',name:'거래소 앞마당',x:28,z:-22,kind:'square'},
 {id:'mine',name:'광산 앞',x:9,z:-50,kind:'square'},
 {id:'brook',name:'작은 연못가',x:47,z:22,kind:'water'},
 {id:'stage',name:'공연장 앞',x:36,z:52,kind:'square'},
 {id:'orchard',name:'동쪽 숲길',x:73,z:4,kind:'green'},
 {id:'sparkle',name:'반짝돌역 앞 풀밭',x:72,z:-24,kind:'green'},
 {id:'breakfast',name:'아침먹고역 앞',x:68,z:33,kind:'view'},
 {id:'alley',name:'보따 마을 앞길',x:53,z:89.5,kind:'square'},
 {id:'harbour',name:'항구 새 동네',x:79,z:92,kind:'view'},
 {id:'square',name:'언덕항구 역 광장',x:-33,z:-90,kind:'square',hill:true},
 {id:'cliff',name:'언덕 서쪽 전망 자리',x:-52,z:-72,kind:'view',hill:true},
 {id:'park',name:'언덕공원 분수 옆',x:-13,z:-125,kind:'green',hill:true},
 {id:'lawn',name:'언덕 잔디밭',x:46,z:-95,kind:'green',hill:true},
 {id:'courts',name:'운동장 앞',x:66,z:-90,kind:'square',hill:true},
 {id:'light',name:'바다 편지 등대 아래',x:97,z:-154,kind:'view',hill:true},
 {id:'bathyard',name:'찜질방 앞마당',x:-10,z:-160,kind:'square',hill:true}
] as const satisfies readonly Round[]
export type RoundId=typeof rounds[number]['id']
export const roundOf:Readonly<Record<string,Round|undefined>>=Object.fromEntries(rounds.map(r=>[r.id,r]))

// Seats everybody knows from the bath garden. Whoever comes first takes the first.
const pick=(all:readonly ParkSeat[],from:number,order:readonly number[])=>order.map(i=>all[from+i]!)
export const soaks={
 bath:{name:'꾸익 온천 큰 노천탕',door:{x:-17.6,z:-183.6},seats:pick(bathSeats,0,[11,0,1,10,2])},
 maple:{name:'꾸익 온천 단풍탕',door:{x:-24.5,z:-184},seats:pick(bathSeats,12,[1,0,6,5])},
 feet:{name:'길가 족욕탕',door:{x:-20.4,z:-167.6},seats:pick(bathBenchSeats,2,[3,4,5])}
} as const
export type SoakId=keyof typeof soaks
export const isSoak=(id:string):id is SoakId=>id==='bath'||id==='maple'||id==='feet'
/** Where a circle of friends stands: the arrival, then the ring round the middle. */
export const ringAt=1.85,doorAt=3
export const ringTurns=[180,120,240,60,300].map(d=>d*Math.PI/180)
