import {domeHouses,quays,quayGround} from './quay.ts'
// The first domed house is a decorative shell ('돛 고치는 집') with no former action.
// This one candidate reuses the existing footprint and dry west quay; all other houses remain.
const home=domeHouses[0]
const hall=home.w*.3,half=home.w*.68
export const harborBoatShop={index:0,formerName:home.name,name:'꾸익 선박 구매점',x:home.x,z:home.z,
 door:{x:home.x+hall-half*.38,z:quays.west.back+.55}} as const
export function nearHarborBoatShop(x:number,z:number){
 return Math.abs(x-harborBoatShop.door.x)<.88&&Math.abs(z-harborBoatShop.door.z)<.44&&quayGround(x,z)===-.56
}
