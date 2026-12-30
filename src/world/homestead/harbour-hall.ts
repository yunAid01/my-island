import {hillPort} from '../shops/port-names.ts'
import type {Interior} from '../shops/shop-interiors.ts'

// The hall inside 언덕항구: a counter in the middle of the back wall and a gate
// to the ships on either side of it.
export const hallGates={park:-6,lap:6} as const
export const harbourHall={name:hillPort+' 대합실',keeper:'뱃길이',x:9.6,z:6.8,stands:[
 {id:'keeper',label:'뱃길이에게 배편 물어보기',x:0,z:-5.15,w:1.9,d:1.65},
 {id:'park',label:'꾸버랜드 가는 배 타기',x:hallGates.park,z:-6.35,w:1.5,d:.45},
 {id:'lap',label:'우리 섬 한 바퀴 배 타기',x:hallGates.lap,z:-6.35,w:1.5,d:.45},
 {id:'model',label:'유람선 모형 보기',x:0,z:.2,w:1.55,d:.6},
 {id:'map',label:'뱃길 지도 보기',x:8.75,z:-.2,w:.25,d:1.25},
 {id:'bench',x:-3.9,z:.4,w:.85,d:.42},{id:'bench',x:3.9,z:.4,w:.85,d:.42},
 {id:'bags',x:-8.5,z:-2.2,w:.55,d:.75},{id:'plant',x:-8.6,z:3.9,w:.5,d:.5},{id:'plant',x:8.6,z:3.9,w:.5,d:.5}
]} as const satisfies Interior
