import {roomSound} from '../room/room-sound.ts'
// 띠링: two small bells, the second a fifth higher and left to ring.
export function payChime(){
 roomSound([1319,1976],.085,.05,.62)
 roomSound([2637,3951],.085,.012,.3)
}
