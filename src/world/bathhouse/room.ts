import {price} from '../plaza/high-street.ts'

// Inside 꾸익 온천 찜질방: the clay kiln at the back left, the ice room at the back
// right, the counter between them, a bed of warm salt and a tatami floor in front.
export const kiln={x:-6.55,z:-3.55,r:2.85} as const
export const ice={x:6.55,z:-3.55,r:2.85} as const
export const salt={x:-6.7,z:2.35,w:2.75,d:1.75} as const
export const tatami={x:6.4,z:2.75,w:3,d:2.3} as const
export const saunaRoom={name:'꾸익 온천 찜질방',keeper:'탕이',x:9.6,z:6.6,stands:[
 {id:'keeper',label:'탕이에게 말 걸기',x:0,z:-5.2,w:1,d:1.4},
 {id:'sikhye',label:'살얼음 식혜 마시기',x:-1.8,z:-5.2,w:.78,d:1.4,cost:price.sikhye},
 {id:'egg',label:'맥반석 계란 먹기',x:1.8,z:-5.2,w:.78,d:1.4,cost:price.egg},
 {id:'fire',label:'가마 불 들여다보기',x:kiln.x,z:-6,w:.95,d:.5},{id:'frost',label:'얼음 기둥 만져 보기',x:ice.x,z:-6,w:.95,d:.5},
 {id:'wall',x:-3.55,z:-5.05,w:.18,d:1.5},{id:'wall',x:3.55,z:-5.05,w:.18,d:1.5},
 {id:'bricks',x:salt.x,z:.42,w:2.75,d:.16},
 {id:'table',x:tatami.x,z:2.9,w:.72,d:.45},{id:'shelf',label:'만화책 고르기',x:9.2,z:.1,w:.3,d:.85}
]} as const

export type WarmPlace='kiln'|'ice'|'salt'|'rest'
export type WarmSpot={x:number,z:number,yaw:number,pose:'floor'|'lie',place:WarmPlace}
const spot=(place:WarmPlace,pose:WarmSpot['pose'],x:number,z:number,yaw=0):WarmSpot=>({x,z,yaw,pose,place})
export const warmSpots:readonly WarmSpot[]=[
 spot('kiln','floor',kiln.x-1.65,-3.95,.3),spot('kiln','floor',kiln.x,-3.65),spot('kiln','floor',kiln.x+1.65,-3.95,-.3),
 spot('ice','floor',ice.x-1.65,-3.95,.3),spot('ice','floor',ice.x,-3.65),spot('ice','floor',ice.x+1.65,-3.95,-.3),
 spot('salt','lie',-8.4,2.7),spot('salt','lie',-6.7,2.7),spot('salt','lie',-5,2.7),
 spot('rest','floor',tatami.x,1.7),spot('rest','floor',4.8,2.95,1.25),spot('rest','floor',8,2.95,-1.25)
]
export const spotLabel:Record<WarmPlace,string>={kiln:'앉아서 땀 빼기',ice:'앉아서 시원하게 쉬기',salt:'따끈한 소금에 눕기',rest:'방바닥에 앉아 쉬기'}
/** Whoever stands still on a spot is resting there: friends see it without a word on the wire. */
export const warmSpotAt=(x:number,z:number,reach=.12)=>warmSpots.find(s=>Math.hypot(s.x-x,s.z-z)<reach)
// Up and forward, or back from the low table.
export function rising(s:WarmSpot){const way=s.place==='rest'?-.75:.75;return {x:s.x+Math.sin(s.yaw)*way,z:s.z+Math.cos(s.yaw)*way,yaw:s.yaw}}

// What a warm room does to you, said once each time you have sat long enough.
const lines:Record<WarmPlace,readonly (readonly [number,string])[]>={
 kiln:[[2,'후끈후끈! 황토 냄새가 솔솔 나.'],[11,'땀이 쭉! 얼음방에 가 볼까?']],
 ice:[[1.5,'으앗, 시원해! 정신이 번쩍 들어.'],[11,'손끝이 차가워졌어. 다시 불가마로 갈까?']],
 salt:[[2,'소금이 따끈따끈해. 등이 스르르 풀려.'],[11,'이러다 잠들겠어. 쿨쿨….']],
 rest:[[2,'방바닥이 뜨끈해. 식혜 한 그릇 생각나.']]
}
/** The line that falls due between two moments of one rest. */
export function warmLine(place:WarmPlace,before:number,now:number,fromKiln=false){
 if(place==='ice'&&fromKiln&&before<1.5&&now>=1.5)return '뜨거웠다가 시원하니 온몸이 개운해!'
 return lines[place].find(([at])=>before<at&&now>=at)?.[1]
}
